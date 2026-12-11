import json, math, os
from collections import defaultdict

ICI = os.path.dirname(os.path.abspath(__file__))
DEV = os.path.join(ICI, "..", "..", "..")
SRC = os.path.join(DEV, "website", "cartes", "tiers-lieux", "script", "sources")
ARR = "Le Plateau-Mont-Royal"
LAT0, LNG0 = 45.5265, -73.578
KX, KY = 111320 * math.cos(math.radians(LAT0)), 111200
ANGLE = 0.0
lire = lambda *p: json.load(open(os.path.join(*p), encoding="utf-8"))


def proj(lng, lat):
    x, y = (lng - LNG0) * KX, (lat - LAT0) * KY
    c, s = math.cos(ANGLE), math.sin(ANGLE)
    return x * c - y * s, -(x * s + y * c)


def simplifier(p, tol):
    if len(p) < 3:
        return p
    (x1, y1), (x2, y2) = p[0], p[-1]
    d, n = 0, math.hypot(x2 - x1, y2 - y1)
    k = 0
    for i in range(1, len(p) - 1):
        x, y = p[i]
        e = abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / n if n > 1e-6 else math.hypot(x - x1, y - y1)
        if e > d:
            d, k = e, i
    if d <= tol:
        return [p[0], p[-1]]
    return simplifier(p[: k + 1], tol)[:-1] + simplifier(p[k:], tol)


def dedans(x, y, poly):
    r = False
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            r = not r
        j = i
    return r


def aire(p):
    return sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p))) / 2


plat = lambda p: [round(v) for q in p for v in q]
plat2 = lambda p: [round(v * 2) / 2 for q in p for v in q]

geobase = lire(SRC, "geobase.json")["features"]
tr = [f for f in geobase if ARR in (f["properties"]["ARR_GCH"], f["properties"]["ARR_DRT"]) and f["geometry"]["type"] == "LineString"]
sd = [c for f in tr if f["properties"]["NOM_VOIE"] == "Saint-Denis" for c in f["geometry"]["coordinates"]]
bas, haut = min(sd, key=lambda c: c[1]), max(sd, key=lambda c: c[1])
dx, dy = (haut[0] - bas[0]) * KX, (haut[1] - bas[1]) * KY
ANGLE = math.atan2(dx, dy)

g = next(f for f in lire(SRC, "limites.geojson")["features"] if f["properties"]["NOM"] == ARR)["geometry"]
contour = max(([proj(*c[:2]) for c in p[0]] for p in g["coordinates"]), key=lambda p: abs(aire(p)))
contour_s = simplifier(contour[:-1], 3)

rues, odonymes, odo = [], [], []
for f in tr:
    pr = f["properties"]
    rues.append([pr["CLASSE"], *plat2(simplifier([proj(*c[:2]) for c in f["geometry"]["coordinates"]], .6))])
    nom = (pr["ODONYME"] or "").strip()
    if nom not in odonymes:
        odonymes.append(nom)
    odo.append(odonymes.index(nom))


def axe(nom, typ, filtre=lambda p: True):
    segs = [[proj(*c[:2]) for c in f["geometry"]["coordinates"]] for f in tr if f["properties"]["NOM_VOIE"] == nom and f["properties"]["TYP_VOIE"] == typ]
    segs = [s for s in segs if filtre(s)]
    chaines = []
    while segs:
        ch = segs.pop()
        bouge = True
        while bouge:
            bouge = False
            for s in segs:
                for t in (s, s[::-1]):
                    if math.dist(ch[-1], t[0]) < 3:
                        ch = ch + t[1:]
                    elif math.dist(ch[0], t[-1]) < 3:
                        ch = t[:-1] + ch
                    else:
                        continue
                    segs.remove(s)
                    bouge = True
                    break
                if bouge:
                    break
        chaines.append(ch)
    chaines.sort(key=lambda c: -sum(math.dist(a, b) for a, b in zip(c, c[1:])))
    print(nom, [round(sum(math.dist(a, b) for a, b in zip(c, c[1:]))) for c in chaines])
    return [plat2(simplifier(c, .5)) for c in chaines if sum(math.dist(a, b) for a, b in zip(c, c[1:])) > 60]


axes = {
    "montroyal": axe("du Mont-Royal", "avenue") or axe("Mont-Royal", "avenue"),
    "saintdenis": axe("Saint-Denis", "rue"),
    "saintlaurent": axe("Saint-Laurent", "boulevard"),
    "sainturbain": axe("Saint-Urbain", "rue"),
}
X_SAINT_LAURENT = -948
laurier = min(axe("Laurier", "avenue"), key=lambda c: min(c[::2]))
if laurier[0] > laurier[-2]:
    laurier = [v for q in list(zip(laurier[::2], laurier[1::2]))[::-1] for v in q]
axes["laurier"] = [[v for q in zip(laurier[::2], laurier[1::2]) if q[0] <= X_SAINT_LAURENT + 8 for v in q]]
print("laurier ouest", axes["laurier"])

parcours = {}
for nom, typ in (("Saint-Joseph", "boulevard"), ("Papineau", "avenue"), ("Sherbrooke", "rue"), ("du Parc", "avenue"), ("Parc", "avenue"), ("De Lorimier", "avenue"), ("Rachel", "rue"), ("Fairmount", "avenue"), ("Saint-Viateur", "avenue"), ("Pins", "avenue"), ("Duluth", "avenue"), ("Roy", "rue"), ("Gilford", "rue"), ("Christophe-Colomb", "avenue"), ("Saint-Hubert", "rue"), ("Marie-Anne", "rue"), ("Masson", "rue")):
    for c in axe(nom, typ)[:1]:
        if len(c) >= 4 and sum(math.dist(c[i:i + 2], c[i + 2:i + 4]) for i in range(0, len(c) - 2, 2)) > 500:
            parcours[nom] = c


def dist_seg(x, y, a, b):
    vx, vy = b[0] - a[0], b[1] - a[1]
    n = vx * vx + vy * vy or 1
    t = max(0, min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / n))
    return math.hypot(x - a[0] - t * vx, y - a[1] - t * vy)


def jalons(axes_, nom, pas, cotes, marge):
    autres = [(a, b) for f in tr if f["properties"]["NOM_VOIE"] != nom for q in [[proj(*c[:2]) for c in f["geometry"]["coordinates"]]] for a, b in zip(q, q[1:])]
    out = []
    for c in axes_[:1]:
        pts = list(zip(c[::2], c[1::2]))
        reste = pas / 2
        for a, b in zip(pts, pts[1:]):
            n = math.dist(a, b)
            if n == 0:
                continue
            ux, uy = (b[0] - a[0]) / n, (b[1] - a[1]) / n
            while reste < n:
                for d in cotes:
                    x, y = a[0] + ux * reste - uy * d, a[1] + uy * reste + ux * d
                    if all(dist_seg(x, y, *z) > marge for z in autres):
                        out += [x, y]
                reste += pas
            reste -= n
    return [round(v * 2) / 2 for v in out]


decor = {
    "montroyal": jalons(axes["montroyal"], "Mont-Royal", 13, (-7, 7), 8),
    "saintdenis": jalons(axes["saintdenis"], "Saint-Denis", 14, (-10, 10), 8),
    "laurier": jalons(axes["laurier"], "Laurier", 12, (-6.5, 6.5), 8),
    "saintlaurent": jalons(axes["saintlaurent"], "Saint-Laurent", 18, (0,), 7),
}
print({k: len(v) // 2 for k, v in decor.items()}, list(parcours))

pistes = defaultdict(list)
for p in lire(DEV, "pistes-plateau", "pistes.json"):
    for cle in ("Saint-Denis", "Rachel", "Laurier", "Saint-Urbain"):
        if p["nom"].startswith(cle) and "Rosemont" not in p["nom"]:
            c = [proj(b, a) for a, b in p["coords"]]
            if sum(dedans(*q, contour) for q in c) * 2 > len(c) and sum(math.dist(a, b) for a, b in zip(c, c[1:])) > 80:
                pistes[cle].append({"type": p["type"], "c": plat2(c)})

SHERBROOKE_BERRI = 1235
for p in lire(DEV, "pistes-plateau", "pistes.json"):
    cle = {"Fullum - PMR (sud)": "Fullum", "Cherrier": "Cherrier", "Parc Lafontaine": "Parc-La Fontaine", "Berri": "Berri", "Papineau Laurier": "Papineau"}.get(p["nom"])
    if cle:
        c = [proj(b, a) for a, b in p["coords"]]
        if cle == "Berri":
            (x1, y1), (x2, y2) = c[-2:]
            c = [c[-2], (x1 + (x2 - x1) * (SHERBROOKE_BERRI - y1) / (y2 - y1), SHERBROOKE_BERRI)]
        pistes[cle].append({"type": p["type"], "c": plat2(c)})



def voie(nom, axe):
    pts = {}
    for f in tr:
        if f["properties"]["NOM_VOIE"] == nom:
            for c in f["geometry"]["coordinates"]:
                q = proj(*c[:2])
                pts[(round(q[0]), round(q[1]))] = q
    return sorted(pts.values(), key=lambda q: -q[1] if axe else q[0])


def croise(a, nom, axe):
    b = [proj(*c[:2]) for f in tr if f["properties"]["NOM_VOIE"] == nom for c in f["geometry"]["coordinates"]]
    q = min(a, key=lambda p: min(math.dist(p, r) for r in b))
    return -q[1] if axe else q[0]


def troncon_voie(nom, axe, de=None, a=None):
    c = voie(nom, axe)
    v = lambda q: -q[1] if axe else q[0]
    bornes = sorted([croise(c, de, axe) if de else -1e9, croise(c, a, axe) if a else 1e9])
    return plat2(simplifier([q for q in c if bornes[0] - 0.5 <= v(q) <= bornes[1] + 0.5], 1.5))


ajouts = {
    "Laurier": troncon_voie("Laurier", 0, None, "Saint-Laurent"),
    "Pins": troncon_voie("Pins", 0, "Parc", "Saint-Denis"),
    "University": troncon_voie("University", 1, "Milton", "Sherbrooke"),
    "Bernard": troncon_voie("Bernard", 0, "Saint-Urbain", "Saint-Laurent"),
    "Saint-Laurent nord": troncon_voie("Saint-Laurent", 1, "Bernard", None),
    "Milton": troncon_voie("Milton", 0, None, "Clark"),
    "Hutchison": plat2([proj(*c[:2]) for i in (1250123, 1250124) for f in tr if f["properties"]["ID_TRC"] == i for c in f["geometry"]["coordinates"]]),
    "Clark": troncon_voie("Clark", 1),
    "Pins ouest": troncon_voie("Pins", 0, "Hutchison", "Parc"),
    "Marie-Anne": troncon_voie("Marie-Anne", 0, "Saint-Denis", "Fullum"),
    "Gilford": plat2(simplifier([q for i in [*range(1230208, 1230219), *range(1210150, 1210158)] for f in tr if f["properties"]["ID_TRC"] == i for q in [proj(*c[:2]) for c in f["geometry"]["coordinates"]]], 1)),
    "Mentana": troncon_voie("Mentana", 1, "Rachel", "Laurier"),
    "Saint-André": troncon_voie("Saint-André", 1, "Rachel", "Laurier"),
    "Villeneuve": troncon_voie("Villeneuve", 0, None, "Saint-Denis"),
}
for cle, nom, axe, de, a in (("montroyal", "Mont-Royal", 0, "De Lorimier", "Saint-Laurent"), ("saintdenis", "Saint-Denis", 1, "Gilford", "Roy"), ("saintlaurent", "Saint-Laurent", 1, "Sherbrooke", "Laurier")):
    c = voie(nom, axe)
    b = sorted([croise(c, de, axe), croise(c, a, axe)])
    pts = decor[cle]
    decor[cle] = [w for q in zip(pts[::2], pts[1::2]) if b[0] - 6 <= (-q[1] if axe else q[0]) <= b[1] + 6 for w in q]
    print("lumieres", cle, len(pts) // 2, "->", len(decor[cle]) // 2, [round(v) for v in b])
for cle, c in ajouts.items():
    pistes[cle].append({"type": "ajout", "c": c})

parcs = []
for f in lire(SRC, "espace_vert.json")["features"]:
    geo = f["geometry"]
    for poly in geo["coordinates"] if geo["type"] == "MultiPolygon" else [geo["coordinates"]]:
        p = [proj(*c[:2]) for c in poly[0]]
        cx, cy = sum(q[0] for q in p) / len(p), sum(q[1] for q in p) / len(p)
        if abs(aire(p)) > 500 and dedans(cx, cy, contour):
            parcs.append({"nom": f["properties"]["Nom"], "type": f["properties"]["Type"], "p": plat(simplifier(p[:-1], 1))})

osm = [e for e in lire(ICI, "sources", "osm.json")["elements"] if e["type"] == "way"]
osm += lire(ICI, "sources", "relations.json")["elements"]
if os.path.exists(os.path.join(ICI, "sources", "complement.json")):
    osm += lire(ICI, "sources", "complement.json")["elements"]
bat, eau, sentiers = [], [], []
fontaine = next(p for p in parcs if p["nom"] == "La Fontaine" and p["type"] == "Parc")["p"]
fontaine = list(zip(fontaine[::2], fontaine[1::2]))


def anneaux_de(e):
    if e["type"] == "way":
        return [e["geometry"]]
    reste = [[q for q in m["geometry"] if q] for m in e.get("members", []) if m.get("role") == "outer" and "geometry" in m]
    out = []
    while reste:
        a = reste.pop()
        while a[0] != a[-1]:
            for b in reste:
                if b[0] == a[-1]:
                    a = a + b[1:]
                elif b[-1] == a[-1]:
                    a = a + b[::-1][1:]
                else:
                    continue
                reste.remove(b)
                break
            else:
                break
        out.append(a)
    return out


def centre_osm(i):
    g = next(e for e in osm if e["id"] == i)["geometry"]
    p = [proj(q["lon"], q["lat"]) for q in g if q][:-1]
    return sum(q[0] for q in p) / len(p), sum(q[1] for q in p) / len(p)


vus = set()
for e in osm:
    t = e.get("tags", {})
    if "highway" in t:
        p = [proj(q["lon"], q["lat"]) for q in e.get("geometry", []) if q]
        if len(p) > 1 and t.get("footway") != "sidewalk" and sum(dedans(*q, fontaine) for q in p) * 2 > len(p) and e["id"] not in vus:
            vus.add(e["id"])
            sentiers.append(plat2(simplifier(p, .6)))
        continue
    for a in anneaux_de(e):
        p = [proj(q["lon"], q["lat"]) for q in a if q]
        if len(p) < 4 or math.dist(p[0], p[-1]) > 1:
            continue
        p = p[:-1]
        cx, cy = sum(q[0] for q in p) / len(p), sum(q[1] for q in p) / len(p)
        if not dedans(cx, cy, contour):
            continue
        if "building" in t:
            if abs(aire(p)) < 30:
                continue
            try:
                h = float(t["height"].split()[0]) if "height" in t else float(t["building:levels"]) * 3.3
            except (ValueError, KeyError):
                h = 0
            q = simplifier(p + [p[0]], .9)[:-1]
            if len(q) < 3:
                continue
            if aire(q) < 0:
                q = q[::-1]
            bat.append([min(80, round(h)), *plat2(q)])
        elif e["id"] in (14474534, 14482536, 38781659):
            eau.append({"nom": {14474534: "etang", 14482536: "patinoire", 38781659: "fontaine"}[e["id"]], "p": plat2(simplifier(p + [p[0]], .7)[:-1])})
bat.sort(key=lambda b: max(b[2::2]))

troncon = lambda i: plat2(next([proj(*c[:2]) for c in f["geometry"]["coordinates"]] for f in tr if f["properties"]["ID_TRC"] == i))
osm_id = {e["id"]: e for e in osm if e["type"] == "way"}


def devant(i):
    q = [proj(c["lon"], c["lat"]) for c in osm_id[i]["geometry"]]
    x = sum(a for a, _ in q) / len(q)
    return [round(x * 2) / 2, round(max(b for a, b in q if abs(a - x) < 6) + 2.5, 1)]


godin = proj(-73.58202007810651, 45.52476738538707)
places = {
    "metros": [[round(godin[0], 1), round(godin[1], 1)], devant(354765322), devant(352575278)],
    "kiosque": [round(v, 1) for v in proj(-73.58172509599055, 45.524793917333525)],
    "edicule": [round(v, 1) for v in proj(-73.5816960444087, 45.52460477734711)],
    "stade": [round(v, 1) for v in proj(-73.55054941203713, 45.559588172970514)],
    "eglises": [[*[round(v, 1) for v in proj(-73.58246576764627, 45.52496446450589)], round(godin[0], 1), round(godin[1], 1)], [round(v, 1) for v in centre_osm(46867692)]],
    "pointerolles": troncon(1240072),
    "angecornu": troncon(4018233),
}
baldwin = min((p for p in parcs if p["nom"] == "Baldwin"), key=lambda p: min(p["p"][1::2]))
chalet = next(b for b in bat if dedans(sum(b[1::2]) / len(b[1::2]), sum(b[2::2]) / len(b[2::2]), list(zip(baldwin["p"][::2], baldwin["p"][1::2]))))
cx = (min(chalet[1::2]) + max(chalet[1::2])) / 2
places["piscine"] = [round(cx, 1), round((min(baldwin["p"][1::2]) + min(chalet[2::2])) / 2, 1)]
fullum = troncon_voie("Fullum", 1, "Mont-Royal", "Laurier")
fl = list(zip(fullum[::2], fullum[1::2]))
places["fullum"] = [round((fl[0][0] + fl[-1][0]) / 2, 1), round((fl[0][1] + fl[-1][1]) / 2, 1)]
print("fullum", fl[0], fl[-1])
lc = voie("Laurier", 0)
xs = sorted([croise(lc, "Saint-Hubert", 0), croise(lc, "De Brébeuf", 0)])
xm = (xs[0] + xs[1]) / 2
a, b = next((a, b) for a, b in zip(lc, lc[1:]) if a[0] <= xm <= b[0])
places["laurier"] = [round(xm, 1), round(a[1] + (b[1] - a[1]) * (xm - a[0]) / ((b[0] - a[0]) or 1), 1)]
print("laurier est", xs, places["laurier"])
places["macadam"] = [round(v, 1) for v in proj(-73.57967914886554, 45.527072377692974)]
print("places", places)


def droite(c):
    p = list(zip(c[::2], c[1::2]))
    p = p[:max(range(len(p)), key=lambda i: math.dist(p[0], p[i])) + 1]
    vire = lambda a, b, e: abs((math.atan2(e[1] - b[1], e[0] - b[0]) - math.atan2(b[1] - a[1], b[0] - a[0]) + math.pi) % (2 * math.pi) - math.pi)
    i = 1
    while i < len(p) - 1:
        if vire(p[i - 1], p[i], p[i + 1]) > 0.3:
            del p[i]
            i = max(1, i - 1)
        else:
            i += 1
    return plat2(simplifier(p, 3))


autos = {nom: droite(c) for nom, c in {
    "Parc": parcours["Parc"], "Saint-Joseph": parcours["Saint-Joseph"], "Papineau": parcours["Papineau"], "De Lorimier": parcours["De Lorimier"], "Sherbrooke": parcours["Sherbrooke"],
    "Saint-Denis": pistes["Saint-Denis"][0]["c"], "Frontenac": troncon_voie("Frontenac", 1), "D'Iberville": troncon_voie("D'Iberville", 1), "Berri": troncon_voie("Berri", 1, "Cherrier"),
}.items()}
print("autos", {k: len(v) // 2 for k, v in autos.items()})

sortie = {"contour": plat(contour_s), "rues": rues, "odonymes": odonymes, "odo": odo, "axes": axes, "decor": decor, "parcours": parcours, "pistes": pistes, "parcs": parcs, "eau": eau, "sentiers": sentiers, "batiments": bat, "places": places, "autos": autos}
chemin = os.path.join(ICI, "..", "data", "plateau.json")
txt = json.dumps(sortie, ensure_ascii=False, separators=(",", ":")).replace(".0,", ",").replace(".0]", "]")
open(chemin, "w", encoding="utf-8").write(txt)
xs, ys = [p[0] for p in contour], [p[1] for p in contour]
print("angle", round(math.degrees(ANGLE), 1), "emprise", [round(v) for v in (min(xs), min(ys), max(xs), max(ys))])
print(len(rues), "rues", len(bat), "bâtiments", sum(1 for b in bat if b[0]), "avec hauteur", len(parcs), "parcs", len(txt) // 1024, "ko")
for e in eau:
    print("eau", e["nom"], round(abs(aire(list(zip(e["p"][::2], e["p"][1::2]))))), e["p"][:2])
for k, v in pistes.items():
    print(k, [(p["type"], p["c"][:2], p["c"][-2:]) for p in v])
for p in parcs:
    if p["nom"] in ("La Fontaine", "Saint-Louis", "Jeanne-Mance", "Sir-Wilfrid-Laurier"):
        x, y = p["p"][::2], p["p"][1::2]
        print(p["nom"], min(x), min(y), max(x), max(y))
print(sorted({f["properties"]["NOM_VOIE"] for f in tr if "oyal" in f["properties"]["NOM_VOIE"]}))
