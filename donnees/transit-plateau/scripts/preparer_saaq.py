"""Écrit data/saaq.json : autos de promenade (CLAS = PAU, « automobile ou camion léger » des particuliers)
autorisées à circuler au 31 décembre, au Québec et dans la région administrative de Montréal (06, l'île).

Étape 1 (longue, ~10 Go lus en continu, rien n'est gardé sur le disque) :
  for an in 2011 ... 2022; do
    curl -s https://dq-prd-bucket1.s3.ca-central-1.amazonaws.com/saaq/Vehicule_En_Circulation_$an.csv \
      | python3 scripts/compter_saaq.py $an scripts/saaq/c$an.json
  done
Étape 2 : python3 scripts/preparer_saaq.py

Source : SAAQ, « Véhicules en circulation », Données Québec (CC-BY 4.0).
Les autres régions ne sont pas publiées ici : la Montérégie perd ~97 000 autos en 2021 (limites des régions modifiées)."""
import json, glob, os, datetime
DERNIERE_ANNEE = 2021   # choix éditorial : 2022 exclue de la page (fichier compté, mais pas publié)
ICI = os.path.dirname(os.path.abspath(__file__))
annees = []
for f in sorted(glob.glob(os.path.join(ICI, 'saaq', 'c*.json'))):
    d = json.load(open(f, encoding='utf-8'))
    if int(d['an']) > DERNIERE_ANNEE: continue
    cr = d['clas_region']
    assert list(d['AN']) == [d['an']], f            # une seule année par fichier
    quebec = sum(v for k, v in cr.items() if k.split('|')[0] == 'PAU')
    montreal = sum(v for k, v in cr.items() if k == 'PAU|Montréal (06)')
    assert montreal > 0, f
    annees.append({'an': int(d['an']), 'quebec': quebec, 'montreal': montreal})
ans = [a['an'] for a in annees]
assert ans == list(range(ans[0], ans[-1] + 1)), ans    # aucune année manquante
json.dump({
    'source': 'SAAQ, Véhicules en circulation (Données Québec, CC-BY 4.0)',
    'source_url': 'https://www.donneesquebec.ca/recherche/dataset/vehicules-en-circulation',
    'definition': 'Automobiles et camions légers de promenade (CLAS = PAU) autorisés à circuler au 31 décembre ; Montréal = région administrative 06 (île de Montréal), selon la résidence du propriétaire.',
    'prepare': datetime.date.today().isoformat(),
    'annees': annees,
}, open(os.path.join(ICI, '..', 'data', 'saaq.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(annees[0], annees[-1])
