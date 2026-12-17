#!/usr/bin/env python3
import collections
import csv
import io
import json
import urllib.parse
import urllib.request
from decimal import Decimal
from pathlib import Path

ICI = Path(__file__).resolve().parent
SORTIE = ICI.parent / "data" / "stationnement.json"
LIMITE = ICI / "limite-plateau.geojson"
API = "https://donnees.montreal.ca/api/3/action/datastore_search"
RESSOURCE = "e7df09fb-af5a-476f-861e-ea23777749b5"
ARRONDISSEMENT = "Arrondissement du Plateau-Mont-Royal"
AGENCE = "https://www.agencemobilitedurable.ca/images/data/"
PREMIERE_ANNEE_COMPLETE = 2008
PAR_PAGE = 32000


def lire(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=120) as rep:
        return rep.read()


def lire_vignettes():
    lignes, decalage = [], 0
    while True:
        q = urllib.parse.urlencode({"resource_id": RESSOURCE, "limit": PAR_PAGE, "offset": decalage, "sort": "_id"})
        res = json.loads(lire(f"{API}?{q}"))["result"]
        lignes += res["records"]
        decalage += PAR_PAGE
        if decalage >= res["total"]:
            break
    if len(lignes) != res["total"] or len({l["_id"] for l in lignes}) != res["total"]:
        raise SystemExit(f"Lecture incomplète : {len(lignes)} lignes sur {res['total']}")
    return lignes


def montant(l):
    return Decimal((l["TOTAL_RECU"] or "0").replace(",", "."))


def resumer_vignettes(toutes):
    plateau = [l for l in toutes if l["ARR_SECTEUR"] == ARRONDISSEMENT]
    derniere = max(l["DATE_ACTION_SHP"] for l in toutes)[:10]
    an = int(derniere[:4])
    par_an = collections.defaultdict(list)
    for l in plateau:
        par_an[int(l["DATE_ACTION_SHP"][:4])].append(l)
    annees = [{
        "an": a,
        "vignettes": len(par_an[a]),
        "meme_date": sum(l["DATE_ACTION_SHP"][5:10] <= derniere[5:] for l in par_an[a]),
        "numeros": len({l["NO_PERMIS"] for l in par_an[a]}),
        "montant": float(sum(map(montant, par_an[a]))),
    } for a in sorted(par_an) if a >= PREMIERE_ANNEE_COMPLETE]
    secteurs = collections.Counter((l["NO_SECTEUR_SSE"], l["NOM_SECTEUR_SSE"]) for l in par_an[an])
    avant = collections.Counter(l["NO_SECTEUR_SSE"] for l in par_an[an - 1] if l["DATE_ACTION_SHP"][5:10] <= derniere[5:])
    return {
        "derniere_date": derniere,
        "annee": an,
        "ville_annee": sum(l["DATE_ACTION_SHP"][:4] == str(an) for l in toutes),
        "montant_zero": sum(montant(l) == 0 for l in par_an[an]),
        "annees": annees,
        "secteurs": [{"no": n, "nom": nom, "vignettes": v, "avant": avant[n]}
                     for (n, nom), v in sorted(secteurs.items(), key=lambda x: (-x[1], x[0]))],
    }


def dans_anneau(x, y, anneau):
    dedans = False
    for (x1, y1), (x2, y2) in zip(anneau, anneau[1:]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            dedans = not dedans
    return dedans


def dans_limite(x, y, polygones):
    return any(dans_anneau(x, y, p[0]) and not any(dans_anneau(x, y, t) for t in p[1:]) for p in polygones)


def resumer_places():
    geo = json.loads(LIMITE.read_text(encoding="utf-8"))["geometry"]
    polygones = geo["coordinates"] if geo["type"] == "MultiPolygon" else [geo["coordinates"]]
    places = list(csv.DictReader(io.StringIO(lire(AGENCE + "Places.csv").decode("cp1252"))))
    date = lire(AGENCE + "DateExportation.csv").decode("cp1252").split()[1]
    actives = [p for p in places if p["sStatut"] == "1"
               and dans_limite(float(p["nPositionCentreLongitude"]), float(p["nPositionCentreLatitude"]), polygones)]
    if len({p["sNoPlace"] for p in actives}) != len(actives):
        raise SystemExit("Numéro de place en double")
    rue = [p for p in actives if p["sLocalisation"] == "S"]
    compter = lambda champ: [{"nom": k, "places": v} for k, v in
                             sorted(collections.Counter(p[champ] for p in rue).items(), key=lambda x: (-x[1], x[0]))]
    return {
        "date": date,
        "sur_rue": len(rue),
        "hors_rue": len(actives) - len(rue),
        "types": compter("sTypeExploitation"),
        "genres": compter("sGenre"),
        "tarifs": compter("nTarifHoraire"),
        "rues": compter("sNomRue"),
    }


if __name__ == "__main__":
    resultat = {"vignettes": resumer_vignettes(lire_vignettes()), "places": resumer_places()}
    SORTIE.write_text(json.dumps(resultat, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{SORTIE.name} écrit")
