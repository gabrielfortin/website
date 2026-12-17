# Structure et pages — gabfortin.com

Vue d'ensemble : [README.md](README.md) ; procédures : [CONTENU.md](CONTENU.md).

## Structure du site

```
/
├── index.html                          # Page d'accueil
├── applications/
│   └── index.html                      # Hub des applications
├── cartes/
│   └── index.html                      # Cartes interactives
├── donnees/
│   └── index.html                      # Données ouvertes
├── plans/
│   ├── index.html                      # Redirection vers le blogue (anciens liens)
│   ├── pum-2050/  metro-2025/  reb-2025/   # Plans, listés dans le blogue
├── articles/
│   ├── index.html                      # Liste des articles
│   ├── declaration-traite-alimentation-vegetale/
│   │   └── index.html                  # Article: Déclaration en appui au Traité pour une alimentation végétale
│   ├── payer-pour-les-rues-du-plateau/
│   │   └── index.html                  # Article: Qui devrait payer pour les rues du Plateau ?
│   ├── velo-hiver/
│   │   └── index.html                  # Article: Le vélo d'hiver et les données
│   ├── avant-apres/
│   │   └── index.html                  # Article: Outil Avant / Après
│   ├── feed.xml                        # Flux RSS du blogue (mis à jour à la main)
│   ├── parc-1/
│   │   └── index.html                  # Article: Sécuriser l'avenue du Parc
│   ├── refonte-stm-2026/
│   │   └── index.html                  # Article: Refonte STM 2026
│   └── le-rem-et-le-plateau/
│       └── index.html                  # Article: REM et Plateau
├── parcours/
│   └── index.html                      # Parcours professionnel et engagements
├── projets/
│   └── index.html                      # Projets intéressants créés par des amis
├── don/
│   └── index.html                      # Faire un don
├── noel/                              # « Joyeuses fêtes, le Plateau ! » : page cachée, voir CODE.md
├── confidentialite/
│   └── index.html                      # Politique de confidentialité (Loi 25)
├── fichiers/                           # PDF des déclarations/résolutions
├── fonts/                              # Police Inter (woff2) + licence
├── 404.html                            # Page « introuvable » (chemins absolus, voir « Liens et chemins »)
├── llms.txt                            # Résumé du site destiné aux IA
├── link.json                           # Fiche Person (schema.org) de référence
├── sitemap.xml
└── robots.txt
```

## Pages et navigation

### Accueil (`/index.html`)
Page principale : présentation, puis
- **Explorer** : les outils à la une (`featured-main` : bloquerlataxe.com depuis le 11 décembre 2026, Notre année à vélo, mestaxes.com), **Compteurs Vélo Montréal** → https://compteurvelo.com et **Avant / Après** → https://avant-apres.ca ;
- **Derniers articles** : les 3 articles les plus récents de `articles/index.html`, sans celui qui est à la une (écrits à la main : voir CONTENU.md, « Nouvel article ») ; les cartes Blogue, Cartes, Données et Parcours, qui répétaient le menu, ont été retirées en novembre 2026 ;
- **Engagements** (Projet Montréal, conseil d'arrondissement) et **Reels populaires** (le titre de chaque reel est déjà sur sa vignette : il reste dans la page pour les lecteurs d'écran seulement).

Les sections ne sont jamais cachées en attendant le défilement (robots, aperçus de lien, impression) : seule une section encore sous l'écran au chargement s'anime en y entrant (`.section.apparait`).

Barre du haut, sur toutes les pages : à gauche la marque (photo ronde `img/avatar.jpg` + « Gabriel Fortin », la photo seule sous 600 px), menu centré, « Me soutenir » à droite.

Navigation principale: Blogue, Cartes, Données, Parcours.

### Contenu principal

#### Cartes (`/cartes/`)

1. **Avant / Après** → https://avant-apres.ca
2. **Carte accessibilité universelle** — encore grisée, non cliquable (`<div class="carte-item is-disabled">`, pas un `<a>`), alors que le projet `carte-au` est en ligne sur https://montrealaccessible.ca (novembre 2026 : à relier). Icône : `img/carte-au.svg`.
3. **Réseau artériel de Montréal** → `./reseau-arteriel/carte.html`
4. **Collisions et réseau artériel** → `./collisions-reseau-arteriel/` (réutilise les tronçons de `reseau-arteriel/data/` ; méthode dans son `NOTES.md`)
5. **Pistes cyclables Plateau** → https://pistes.gabfortin.com
6. **Résultats des élections 2025** → `./elections-2025/ParSectionDeVote.html`
7. **Modes rapides et fréquents**
8. **Stationnement Plateau** → https://parking.gabfortin.com
9. **Accès aux tiers lieux** → `./tiers-lieux/` (carte lourde : `data/arrondissements/<clé>.json` écrit par `script/preparer_tiers_lieux.py`, vérifié par `script/verifier_tiers_lieux.py` ; méthode dans son `NOTES.md`)

La carte « Sens uniques et parcours traversants » a été retirée (novembre 2026) : elle est devenue l'onglet « Simulateur » de l'outil privé `securite-plateau` (pld.gabfortin.com), avec son script et ses données. `cartes/sens-uniques/index.html` ne fait que renvoyer vers `/cartes/`.

Pour ajouter une carte « à venir » (grisée, non cliquable) : utiliser un `<div class="carte-item is-disabled" aria-disabled="true">` au lieu d'un `<a>`, et remplacer la flèche « Explorer la carte » par `<span class="carte-arrow">Bientôt disponible</span>`. Le style `.is-disabled` (opacité réduite, `grayscale`, pas de hover) est défini dans le `<style>` de `cartes/index.html`.


**Composant de carte commun** : toutes les cartes de `cartes/` chargent `cartes/vendor/carte/` (modèle `~/Developer/outils/communs/carte/`, copie à tenir à jour) au lieu de Leaflet : même API (`L.map`, `L.geoJSON`…, Folium compris), dessinée par MapLibre GL sur le fond vectoriel OpenFreeMap (Positron, ou Dark en mode sombre). Les appels `L.tileLayer` vers OpenStreetMap ou CARTO sont ignorés. Ordre : `maplibre-gl.css`, `carte.css`, puis `maplibre-gl.js`, `carte.js`, puis le code de la page. Recette : `~/Developer/MAP-DESIGN-SYSTEM.md`.

**Attente des cartes** : `cartes/chargement-cartes.js` (`attenteCarte(scène, titre)`) et `cartes/chargement-scenes.css` (urne, rues, carrefour), sur la base commune `cartes/vendor/chargement.js` + `.css` (copies de `~/Developer/outils/communs/`). Une nouvelle carte ajoute sa propre scène liée à ses données (DESIGN-PAGES.md, « Attente et arrivée d'un résultat »).

**Mode sombre des cartes verre** : `cartes/reseau-arteriel/carte.html`, `cartes/collisions-reseau-arteriel/index.html`, `cartes/modes-rapides-et-frequents/map.html` et les deux cartes `cartes/elections-2025/Par*.html` chargent `cartes/carte-sombre.css` **après** leur `<style>`. Cette feuille ne contient que les règles sombres (jetons du dashboard verre, textes de marque, popups ; le fond sombre vient du style Dark d'OpenFreeMap) ; le mode clair reste dans chaque page. Une nouvelle carte de `cartes/` doit la relier aussi, et toute couleur claire écrite en dur dans une carte doit y être surchargée. C'est une copie du modèle commun `~/Developer/outils/communs/carte/carte-sombre.css` (aussi utilisé par securite-plateau) : la changer dans le modèle, puis `recopier_communs.py --appliquer`. Recette : `~/Developer/MAP-DESIGN-SYSTEM.md`, section « Mode sombre ».
#### Données (`/donnees/`)

1. **Compteurs Vélo Montréal** → https://compteurvelo.com
2. **Mobilité Montréal (ARTM)** → https://artm.gabfortin.com
3. **Déchets Montréal** → https://dechets.gabfortin.com
4. **Trouver le district** → `./district/` : adresse → district, arrondissement, élu·es. Copie publique de l'outil du cabinet (`outils-cabinet/district/`, cabinet.gabfortin.com) : mêmes `js/adresse.js`, `js/district.js` et `data/district/`, dans son propre dossier (style D, barre du haut des outils). Le composant de carte est celui de `cartes/vendor/carte/`. Les données se régénèrent dans outils-cabinet (`scripts/preparer_district.py`) puis se recopient ici (`cp -r ../outils-cabinet/data donnees/district/`), de même que toute correction de `adresse.js` ou `district.js`.
5. **Trafic de transit au Plateau** → `./transit-plateau/` : copie publique, **sans carte ni section « Interprétation »**, de l'onglet « Transit » de l'outil privé `securite-plateau` (pld.gabfortin.com). Mêmes résultats (`data/resultats.json`, `motorisation.json`, `verification.json`, recopiés de `securite-plateau/data/transit/` après chaque nouveau calcul de `scripts/estimer_transit.py`). `js/transit.js` est la copie allégée (sans carte) ; `css/page.css` fait du panneau une page à une colonne. En haut, un encadré à part, « estimations publiées » (chiffres des médias de 2008 à 2015, écrits à la main dans `index.html`), volontairement sans lien avec les chiffres de l'ARTM. Puis l'encadré « De plus en plus d'autos » : autos des particuliers (SAAQ, classe PAU) au Québec et sur l'île, 2011 à 2021 (2022 exclue par choix : `DERNIERE_ANNEE` du script), graphique Chart.js (`vendor/`, `js/saaq.js`) lu dans `data/saaq.json`, écrit par `scripts/preparer_saaq.py` à partir des décomptes `scripts/saaq/c<année>.json` de `scripts/compter_saaq.py` (marche à suivre en tête du script). Les régions de la couronne ne sont pas montrées : la Montérégie perd ~97 000 autos en 2021 (limites des régions).
6. **Vignettes SRRR et tarification du stationnement** → `./stationnement-plateau/` : vignettes délivrées au Plateau et places tarifées sur rue. `data/stationnement.json` est écrit par `scripts/preparer_stationnement.py` (stdlib, à relancer à la main ; met aussi à jour les dates affichées, mais pas `apercu.jpg`). L'API du portail **ignore le paramètre `filters`** pour ce jeu : le script lit toute la ville (~890 000 lignes) et filtre l'arrondissement lui-même. Places : fichier de l'Agence en cp1252, retenues si leur centre est dans `scripts/limite-plateau.geojson` (limites administratives de la Ville). Seuls des totaux sont publiés, jamais les numéros de vignette. Part des places avec vignette ou tarification : **estimation** (`data/estimation.json`) de `scripts/estimer_part_tarifee.py <géobase.json>` (GeoJSON de la Géobase, à télécharger, non versionné ; copie locale : `../securite-plateau/sources/peage/geobase.json`). Le script rattache les panneaux aux côtés de rue, suit les flèches (code 2 = gauche, 3 = droite, vu de la rue ; déduit des panneaux `\A EN TOUT TEMPS` près des intersections, 97 % concordants) et compte une place par 6 m. Règles de classement des panneaux : fonctions `genre()` et `permet()` ; hypothèses : `BASE` et `SCENARIOS`. Corrections de Gabriel : `scripts/corrections.json` (`ID_TRC` de la Géobase + `G` ou `D`), appliquées à chaque calcul et affichées dans la méthode ; `effet` vaut `retirer` (aucun stationnement ; ses places tarifées, s'il y en a, passent au côté opposé), `sans_gratuit` (garder seulement vignettes et parcomètres) ou `confirmer` (stationnement réel sans panneau) ; le script s'arrête si un côté n'existe plus. Sur un côté de rue qui a des vignettes, un panneau de nettoyage ne confirme pas une place gratuite : deux endroits vérifiés par Gabriel (du Parc-La Fontaine, 17 décembre 2026) étaient l'un en vignette, l'autre interdit, sans panneau dans les données. Les places non confirmées sont départagées par un échantillon de 30 places tirées au hasard et vérifiées par Gabriel (`scripts/verifications.json`). Le calcul donne 79 % ; la fourchette affichée (70 à 85 %, `RETENU` dans le script) et « 3 sur 4 » sont un jugement qui tient compte de la marge d'erreur, des 9 réponses « inconnu » et des entrées comptées dans les zones de vignettes. Le script s'arrête si le calcul sort de cette fourchette. « 3 sur 4 », les hypothèses de la méthode et le 97 % sont écrits à la main : à revoir si le résultat change. Styles et Chart.js repris directement de `../transit-plateau/` (ne pas déplacer ces fichiers) ; `css/page.css` n'a que les ajouts.
7. **Résultats élections municipales Montréal 2025** → `./elections-2025/resultats.html`

#### Blogue (`/articles/`) : articles et plans

Articles :
- **Bloquer la taxe : écrivez à vos élu·es avant le 16 décembre** (11 décembre 2026) — `/articles/bloquer-la-taxe/index.html`
- **Notre année à vélo 2026, le récap** (7 décembre 2026) — `/articles/recap-velo-2026/index.html`
- **Combien va vous coûter la hausse de taxes ?** (25 novembre 2026, avec une mise à jour sur le 6,5 %) — `/articles/mestaxes/index.html`
- **Une déclaration en appui au Traité pour une alimentation végétale** (9 décembre 2026) — `/articles/declaration-traite-alimentation-vegetale/index.html`
1. **Qui devrait payer pour les rues du Plateau ?** — `/articles/payer-pour-les-rues-du-plateau/index.html`
2. **Le vélo d'hiver et les données** — `/articles/velo-hiver/index.html`
3. **Avant / Après : voir comment l'espace public se transforme** — `/articles/avant-apres/index.html`
4. **Proposition pour sécuriser un tronçon dangereux de l'avenue du Parc** — `/articles/parc-1/index.html`
5. **L'impact de la refonte STM 2026 au Plateau-Mont-Royal** — `/articles/refonte-stm-2026/index.html`
6. **L'arrivée du REM et son impact sur le Plateau** — `/articles/le-rem-et-le-plateau/index.html`

Plans (catégorie « Plan ») :
4. **Prolongement du métro** (15 octobre 2025) — `/plans/metro-2025/index.html`
5. **Réseau Express Bus** (14 octobre 2025) — `/plans/reb-2025/index.html`
6. **PUM 2050** (septembre 2025) — `/plans/pum-2050/index.html`

Les plans gardent leurs adresses sous `/plans/`, mais sont listés dans le blogue et le flux RSS, et leur fil d'Ariane pointe vers le Blogue. L'ancienne page `/plans/` redirige vers `/articles/` (redirection HTML, GitHub Pages ne permettant pas les redirections serveur). Pour un nouveau plan : le créer sous `/plans/NOM/` et l'ajouter au blogue comme un article.

**Recherche et filtre par catégorie** : `articles/index.html` a une barre de recherche (filtre en direct sur le titre, le texte et la catégorie de chaque article, via JS vanilla, pas de dépendance) et des « chips » de filtre par catégorie (Tous, Vélo, Espace public, Mobilité, Environnement, Transport, Élections, Budget, Plan). Les deux filtres se combinent. Pour une nouvelle catégorie d'article : ajouter un bouton `<button class="filter-chip" data-category="nom-en-minuscules">Nom</button>` dans `#articles-filters`, la valeur de `data-category` doit correspondre (en minuscules) au texte de `.article-category` de l'article.

#### Parcours (`/parcours/`)

Formation, carrière (incl. passage chez Bell) et dossiers portés comme conseiller d'arrondissement (plan propreté 2026, mobilité durable & Vision Zéro, itinérance et sécurité des écoles — district de Jeanne-Mance).

#### Projets intéressants (`/projets/`)

Projets créés par des amis:
1. **Simulateur TC — ARTM** → https://live-transit.regardemon.site
2. **Carte des trajets Bixi** → https://etienneld.com/bixi-trajets-2025/
3. **CartoMTL : le GeoGuessr de Montréal** → https://cartomtl.com

#### Don (`/don/`)

Page pour faire un don.

### Applications (`/applications/`)

- **Compteurs Vélo Montréal** → https://compteurvelo.com
- **Pistes cyclables Plateau** → https://pistes.gabfortin.com
- **Stationnement Plateau** → https://parking.gabfortin.com
- **Déchets Montréal** → https://dechets.gabfortin.com

## Mise en page des sections de contenu

Les pages `cartes/`, `donnees/` et `articles/` n'ont plus de `<h2 class="section-label">` au-dessus de leur grille/liste (ex. « Cartes Disponibles », « Ensembles de Données », « Articles et plans ») — retiré pour alléger la page. Leur `<section class="section">` principale porte en plus la classe `.section-top-tight` (définie dans `css/site.css`, à côté de `.section`), qui réduit le `padding-top` de `3.5rem` à `2rem` pour compenser l'absence du label. Si un label est réintroduit sur une de ces pages, retirer `.section-top-tight` pour revenir à l'espacement standard.

## Favicon

Les icônes d'onglet sont la photo de Gabriel en cercle, générées par `scripts/favicon.py` à partir de `img/Gabriel Fortin.png` (recadrage centré sur le visage, réglable en tête du script) :

- `favicon.ico` (16/32/48 px) : à la racine, pour les outils qui le cherchent sans lire le HTML
- `favicon-48.png`, `favicon-192.png` : icônes d'onglet et de résultats Google (cercle sur fond transparent)
- `apple-touch-icon.png` (180 px) : écran d'accueil iOS ; photo carrée pleine, car iOS arrondit les coins lui-même et remplit la transparence en noir

La barre de navigation n'affiche plus de logo : un lien texte « Accueil » (`.nav-home`, `aria-current="page"` sur l'accueil) est à gauche, les autres liens au centre (grille `1fr auto 1fr`) et « Me soutenir » à droite. La barre est recopiée dans chaque page : après un changement, `python3 ~/Developer/outils/verifier_barre.py` vérifie qu'elle est identique partout. L'image du flux RSS reste l'ancien logo : `favicon-96.png`, dérivé de `favico.png` (1254 px, 1,4 Mo, plus chargé par les pages). Le script n'y touche pas.

Chaque page doit inclure, à la fin du `<head>` :

```html
<script data-goatcounter="https://gabfortin.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
```

La page `/confidentialite/` décrit ce que le site collecte. **La mettre à jour (et changer la date en bas de page) si on ajoute un outil ou un service externe** : formulaire, infolettre, vidéo intégrée, autre outil de statistiques, etc. Un lien « Confidentialité » figure dans le pied de page de chaque page.

Les cartes interactives ouvertes dans une fenêtre modale sont comptées comme des pages vues distinctes, ce qui permet de voir quelles cartes sont consultées.

## Liens et chemins
- Tous les liens utilisent des chemins relatifs
- **Exception : `404.html`** utilise des chemins absolus (`/css/site.css`), car GitHub Pages la sert à n'importe quelle URL introuvable, peu importe sa profondeur. Elle ne s'affiche donc correctement qu'en ligne ou via un serveur local (`python3 -m http.server`). Les visites de pages introuvables apparaissent dans GoatCounter avec le préfixe `404`, ce qui permet de repérer les liens brisés.
- Les images sous la ligne de flottaison ont `loading="lazy"` (chargement différé). Ne pas le mettre sur le logo ni sur la première image visible d'une page.
- Les fils d'Ariane relient chaque page à sa section ; la barre de navigation est sur chaque page.

## Notes techniques

- **Base** : HTML, CSS et JavaScript sans framework ni étape de build
- **Mise en page adaptative** : ordinateur, tablette, téléphone
- **Animations** : keyframes CSS (fadeIn, slideIn, glow, float, badgePulse)
- **Verre dépoli** : `blur`, `backdrop-filter`
- **Accessibilité** : fils d'Ariane, navigation logique, HTML sémantique
- **Statistiques** : GoatCounter (voir [CONTENU.md](CONTENU.md), « Statistiques de visite »)
- **SEO / IA** : Open Graph, JSON-LD (schema.org), `sitemap.xml`, `llms.txt`, flux RSS
- **Performance** : aucune dépendance externe (sauf les bibliothèques des cartes interactives)
- **Police** : Inter variable hébergée localement dans `fonts/` (licence SIL OFL, `fonts/OFL.txt`), déclarée en haut de `css/site.css`. Les cartes de `cartes/` lient `fonts/polices.css` (Inter + Poppins, modèle commun `outils/communs/polices/`). Ne pas remettre le lien Google Fonts.
- **Images** : les balises `<img>` utilisent des fichiers `.webp` redimensionnés à la taille d'affichage (×2 à ×3 pour les écrans Retina). Les originaux PNG/JPG sont conservés pour `og:image`, le JSON-LD et le flux RSS, car certains réseaux sociaux acceptent mal le WebP. Pour une nouvelle image : la convertir en WebP (qualité 85) et garder l'original à côté si elle sert d'aperçu de partage.
- **Images de partage de l'accueil et de `/don`** : `img/og-accueil.jpg` et `img/og-don.jpg` (1200 × 630, même famille que celles d'avantapres et de montrealaccessible.ca) sont faites à partir du gabarit `scripts/og-image.html` (`?page=don` pour la seconde ; `?page=transit` pour `donnees/transit-plateau/apercu.jpg` ; `?page=stationnement` pour `donnees/stationnement-plateau/apercu.jpg`). Pour les modifier, éditer le gabarit, puis suivre les étapes en commentaire en tête du fichier.

## Numéro de version et cache

`.version.json` + `version.txt` (novembre 2026) : le hook `pre-commit` (`outils/version.py`) numérote chaque
commit et écrit `?v=x.y.z` sur `css/site.css` (et les autres CSS/JS locaux) dans les pages listées. Sans ça,
un navigateur qui garde l'ancien `site.css` en cache (GitHub Pages / Cloudflare : jusqu'à 4 h) l'affiche avec
le nouveau HTML. Les pages de cartes de `cartes/` y sont aussi (composant de carte, attente, don.js). Nouvelle page qui charge des CSS/JS locaux : l'ajouter à `pages` dans `.version.json`.
