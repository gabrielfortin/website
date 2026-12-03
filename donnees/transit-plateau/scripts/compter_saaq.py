"""Lit un CSV SAAQ « Véhicules en circulation » sur l'entrée standard ; compte par (CLAS, REG_ADM),
et par CLAS pour la ville de Montréal (CG_FIXE 66023). Écrit un JSON."""
import csv, sys, io, json, collections
an = sys.argv[1]
f = io.TextIOWrapper(sys.stdin.buffer, encoding='utf-8-sig', newline='')
r = csv.reader(f)
tete = next(r)
iC, iR, iG, iA = tete.index('CLAS'), tete.index('REG_ADM'), tete.index('CG_FIXE'), tete.index('AN')
reg = collections.Counter(); ville = collections.Counter(); ans = collections.Counter(); n = 0
for l in r:
    n += 1
    reg[l[iC] + '|' + l[iR]] += 1
    if l[iG].strip() == '66023': ville[l[iC]] += 1
    ans[l[iA]] += 1
json.dump({'an': an, 'lignes': n, 'colonnes': tete, 'AN': ans, 'clas_region': reg, 'clas_ville_montreal': ville},
          open(sys.argv[2], 'w'), ensure_ascii=False)
print(an, n)
