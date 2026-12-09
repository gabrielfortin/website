import json, os, re
import xml.etree.ElementTree as ET

ICI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ICI, "sources")
GARDER = lambda t: "building" in t or t.get("natural") == "water" or re.fullmatch(r"ice_rink|pitch", t.get("leisure", "")) or t.get("amenity") == "fountain" or (re.fullmatch(r"footway|path|cycleway", t.get("highway", "")) and "name" in t)

deja = {(e["type"], e["id"]) for nom in ("osm.json", "relations.json") for e in json.load(open(os.path.join(SRC, nom), encoding="utf-8"))["elements"]}
ways, rels = {}, {}
for nom in sorted(f for f in os.listdir(SRC) if re.fullmatch(r"osm_.+\.xml", f)):
    r = ET.parse(os.path.join(SRC, nom)).getroot()
    noeuds = {n.get("id"): {"lat": float(n.get("lat")), "lon": float(n.get("lon"))} for n in r.iter("node")}
    tags = lambda e: {t.get("k"): t.get("v") for t in e.iter("tag")}
    geom = {}
    for w in r.iter("way"):
        g = [noeuds[n.get("ref")] for n in w.iter("nd") if n.get("ref") in noeuds]
        geom[w.get("id")] = g
        t = tags(w)
        if GARDER(t) and ("way", int(w.get("id"))) not in deja and len(g) > 2:
            ways[int(w.get("id"))] = {"type": "way", "id": int(w.get("id")), "tags": t, "geometry": g}
    for e in r.iter("relation"):
        t = tags(e)
        if "building" in t and ("relation", int(e.get("id"))) not in deja:
            m = [{"type": "way", "ref": int(x.get("ref")), "role": x.get("role"), "geometry": geom[x.get("ref")]} for x in e.iter("member") if x.get("type") == "way" and geom.get(x.get("ref"))]
            if m:
                rels[int(e.get("id"))] = {"type": "relation", "id": int(e.get("id")), "tags": t, "members": m}

sortie = {"elements": list(ways.values()) + list(rels.values())}
json.dump(sortie, open(os.path.join(SRC, "complement.json"), "w", encoding="utf-8"), ensure_ascii=False)
print(len(ways), "ways", len(rels), "relations")
