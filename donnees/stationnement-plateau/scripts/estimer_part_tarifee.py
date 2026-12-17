#!/usr/bin/env python3
import collections
import csv
import io
import json
import math
import random
import re
import sys
from datetime import date
from pathlib import Path

from preparer_stationnement import AGENCE, ICI, LIMITE, dans_limite, lire

SORTIE = ICI.parent / "data" / "estimation.json"
CORRECTIONS = ICI / "corrections.json"
VERIFICATIONS = ICI / "verifications.json"
RETENU = {"min": 70, "max": 85}
API = "https://donnees.montreal.ca/api/3/action/"
PANNEAUX = "7f1d4ae9-1a12-46d7-953e-6b9c18c78680"
CLASSES = (0, 5, 6, 7)
KX = 111320 * math.cos(math.radians(45.525))
KY = 111195
CASE = 40
BASE = {"coin": 5, "place": 6, "trou": 20, "double": 15, "marge": 5, "srrr_ouvert": None}
SCENARIOS = [
    ("Calcul retenu", {}),
    ("Places de 5,5 m", {"place": 5.5}),
    ("Places de 7 m", {"place": 7}),
    ("Coins de rue de 8 m", {"coin": 8}),
    ("Interdictions plus courtes (8 m)", {"double": 8}),
    ("Interdictions plus longues (30 m)", {"double": 30}),
    ("Zones SRRR sans panneau de fin limitées à 30 m", {"srrr_ouvert": 30}),
]


def metres(lon, lat):
    return (float(lon) + 73.58) * KX, (float(lat) - 45.525) * KY


def lire_jeu(ressource):
    lignes, decalage = [], 0
    while True:
        res = json.loads(lire(f"{API}datastore_search?resource_id={ressource}&limit=32000&offset={decalage}&sort=_id"))["result"]
        lignes += res["records"]
        decalage += 32000
        if decalage >= res["total"]:
            break
    if len(lignes) != res["total"]:
        raise SystemExit(f"Lecture incomplète : {len(lignes)} lignes sur {res['total']}")
    return lignes


def genre(texte):
    d = re.sub(r"\s+", " ", texte.upper().strip())
    if "S3R" in d:
        return "SRRR"
    if "ORANGE" in d or "CARAVANE" in d or "VELO" in d:
        return None
    if d.startswith("\\A EN TOUT TEMPS") or d in ("\\P EN TOUT TEMPS", "\\P DEUX COTES") or "POMPIER" in d:
        return "INTERDIT"
    if "EXCEPTE LIVRAISON" in d or (d.startswith("\\P EXCEPTE") and not re.search(r"\d+H", d)):
        return "RESERVE"
    if "PARCOMETRE" in d or "TARIF" in d:
        return "TARIF"
    return None


def permet(texte):
    d = texte.upper()
    if genre(d) or d.startswith("\\A"):
        return False
    return bool("AVRIL" in d or re.match(r"^P \d", d)
                or (d.startswith("\\") and re.search(r"\d+\s*H", d) and not re.search(r"0?6H-20H|7H-19H", d)))


class Rues:
    def __init__(self, entites, boite):
        self.t, self.grille = {}, collections.defaultdict(set)
        for e in entites:
            g = e["geometry"]
            brut = g["coordinates"] if g["type"] == "LineString" else [q for l in g["coordinates"] for q in l]
            pts = [metres(*q[:2]) for q in brut]
            if not any(boite[0] < x < boite[1] and boite[2] < y < boite[3] for x, y in pts):
                continue
            s = [0]
            for a, b in zip(pts, pts[1:]):
                s.append(s[-1] + math.dist(a, b))
            p = e["properties"]
            self.t[p["ID_TRC"]] = {"pts": pts, "s": s, "long": s[-1], "nom": p["NOM_VOIE"] or "", "classe": p["CLASSE"]}
        for i, t in self.t.items():
            for j, (a, b) in enumerate(zip(t["pts"], t["pts"][1:])):
                n = int(math.dist(a, b) // 20) + 1
                for k in range(n + 1):
                    self.grille[int((a[0] + (b[0] - a[0]) * k / n) // CASE), int((a[1] + (b[1] - a[1]) * k / n) // CASE)].add((i, j))

    def rattacher(self, x, y, nom=None, maxi=25):
        meilleur = None
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for i, j in sorted(self.grille.get((int(x // CASE) + dx, int(y // CASE) + dy), ()), key=str):
                    t = self.t[i]
                    a, b = t["pts"][j], t["pts"][j + 1]
                    l = math.dist(a, b)
                    if not l:
                        continue
                    u = min(1, max(0, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / l / l))
                    d = math.hypot(x - a[0] - u * (b[0] - a[0]), y - a[1] - u * (b[1] - a[1]))
                    note = d + (0 if nom is None or nom.lower() in t["nom"].lower() else 12)
                    if d < maxi and (meilleur is None or note < meilleur[0]):
                        croix = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])
                        meilleur = (note, (i, "G" if croix > 0 else "D"), t["s"][j] + u * l)
        return meilleur and meilleur[1:]

    def milieu(self, i, cote, ecart=6):
        t = self.t[i]
        s = t["long"] / 2
        j = next(j for j in range(len(t["pts"]) - 1) if s <= t["s"][j + 1])
        a, b = t["pts"][j], t["pts"][j + 1]
        l = math.dist(a, b) or 1
        u, k = (s - t["s"][j]) / l, (-1 if cote == "D" else 1) * ecart / l
        return a[0] + u * (b[0] - a[0]) - k * (b[1] - a[1]), a[1] + u * (b[1] - a[1]) + k * (b[0] - a[0])


def preparer(rues, panneaux, places, polygones):
    cotes = {}
    for i, t in rues.t.items():
        if t["classe"] in CLASSES and t["long"] >= 25:
            for c in "GD":
                if dans_limite(*rues.milieu(i, c), polygones):
                    cotes[i, c] = {"long": t["long"], "panneaux": [], "preuves": [], "tarif": [], "n": 0}
    utilises = 0
    for p in panneaux:
        if p["DESCRIPTION_REP"] != "Réel" or (p["DESCRIPTION_RAC"] or "").endswith("Enlever") or not p["Longitude"]:
            continue
        r = rues.rattacher(*metres(p["Longitude"], p["Latitude"]))
        if not r or r[0] not in cotes:
            continue
        k, (cote, s) = cotes[r[0]], r
        utilises += 1
        k["n"] += 1
        f = p["FLECHE_PAN"]
        sens = 0 if f not in ("2", "3") else (1 if (f == "2") == (cote[1] == "D") else -1)
        g = genre(p["DESCRIPTION_RPA"])
        if g:
            k["panneaux"].append((s, g, sens))
        elif permet(p["DESCRIPTION_RPA"]):
            k["preuves"].append((s, sens))
    for p in places:
        x, y = metres(p["nPositionCentreLongitude"], p["nPositionCentreLatitude"])
        if p["sLocalisation"] == "S" and p["sStatut"] == "1" and dans_limite(x, y, polygones):
            r = rues.rattacher(x, y, p["sNomRue"])
            if r and r[0] in cotes:
                cotes[r[0]]["tarif"].append(r[1])
    return cotes, utilises


def corriger(cotes, corrections):
    for c in corrections:
        for code in c["cotes_de_rue"]:
            cle = (int(code[:-1]), code[-1])
            if cle not in cotes or c["effet"] not in ("retirer", "confirmer", "sans_gratuit"):
                raise SystemExit(f"Correction impossible : {c['rue']} {code}")
            if c["effet"] == "retirer":
                tarif = cotes.pop(cle)["tarif"]
                autre = (cle[0], "D" if cle[1] == "G" else "G")
                if tarif and autre not in cotes:
                    raise SystemExit(f"Places tarifées sur un côté retiré : {c['rue']} {code}")
                if tarif:
                    cotes[autre]["tarif"] += tarif
            else:
                cotes[cle][c["effet"]] = True


def compter(k, o):
    long, n = k["long"], int(k["long"])
    etat = ["LIBRE"] * n
    case = lambda s: min(n - 1, max(0, int(s)))

    def peindre(a, b, e, sur=None):
        a, b = sorted((a, b))
        for j in range(case(a), case(b) + 1):
            if sur is None or etat[j] == sur:
                etat[j] = e

    srrr = sorted((s, d) for s, g, d in k["panneaux"] if g == "SRRR")
    for s, d in srrr:
        for dd in ((1, -1) if d == 0 else (d,)):
            fin = next((s2 for s2, d2 in (srrr if dd > 0 else srrr[::-1]) if (s2 - s) * dd > 2 and d2 == -dd), None)
            if fin is None:
                fin = long if dd > 0 else 0
                if o["srrr_ouvert"]:
                    fin = s + dd * min(abs(fin - s), o["srrr_ouvert"])
            peindre(s, fin, "SRRR")
    for g in ("RESERVE", "INTERDIT"):
        for s, q, d in k["panneaux"]:
            if q != g:
                continue
            for dd in ((1, -1) if d == 0 else (d,)):
                fin = s + dd * o["double"] if d == 0 else (long if dd > 0 else 0)
                voisins = [s2 for s2, _, _ in k["panneaux"] if (s2 - s) * dd > 2]
                if voisins:
                    v = min(voisins, key=lambda s2: abs(s2 - s))
                    if abs(v - s) < abs(fin - s):
                        fin = v
                peindre(s, fin, g)
    peindre(0, o["coin"], "INTERDIT")
    peindre(long - o["coin"], long, "INTERDIT")
    tarif = sorted(k["tarif"])
    for a, b in zip(tarif, tarif[1:]):
        if b - a <= o["trou"]:
            peindre(a, b, "INTERDIT", "LIBRE")
    for s in tarif:
        peindre(s - o["place"] / 2, s + o["place"] / 2, "INTERDIT")

    res, j, m = collections.Counter(TARIF=len(tarif)), 0, o["marge"]
    while j < n:
        f = j
        while f < n and etat[f] == etat[j]:
            f += 1
        e = etat[j]
        if e == "LIBRE":
            prouve = k.get("confirmer") or not srrr and any(j + m < s < f - m or (abs(s - j) <= m and d >= 0) or (abs(s - f) <= m and d <= 0) for s, d in k["preuves"])
            e = "LIBRE_CONFIRME" if prouve else "LIBRE_INCERTAIN"
        if e != "INTERDIT" and not (k.get("sans_gratuit") and e.startswith("LIBRE")):
            res[e] += int((f - j) / o["place"])
        j = f
    return res


def bilan(cotes, options):
    o = {**BASE, **options}
    r, sans = collections.Counter(), 0
    for k in cotes.values():
        if k["n"] or k["tarif"]:
            r += compter(k, o)
        elif not k.get("sans_gratuit"):
            sans += int(max(0, k["long"] - 2 * o["coin"]) / o["place"])
    payant = r["SRRR"] + r["TARIF"]
    haut = payant + r["LIBRE_CONFIRME"]
    bas = haut + r["LIBRE_INCERTAIN"]
    pct = lambda v, total: round(v / total * 100, 1)
    return {
        "srrr": r["SRRR"], "tarif": r["TARIF"], "libre_confirme": r["LIBRE_CONFIRME"],
        "libre_incertain": r["LIBRE_INCERTAIN"], "reserve": r["RESERVE"], "sans_panneau": sans,
        "part_min": pct(payant, bas), "part_max": pct(payant, haut),
        "srrr_min": pct(r["SRRR"], bas), "srrr_max": pct(r["SRRR"], haut),
        "tarif_min": pct(r["TARIF"], bas), "tarif_max": pct(r["TARIF"], haut),
        "part_sans_panneau_libres": pct(payant, bas + sans),
    }


def part_verifiee(base, reponses):
    utiles = [r for r in reponses if r != "inconnu"]
    c = collections.Counter(utiles)
    poids = base["libre_incertain"] / len(utiles)
    payant = base["srrr"] + base["tarif"] + poids * (c["vignette"] + c["parcometre"])
    gratuit = base["libre_confirme"] + poids * c["gratuit"]
    return payant / (payant + gratuit) * 100, gratuit


def verifier(base, donnees):
    rep = [p["reponse"] for p in donnees["places"]]
    centre, gratuit = part_verifiee(base, rep)
    hasard = random.Random(1)
    tirages = sorted(part_verifiee(base, hasard.choices(rep, k=len(rep)))[0] for _ in range(10000))
    si = lambda valeur: round(part_verifiee(base, [valeur if r == "inconnu" else r for r in rep])[0], 1)
    if not RETENU["min"] < centre < RETENU["max"]:
        raise SystemExit(f"Fourchette retenue à revoir : {centre:.1f} %")
    return {
        "date": donnees["date"], "places": len(rep), "reponses": dict(collections.Counter(rep)),
        "retenu_min": RETENU["min"], "retenu_max": RETENU["max"],
        "centre": round(centre, 1), "gratuit": round(gratuit),
        "marge_min": round(tirages[250], 1), "marge_max": round(tirages[9750], 1),
        "inconnus_gratuits": si("gratuit"), "inconnus_sans_place": si("interdit"),
    }


def main():
    geo = json.loads(LIMITE.read_text(encoding="utf-8"))["geometry"]
    brut = geo["coordinates"] if geo["type"] == "MultiPolygon" else [geo["coordinates"]]
    polygones = [[[metres(*q[:2]) for q in a] for a in p] for p in brut]
    xs, ys = zip(*[q for p in polygones for q in p[0]])
    boite = (min(xs) - 80, max(xs) + 80, min(ys) - 80, max(ys) + 80)
    geobase = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))["features"]
    rues = Rues(geobase, boite)
    panneaux = [p for p in lire_jeu(PANNEAUX) if p["Longitude"]]
    panneaux = [p for p in panneaux if boite[0] < metres(p["Longitude"], p["Latitude"])[0] < boite[1]
                and boite[2] < metres(p["Longitude"], p["Latitude"])[1] < boite[3]]
    places = list(csv.DictReader(io.StringIO(lire(AGENCE + "Places.csv").decode("cp1252"))))
    cotes, utilises = preparer(rues, panneaux, places, polygones)
    corrections = json.loads(CORRECTIONS.read_text(encoding="utf-8"))
    corriger(cotes, corrections)
    vides = [k for k in cotes.values() if not k["n"] and not k["tarif"]]
    scenarios = [{"nom": nom, **bilan(cotes, o)} for nom, o in SCENARIOS]
    resultat = {
        "date": date.today().isoformat(),
        "cotes_de_rue": len(cotes),
        "panneaux": utilises,
        "km_sans_panneau": round(sum(k["long"] for k in vides) / 1000, 1),
        "corrections": [{k: c[k] for k in ("rue", "cote", "de", "a", "raison", "effet")} for c in corrections],
        "verification": verifier(scenarios[0], json.loads(VERIFICATIONS.read_text(encoding="utf-8"))),
        "scenarios": scenarios,
    }
    SORTIE.write_text(json.dumps(resultat, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(json.dumps(resultat, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
