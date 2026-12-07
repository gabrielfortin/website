# Repères dans le code

Le code publié (HTML, CSS, JS, SVG) n'a pas de commentaires : tout ce qui est
servi se lit dans le code source (règle du 5 décembre 2026, voir
`~/Developer/CLAUDE.md`). Les explications qui étaient en commentaires sont
ici, par fichier ; chacune est rattachée à la ligne de code qu'elle précédait
(entre accents graves). Les fichiers communs sont expliqués dans
`outils/communs/CODE.md`.

## `404.html`

- `<link rel="icon" href="/favicon.ico" sizes="any">` : Page servie par GitHub Pages pour toute URL introuvable : chemins absolus obligatoires
- `<script>window.goatcounter = { path: function (p) { return '404 ' + p ` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)
- `<script>window.goatcounter = { path: function (p) { return '404 ' + p ` : Les URL introuvables sont préfixées « 404 » pour repérer les liens brisés dans le tableau de bord

## `applications/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `articles/avant-apres/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `articles/carte-elections-2025/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `articles/declaration-reseau-cyclable/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `articles/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `articles/le-rem-et-le-plateau/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `articles/parc-1/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `articles/payer-pour-les-rues-du-plateau/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `articles/refonte-stm-2026/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `articles/resolution-petrole-sables-bitumineux/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `articles/velo-hiver/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `cartes/artm-map/artm-map.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)
- `<link rel="stylesheet" href="../vendor/carte/maplibre-gl.css?v=1.7.4">` : Composant de carte commun (API de Leaflet dessinée par MapLibre, fond OpenFreeMap) : ../vendor/carte/

## `cartes/chargement-cartes.js`

- `urne: '<span class="u-parti u-p1"></span><span class="u-parti u-p2"></` : Élections : bulletins dans l'urne, pastilles des partis
- `rues: '<span class="r-plan"><i class="r-locale r-h6"></i><i class="r-l` : Réseau artériel : les rues se tracent des artères principales aux rues locales
- `carrefour: '<span class="k-route-h"></span><span class="k-route-v"></s` : Collisions : deux voitures, l'impact, les points de collision
- `tiers: '<span class="t-rues"></span><i class="t-lot t-l1"></i><i class` : Tiers lieux : autour d'un parc, les lots passent du rouge au vert, du plus proche au plus loin

## `cartes/chargement-scenes.css`

- `pastilles des partis jaillissent comme des résultats ─────────────────` : Scènes d’attente des cartes de gabfortin.com/cartes/ (base : vendor/chargement.css, modèle outils/communs/) ch-urne (élections), ch-rues (réseau artériel), ch-carrefour (collisions).
- `.r-plan { inset: -20%; transform: rotate(-34deg); }` : Urne : des bulletins tombent dans la fente, l importance, des artères principales (rouge) aux rues locales (gris), comme la légende de la carte
- `.k-route-h, .k-route-v { background: rgba(80, 88, 96, .55); }` : Carrefour : deux voitures arrivent, l allument autour comme sur la carte
- `.t-rues { inset: 0; background:` : Tiers lieux : un parc au centre ; ses ondes « atteignent » les lots, qui passent du rouge au vert, du plus proche au plus loin, comme sur la carte

## `cartes/collisions-reseau-arteriel/index.html`

- `<link rel="stylesheet" href="../vendor/carte/maplibre-gl.css?v=1.7.4">` : Composant de carte commun (API de Leaflet dessinée par MapLibre, fond OpenFreeMap) : ../vendor/carte/
- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)
- `:root {` : Gabarit : ../reseau-arteriel/carte.html (même système « verre », même carte de base)
- `.gf-summary {` : Résumé mobile (le panneau est fermé par défaut sur téléphone)
- `const TRONCONS_URL = '../reseau-arteriel/data/';` : Tronçons : ../reseau-arteriel/data/<slug>.json, [[[lng, lat], ...], classe, artere, nom]
- `const COL = {` : Collisions : data/<slug>.json = { noms: [...], collisions: [rangée, ...] }, écrit par
- `const COL = {` : script/preparer_collisions.py. Position de chaque champ dans une rangée :
- `NUM: 0,` : numéro de NO_SEQ_COLL (« SPVM _ AAAA _ numéro »)
- `GRAV: 4,` : index dans meta.gravites (0 = Mortel … 4 = Dommages matériels inférieurs au seuil)
- `CAT: 5,` : classe du tronçon retenu (0-9), -1 = détachée du réseau, -3 = aucun tronçon à 60 m
- `METHODE: 7,` : 1 = tronçon du même nom que RUE_ACCDN, 0 = tronçon le plus proche
- `MORTS: 8, BG: 9, BL: 10,` : NB_MORTS, NB_BLESSES_GRAVES, NB_BLESSES_LEGERS
- `PIETON: 11, VELO: 12,` : NB_VICTIMES_PIETON, NB_VICTIMES_VELO
- `RUE: 13, PRES: 14,` : RUE_ACCDN, ACCDN_PRES_DE (index dans noms, -1 = vide)
- `TRONCON: 15,` : nom du tronçon retenu (index dans noms)
- `DIST: 16,` : distance au tronçon, en mètres
- `const VICTIMES = {` : Filtre « Victimes » : collisions avec au moins une victime de ce type (champs de la source)
- `const CLASSE_NAMES = {` : Mêmes libellés et couleurs que ../reseau-arteriel/carte.html
- `const GROUPES = [` : Regroupements des classes pour les pourcentages (choix éditorial, expliqué dans la modale)
- `const SEV_RADIUS = [6, 5, 3.6, 2.6, 2.6];` : Taille des points selon la gravité (px, au zoom 15)
- `collisions: [],` : objets { r, noms, x0, y0, an, k }, triés du moins grave au plus grave
- `sev: new Set([0, 1, 2]),` : Par défaut : collisions avec victimes seulement (les deux catégories « Dommages matériels » décochées)
- `victime: 'tous',` : 'tous' ou une clé de VICTIMES
- `renderer: L.canvas({ tolerance: L.Browser.mobile ? 12 : 8 }),` : Zone de clic élargie autour des rues (en px de chaque côté du trait)
- `map.setView([45.52, -73.58], 13);` : Fond de carte : OpenFreeMap (Positron, ou Dark en mode sombre), posé par ../vendor/carte/carte.js
- `const PointsLayer = L.Layer.extend({` : Calque de points (canevas maison : des dizaines de milliers de points restent fluides)
- `m.on('move zoom moveend zoomend resize viewreset', this.redraw, this);` : « move » et « zoom » : les volets du composant de carte ne suivent pas le glissement comme ceux de Leaflet
- `const f = z >= 17 ? 1.25 : z >= 16 ? 1 : z >= 15 ? 0.85 : z >= 14 ? 0.` : Petits points et plus transparents de loin, sinon ils cachent les rues
- `nearest: function (containerPoint, tol) {` : Collision visible la plus proche d'un point de l'écran (en px), ou null
- `const hit = points.nearest(e.containerPoint, 9);` : Une collision sous le curseur l'emporte sur la rue
- `if (!c && !kmOf(g.classes)) return;` : ex. aucune autoroute sur le Plateau
- `const parG = [0, 0, 0, 0, 0];` : Compteurs par gravité (période choisie)
- `return list.sort((a, b) => b.r[COL.GRAV] - a.r[COL.GRAV]);` : Les plus graves dessinés en dernier (au-dessus)
- `const ATTENTE = attenteCarte('carrefour', 'Chargement des collisions…'` : Attente : carrefour, impact et points de collision (chargement-cartes.js)
- `(function renderLegend() {` : Légende des rues (cases à cocher, comme sur la carte du réseau artériel)
- `fetchJSON('./data/meta.json').then(meta => {` : Méta (période, gravités, dates) et résumé (km de rues)
- `const sidebarToggle = document.getElementById('gfSidebarToggle');` : Panneau latéral (ouvert par défaut sur ordinateur, fermé sur mobile)

## `cartes/elections-2025/ParDistrict.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)
- `<link rel="stylesheet" href="../vendor/carte/maplibre-gl.css?v=1.7.4">` : Composant de carte commun (API de Leaflet dessinée par MapLibre, fond OpenFreeMap) : ../vendor/carte/
- `.gf-brand { flex: 1 1 0; } .gf-header-spacer { display: none; } .gf-br` : titre qui rétrécit : le bouton « Faire un don » et le « i » restent sur la ligne
- `function geo_json_228d8146bc3ccd4cc9bf1d95cb57f6c5_styler(feature) {` : Fond de carte : OpenFreeMap, posé par ../vendor/carte/carte.js
- `const ensemble = String(feature.properties.winner_party || '').startsW` : Violet : district gagné par Ensemble Montréal ; vert : Projet Montréal.
- `const ensemble = String(feature.properties.winner_party || '').startsW` : Le gagnant vient de data/gagnants-districts.json (script/genmap3.py).
- `const attente = attenteCarte('urne', 'Dépouillement des résultats…');` : Contours (data/districts.json) + gagnant de la mairie de Montréal par
- `const attente = attenteCarte('urne', 'Dépouillement des résultats…');` : district (data/gagnants-districts.json), produits par script/genmap3.py.
- `const attente = attenteCarte('urne', 'Dépouillement des résultats…');` : Attente : bulletins dans l'urne (chargement-cartes.js, chargement-scenes.css)

## `cartes/elections-2025/ParSectionDeVote.html`

- `<link rel="stylesheet" href="../vendor/carte/maplibre-gl.css?v=1.7.4">` : Composant de carte commun (API de Leaflet dessinée par MapLibre, fond OpenFreeMap) : ../vendor/carte/
- `<div id="wm" class="watermark" title="Carte des résultats 2025">` : Bannière avec images et noms, en bas à gauche
- `.gf-sidebar-toggle {` : Burger : en haut à droite du panneau quand il est ouvert ; bouton flottant sous le bandeau quand il est fermé
- `.gf-brand { flex: 1 1 0; } .gf-header-spacer { display: none; } .gf-br` : titre qui rétrécit : le bouton « Faire un don » et le « i » restent sur la ligne
- `.leaflet-popup-content-wrapper {` : Detail panel (replaces popup)
- `const DOSSIER_DONNEES = './data/';` : Données chargées à la demande dans ./data/ (produites par script/genmap3.py) : seulement l'arrondissement choisi, gardé en mémoire ensuite. La mairie de Montréal (groupe « 0 ») charge les sections des 19 arrondissements. Architecture des « cartes lourdes » : ~/Developer/MAP-DESIGN-SYSTEM.md.
- `const RESULTS_INDEX = {};` : rempli groupe par groupe (data/resultats/<groupe>.json)
- `const arrondGroups = {};` : Regroupement des postes par arrondissement (le code avant le point dans la clé)
- `map.setView([45.55, -73.6], 11);` : Fond de carte : OpenFreeMap (Positron, ou Dark en mode sombre), posé par ../vendor/carte/carte.js
- `function catmullRomSmooth(points, segments) {` : Réseau du métro (calque optionnel), tracé adouci par une spline de Catmull-Rom
- `const attente = attenteCarte('urne', 'Dépouillement des résultats…');` : Attente : bulletins dans l'urne (chargement-cartes.js, chargement-scenes.css)
- `let demande = 0;` : Affiche un arrondissement : charge ses résultats et ses sections (une seule
- `let demande = 0;` : fois), puis recolore. Un numéro de demande ignore une réponse arrivée après
- `const sidebarToggle = document.getElementById('gfSidebarToggle');` : Sidebar toggle (ouverte par défaut sur desktop, fermée sur mobile)
- `const headerEl = document.querySelector('.gf-header');` : Le bouton flottant se place sous le bandeau, dont la hauteur varie en mobile (contrôles sur 2 lignes)
- `(function initBanner() {` : Initialiser la bannière images + noms

## `cartes/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `cartes/modes-rapides-et-frequents/map.html`

- `<link rel="stylesheet" href="../vendor/carte/maplibre-gl.css?v=1.7.4">` : Composant de carte commun (API de Leaflet dessinée par MapLibre, fond OpenFreeMap) : ../vendor/carte/
- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)
- `.gf-sidebar-toggle {` : Burger : en haut à droite du panneau quand il est ouvert ; bouton flottant sous le bandeau quand il est fermé
- `.gf-brand { flex: 1 1 0; } .gf-header-spacer { display: none; } .gf-br` : titre qui rétrécit : le bouton « Faire un don » et le « i » restent sur la ligne
- `const modeLayers = {};` : Fond de carte : OpenFreeMap (Positron, ou Dark en mode sombre), posé par ../vendor/carte/carte.js
- `const sidebarToggle = document.getElementById('gfSidebarToggle');` : Sidebar toggle (ouverte par défaut sur desktop, fermée sur mobile)
- `const headerEl = document.querySelector('.gf-header');` : Le bouton flottant se place sous le bandeau, dont la hauteur varie en mobile (contrôles sur 2 lignes)

## `cartes/reseau-arteriel/carte.html`

- `<link rel="stylesheet" href="../vendor/carte/maplibre-gl.css?v=1.7.4">` : Composant de carte commun (API de Leaflet dessinée par MapLibre, fond OpenFreeMap) : ../vendor/carte/
- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)
- `.gf-sidebar-toggle {` : Burger : en haut à droite du panneau quand il est ouvert ; bouton flottant sous le bandeau quand il est fermé
- `.gf-brand { flex: 1 1 0; } .gf-header-spacer { display: none; } .gf-br` : titre qui rétrécit : le bouton « Faire un don » et le « i » restent sur la ligne
- `.gf-street-label-wrap { background: none; border: none; }` : Mode « une seule rue » : étiquette à côté du tracé + bouton pour revenir
- `.gf-street-label--below { transform: translate(-50%, 16px); max-width:` : Écran étroit : sous le tracé, centrée (à droite, il ne resterait presque plus de place pour la rue)
- `8: matchMedia("(prefers-color-scheme: dark)").matches ? "#e2e8f0" : "#` : Autoroute : ardoise foncée en clair, ardoise très claire en sombre (invisible sinon sur le fond sombre)
- `const hiddenClasses = new Set();` : Types de voie masqués par l'utilisateur (cases décochées dans la légende)
- `(function renderLegend() {` : Légende (statique, mêmes catégories partout ; chaque type se coche ou se décoche)
- `renderer: L.canvas({ tolerance: L.Browser.mobile ? 12 : 8 })` : Zone de clic élargie autour des rues (en px de chaque côté du trait)
- `map.setView([45.55, -73.6], 12);` : Fond de carte : OpenFreeMap (Positron, ou Dark en mode sombre), posé par ../vendor/carte/carte.js
- `function makeLine(row, style) {` : Un tronçon cliquable ; « style » remplace le style de base (mode une seule rue)
- `let focusLabel = null;` : Tous les tronçons portant le même nom dans l'arrondissement affiché, sans tenir compte
- `let focusLabel = null;` : des filtres (légende, « Afficher toutes les rues »), pour voir la rue au complet.
- `const classes = CLASSE_ORDER.filter(c => rows.some(r => r[1] === c));` : Types présents sur la rue, dans l'ordre de la légende
- `const bounds = group.getBounds();` : Point d'ancrage. Écran large : à la mi-hauteur de la rue, sur son bord est (étiquette à droite).
- `const bounds = group.getBounds();` : Écran étroit : sous la rue, centrée sur elle (donc au centre de l'écran après le cadrage).
- `const labelEl = focusLabel.getElement().firstChild;` : Cadrer la rue en laissant la place à l'étiquette, à l'en-tête et au panneau latéral
- `const ATTENTE = attenteCarte('rues', 'Tracé des rues…');` : Attente : les rues se tracent par ordre d'importance (chargement-cartes.js)
- `const sidebarToggle = document.getElementById('gfSidebarToggle');` : Sidebar toggle (ouverte par défaut sur desktop, fermée sur mobile)
- `const headerEl = document.querySelector('.gf-header');` : Le bouton flottant se place sous le bandeau, dont la hauteur varie en mobile (contrôles sur 2 lignes)

## `cartes/sens-uniques/index.html`

- `<meta name="robots" content="noindex">` : Carte retirée (novembre 2026). Les anciens liens mènent aux cartes.

## `cartes/tiers-lieux/index.html`

- `<link rel="stylesheet" href="../vendor/carte/maplibre-gl.css?v=1.7.4">` : Composant de carte commun (API de Leaflet dessinée par MapLibre, fond OpenFreeMap) : ../vendor/carte/
- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)
- `:root {` : Gabarit : ../collisions-reseau-arteriel/index.html (même système « verre », même carte de base)
- `.gf-summary {` : Résumé mobile (le panneau est fermé par défaut sur téléphone)
- `const LOT = { GEO: 0, LOG: 1, ADR: 2, UNITES: 3, D: 4, ID: 7 };   // D` : Données : data/manifeste.json (arrondissements) et data/arrondissements/<clé>.json, écrits par
- `const LOT = { GEO: 0, LOG: 1, ADR: 2, UNITES: 3, D: 4, ID: 7 };   // D` : script/preparer_tiers_lieux.py. Rangée d'un lot :
- `const LOT = { GEO: 0, LOG: 1, ADR: 2, UNITES: 3, D: 4, ID: 7 };` : D + i et ID + i, i dans l'ordre de TYPES
- `const M_PAR_MIN = 80, TEMPS_DEFAUT = 10;` : Points d'un type selon la distance : 1 jusqu'à PLEIN m, puis linéaire jusqu'à 0 à ZERO m.
- `const M_PAR_MIN = 80, TEMPS_DEFAUT = 10;` : ZERO = temps de marche choisi × 80 m/min (10 min par défaut) ; PLEIN = le quart.
- `const POIDS = { ruelle: 1, place: 1, parc: 2 };` : Poids dans la note : le parc compte double (décision de Gabriel, 20 novembre 2026)
- `const CLASSES = [` : Classes du panneau (part des logements)
- `function decoder(polys) {` : Géométrie compacte (voir code_anneaux du script) → coordonnées [lng, lat]
- `const ATTENTE = attenteCarte('tiers', 'Calcul de l’accès aux lieux…');` : Chargement d'un arrondissement
- `const ATTENTE = attenteCarte('tiers', 'Calcul de l’accès aux lieux…');` : Attente : les lots s'allument du rouge au vert autour d'un parc (chargement-cartes.js)
- `const b = coucheContour.getBounds();` : Lieux de l'arrondissement et des environs (1 km) ; le compteur ne garde que ceux dont le centre
- `const b = coucheContour.getBounds();` : est dans l'arrondissement (l[3], calculé par le script)
- `function majUrl() {` : Temps de marche : seuils, libellés, couleurs, chiffres ; gardé dans l'adresse (?temps=)
- `const sidebarToggle = document.getElementById('gfSidebarToggle');` : Panneau latéral (ouvert par défaut sur ordinateur, fermé sur mobile)

## `confidentialite/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `css/site.css`

- `@font-face {` : Système de design partagé par toutes les pages du site. Chaque page ajoute ensuite son propre <style> pour ce qui lui est spécifique.
- `@font-face {` : POLICE : Inter (variable, 400-700) hébergée localement, licence SIL OFL (fonts/OFL.txt)
- `--brand-text: #157a46;` : vert assez foncé pour du texte (contraste 5:1)
- `nav {` : Grille 1fr auto 1fr : accueil à gauche, menu centré, don à droite (barre commune, DESIGN-PAGES.md). Sur mobile, retour en flex.
- `.nav-home img {` : Marque : photo ronde + nom ; sur mobile, la photo seule (le menu a besoin de la place)
- `.nav-don {` : Bouton « Faire un don » : hors de .nav-links pour rester visible sur mobile (la liste y défile). Contour vert plutôt que fond vert : le texte garde le contraste de --text. Sur mobile, le cœur seul.
- `.section.apparait {` : Apparition à l écran (script de l est caché par défaut
- `.cards-grid,` : CARTES (composant générique et alias des anciennes variantes)
- `.article-content,` : PROSE (articles et pages de plans)
- `.modal-overlay {` : MODALE (cartes en iframe et images agrandies)

## `don/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `donnees/district/css/hybride.css`

- `@media print { .controles { display: none !important; } }` : Propre à ce site (après le bloc commun)
- `:root {` : Couleurs du bouton « i » et de la modale « À propos » (bloc commun ci-dessous)
- `.site-header .gf-info-btn { margin-left: auto; margin-right: -6px; }` : Le « i » se colle à la photo, à droite de la barre. Sur ordinateur, le menu garde sa place entre la marque et le groupe de droite.
- `footer.site-footer p { margin: 0; }` : Bas de page en trois lignes : données, indépendance, signature et version (DESIGN-PAGES.md)

## `donnees/district/css/outils.css`

- `.panel { padding: 32px 0 48px; }` : Styles propres à la page, par-dessus style.css + hybride.css (style D).
- `.outils-grille {` : Accueil : liste des outils
- `.recherche { position: relative; z-index: 40; }` : Le flou de .card crée un empilement propre : le z-index du menu de suggestions ne vaut qu intérieur. Le formulaire entier passe donc au-dessus des cartes de résultat (flou, animations), sous la barre du haut (50).
- `.radar-onde {` : Menu de suggestions sous le champ d épingle touche le sol
- `.carte-resultat { animation: resultat-entree .5s cubic-bezier(.2, .9, ` : Arrivée du résultat : la carte monte, puis ses blocs apparaissent un à un
- `@media (prefers-color-scheme: dark) {` : Sombre : faisceau plus lumineux sur fond foncé
- `@media (prefers-reduced-motion: reduce) {` : Mouvement réduit : radar fixe, épingle posée, barre immobile
- `.texte-page { max-width: 720px; }` : Page de texte (confidentialité)

## `donnees/district/js/adresse.js`

- `const ORDINAL = /^(\d+)(?:er|re|ere|eme|ieme|e)$/;` : Lecture d'une adresse montréalaise collée telle quelle, et recherche dans
- `const ORDINAL = /^(\d+)(?:er|re|ere|eme|ieme|e)$/;` : le registre « Adresse ponctuelle » préparé par scripts/preparer_district.py.
- `const ORDINAL = /^(\d+)(?:er|re|ere|eme|ieme|e)$/;` : Aucune requête vers un service externe : tout se passe dans le navigateur.
- `const ORDINAL = /^(\d+)(?:er|re|ere|eme|ieme|e)$/;` : Formes reconnues (exemples) :
- `const ORDINAL = /^(\d+)(?:er|re|ere|eme|ieme|e)$/;` : 4801 rue Saint-Denis · 4801, St-Denis · 3-4801 Saint-Denis (app. 3)
- `const ORDINAL = /^(\d+)(?:er|re|ere|eme|ieme|e)$/;` : 4843-45 Saint-Denis (plage) · 201 Laurier E., Montréal (Québec) H2T 3E6
- `const ORDINAL = /^(\d+)(?:er|re|ere|eme|ieme|e)$/;` : 61 Rachel Ouest app. 2 · 1234 1ère Avenue · 5000 Sherbrooke St W
- `const ORDINAL = /^(\d+)(?:er|re|ere|eme|ieme|e)$/;` : Même règle que normaliser() dans scripts/preparer_district.py.
- `const GENERIQUES = {` : Mots qui ne font pas partie du nom de la rue (après normalisation).
- `export function analyser(brut) {` : Extrait le numéro civique (avec ses autres lectures possibles) et le reste.
- `.replace(/\b(?:appartement|app|apt|unité|unite|unit|bureau|suite|local` : appartement, bureau, local… : retiré avec son numéro
- `.replace(/\b(?:appartement|app|apt|unité|unite|unit|bureau|suite|local` : (le mot doit finir là : « Appleton » n'est pas « app. leton »)
- `const debut = texte.match(/^\s*(\d+)\s?[a-z]?\s?(?:[-–]\s?(\d+)[a-z]?)` : Numéro au début : « 4801 », « 4801A », « 4843-45 » (plage), « 3-4801 » (app. 3)
- `else numeros.push(+a);` : 4843-45 : plage, on garde le premier
- `const ailleurs = texte.match(/(?:^|[\s,])(\d+)(?=[\s,]|$)/);` : Numéro ailleurs (« rue Saint-Denis 4801 ») : premier nombre qui n'est pas un ordinal.
- `const sansParticule = (cle) => cle.replace(/^(?:(?:de|du|des|la|le|les` : Nom sans sa particule de tête : dans le registre, « De Lanaudière » a pour clé
- `const sansParticule = (cle) => cle.replace(/^(?:(?:de|du|des|la|le|les` : « de lanaudiere », mais on écrit souvent « 6800 Lanaudière ».
- `export function construireAlias(rues) {` : Forme sans particule → clés du registre. Construit une fois au chargement.
- `export function reperer(mots, rues, alias = null) {` : Cherche dans les mots la plus longue suite qui est un nom de rue connu.
- `export function reperer(mots, rues, alias = null) {` : À longueur égale : la première (la rue suit le numéro, la ville vient après).
- `export function reperer(mots, rues, alias = null) {` : Un nom écrit sans sa particule (« Lanaudière ») est reconnu s'il ne désigne
- `if (morceau.every(libre)) continue;` : « avenue », « est », « montreal » seuls
- `const orientation = apres.map((m) => ORIENTATIONS[m]).find(Boolean) ??` : L'orientation suit le nom : « Laurier Est », « Sherbrooke St W ».
- `if (/^\d/.test(specifique) && generique) {` : Rue numérotée : « 1re Avenue », « 10e Rue »
- `const ECART_MAX = 20;` : même règle que carte-au : numéro voisin du même côté de la rue
- `export function position(positionsRue, [i, j]) {` : Position [latitude, longitude] d'un résultat, lue dans positions/<x>.json
- `export function position(positionsRue, [i, j]) {` : (même ordre que les variantes et leurs plages). Entiers écrits par
- `export function position(positionsRue, [i, j]) {` : scripts/preparer_district.py : longitude = -74 + x / 1e5, latitude = 45 + y / 1e5.
- `export function chercherNumero(variantes, repere, numeros) {` : variantes : [[générique, lien, orientation, spécifique, [[de, a, zone], …]], …]
- `export function chercherNumero(variantes, repere, numeros) {` : Une même variante peut exister dans plusieurs secteurs (la « 1re Avenue » de
- `export function chercherNumero(variantes, repere, numeros) {` : Rosemont, de Lachine, de Verdun…) : on garde un résultat par territoire.
- `return gardees.length ? gardees : liste;` : indication ignorée si elle n'existe pas
- `const parZone = new Map();` : zone → indice de la première plage qui contient le numéro
- `const n = numeros[0];` : Numéro absent du registre : le plus proche du même côté de la rue.
- `const parZone = new Map();` : zone → voisin le plus proche
- `export function etendue(variantes) {` : Plus petit et plus grand numéro de la rue, pour aider à corriger une faute.
- `function distance(a, b, max) {` : Distance d'édition (insertion, suppression, substitution, inversion de deux
- `function distance(a, b, max) {` : lettres voisines), arrêtée dès qu'elle dépasse max.
- `export function proposer(saisie, rues, max = 8) {` : Propositions de rues pour la saisie en cours (menu de suggestions) et pour
- `export function proposer(saisie, rues, max = 8) {` : corriger une rue introuvable. Renvoie le numéro tel qu'écrit, le générique
- `export function proposer(saisie, rues, max = 8) {` : et l'orientation saisis, et les rues classées (meilleure d'abord) :
- `export function proposer(saisie, rues, max = 8) {` : 0 nom exact (avec ou sans particule) · 1 nom qui commence par la saisie ·
- `export function proposer(saisie, rues, max = 8) {` : 2 chaque mot saisi commence un mot du nom · 3 et plus : faute de frappe.
- `while (motsRue.length > 1 && motsRue.at(-1) === "saint") motsRue.pop()` : « Sherbrooke St W » : « st » (lu « saint ») après le nom veut dire « street ».
- `export function reecrire(proposition, rue) {` : Saisie réécrite avec la rue choisie : « 6800 lanaudière e » → « 6800 De Lanaudière Est ».
- `const nom = /^\d/.test(rue.nom) && generique` : Rue numérotée : « 1re Avenue », comme libelleRue()
- `export function suggerer(mots, rues, max = 6) {` : Suggestions de rues quand le nom n'est pas trouvé : celles dont un mot
- `export function suggerer(mots, rues, max = 6) {` : commence comme le mot le plus long de la saisie, moins ses 3 dernières
- `export function suggerer(mots, rues, max = 6) {` : lettres (« Sherbroke » → « sherbr » → Sherbrooke).

## `donnees/district/js/district.js`

- `import { analyser, reperer, chercherNumero, etendue, suggerer, fichier` : Outil « Trouver le district » : adresse collée → district, arrondissement, élu·es.
- `import { analyser, reperer, chercherNumero, etendue, suggerer, fichier` : Données préparées par scripts/preparer_district.py (data/district/).
- `import { analyser, reperer, chercherNumero, etendue, suggerer, fichier` : Tout le texte affiché passe par textContent.
- `import { analyser, reperer, chercherNumero, etendue, suggerer, fichier` : pas de ?v= : le hook ne le met pas à jour ; Cloudflare revalide chaque fichier (ETag)
- `let rues = null;` : Map : nom de rue normalisé → nom affiché
- `let alias = null;` : nom sans particule (« lanaudiere ») → clés du registre
- `const fichiers = new Map();` : lettre → promesse du fichier de rues
- `p.catch(() => fichiers.delete(lettre));` : réessayer à la prochaine recherche
- `let carteActive = null;` : Petite carte à droite du résultat : épingle sur le bâtiment, pour valider
- `let carteActive = null;` : d'un coup d'œil. Le résultat s'affiche d'abord ; la carte (composant commun
- `let carteActive = null;` : vendor/carte/ : API de Leaflet dessinée par MapLibre) et les positions
- `let carteActive = null;` : (positions/<x>.json) se chargent ensuite. Seul le fond de carte vient
- `let carteActive = null;` : d'OpenFreeMap (voir /confidentialite/). Sur gabfortin.com, le composant
- `let carteActive = null;` : est celui des cartes : cartes/vendor/carte/.
- `const positions = new Map();` : lettre → promesse du fichier de positions
- `const charger = (n) => new Promise((ok, echec) => {` : Feuilles de style et scripts du composant de carte : MapLibre d'abord, puis carte.js (qui crée L)
- `monterCarte(conteneur, resultats).catch(() => conteneur.remove());` : sans carte, le résultat reste complet
- `if (!conteneur.isConnected) return;` : autre recherche entre-temps
- `for (const p of points) {` : Fond OpenFreeMap (données OpenStreetMap), posé par le composant ; crédit affiché par le composant
- `const haut = (...infos) => el("div", { class: "resultat-haut" }, el("d` : Adresse et territoire à gauche, carte à droite.
- `const pourTout = arrondissement.elus.filter((e) => !e.fonction.startsW` : Conseiller·ère de la Ville élu·e pour tout l'arrondissement (Anjou, Lachine…)
- `let numeroRecherche = 0;` : Radar sur un plan de rues : faisceau, adresses qui s'allument, épingle qui
- `let numeroRecherche = 0;` : tombe. Décoratif (aria-hidden) ; le lecteur d'écran entend « Recherche… ».
- `if (!repere) {` : Rue introuvable telle quelle : on prend la meilleure proposition (faute
- `if (!repere) {` : de frappe, nom incomplet) et on le dit.
- `montrer(chargement(champ.value.trim()));` : Animation pendant le chargement. Si le fichier est déjà là, le résultat
- `montrer(chargement(champ.value.trim()));` : la remplace avant le prochain affichage : elle ne clignote pas.
- `if (recherche !== numeroRecherche) return;` : une autre recherche a été lancée
- `for (const r of resultats) r.cle = repere.cle;` : pour retrouver la position
- `const parZone = new Map();` : Regrouper par territoire : « 100 Notre-Dame Est » et « Ouest » dans le
- `const parZone = new Map();` : même district donnent une seule réponse.
- `const liste = document.getElementById("suggestions");` : Dès que la saisie contient un chiffre et une lettre : rues proposées.
- `const liste = document.getElementById("suggestions");` : Flèches pour choisir, Entrée prend la rue en surbrillance (sinon la
- `const liste = document.getElementById("suggestions");` : première) et lance la recherche, Échap ferme.
- `e.preventDefault();` : garder le focus dans le champ
- `if (collage) { collage = false; return; }` : un collage lance la recherche directement
- `const date = new Date(${meta.donneesMisesAJour}T12:00:00).toLocaleDa` : Midi : une date seule serait lue en UTC et reculerait d'un jour à Montréal.

## `donnees/elections-2025/resultats.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `donnees/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `donnees/transit-plateau/css/page.css`

- `html, body { height: auto; }` : Copie publique sans carte : le panneau devient une page à une colonne qui défile. Chargé en dernier, après carte-sombre.css.
- `.tr-page { padding-bottom: calc(var(--gap) * 2); }` : Deux encadrés : l ARTM, puis les autres estimations
- `:root { --sa-1: #257de0; --sa-2: #f47230; }` : Graphique SAAQ (couleurs validées : palette catégorielle, clair et sombre)
- `.tr-btn-methodo {` : Méthodologie détaillée : bouton discret et grande fenêtre

## `donnees/transit-plateau/css/simulateur.css`

- `:root {` : Simulateur des rues locales (simulateur.html). Chargé après style.css, avant carte-sombre.css.
- `.sim-titre { padding-right: 36px; }` : bouton du panneau (fixe en haut à droite)
- `.su-cell-liste { max-height: 320px; overflow-y: auto; margin: 0 -6px 8` : Liste des quartiers (avant → après)

## `donnees/transit-plateau/css/style.css`

- `:root {` : Gabarit : website/cartes/collisions-reseau-arteriel/index.html (même système « verre »).
- `body:not(.sim) .gf-brand-sub { display: none; }` : une ligne de moins au-dessus de la carte
- `.gf-summary {` : Résumé mobile (le panneau est fermé par défaut sur téléphone)
- `body:not(.sim) .gf-summary { display: none; }` : plan : remplacé par le titre de l Inter écran
- `.leaflet-tooltip {` : Infobulles : même verre que les popups (le fond blanc de Leaflet rendait le texte illisible en sombre)
- `@media (prefers-color-scheme: dark) {` : Mode sombre propre à cette carte (le reste vient de ../carte-sombre.css, lié après)
- `:root {` : Propre à « Sécuriser le Plateau »
- `.chapitres {` : Chapitres (onglets dans le bandeau)
- `.chapitres a {` : Onglets-liens : le simulateur est une page à part (simulateur.html), ses onglets reviennent ici
- `.segment { display: flex; gap: 4px; padding: 3px; margin: 0 18px 10px;` : Choix de couleur des rues
- `.resume-groupe p.note-inter { margin: 2px 0 6px !important; font-size:` : Étape 7 : choix du scénario d Poppins Inter une intersection à sécuriser (légende et liste)
- `.resume-etape h3 { margin-bottom: 10px; }` : Popup d abord. Plus de carte-résumé : la barre des étapes, juste au-dessus de la signature, suffit ; toucher le titre de l Poppins Inter étape dans le panneau (langage courant) ; le détail est dans une fenêtre
- `.densite { margin: 0 0 12px; }` : Morts et blessés graves par km de rue
- `.bloc-debits { margin: 6px 0 12px; }` : Achalandage : tableau des débits (fenêtre « Détails et chiffres »)
- `.detail-panel { width: min(560px, 100%); padding: 22px 8px 16px; }` : Fenêtre « Détails et chiffres »
- `.resume-groupe { margin: 0 0 8px; }` : Résumé « Artères : les interventions » : rues par statut
- `.resume-repli > summary { cursor: pointer; list-style: none; padding: ` : Groupes repliables (étape 3 : déjà sécurisées, sécurisées en partie)
- `.cell-label { background: none; border: 0; }` : Étape 7 : étiquettes des quartiers et liste du résumé
- `.filtre-si { background: none; border: 0; }` : Filtre proposé (étape 7) : pastille « sens interdit »
- `.resume-rues { margin-top: 4px; }` : Points d une rue à l Inter Inter Inter Inter étape 7)
- `.resume-rues .jauge { display: block; height: 5px; margin-top: 5px; bo` : Jauge de la part sécurisée (sécurisées en partie)
- `.arr-choix { display: flex; align-items: center; gap: 8px; margin: 14p` : Choix d un autre arrondissement
- `.projet-label { background: none; border: 0; }` : Nom d un projet, écrit sur la carte au milieu de son tracé
- `.legende-mobile { display: flex; flex-direction: column-reverse; align` : Légende de la carte, à part du panneau latéral : bouton « Légende » et encadré sur la carte. Ordinateur : en haut à droite, ouverte par défaut (repliée sous une fiche, voir app.js). Mobile : au-dessus de la barre des étapes.
- `#recit .legende, #recit .mini-legende { display: none; }` : La légende n'est plus dans le panneau latéral (elle reste dans la fenêtre « Détails et chiffres »)
- `#recit .cellule-filtres .mini-legende { display: flex; }` : symboles du scénario simulé (étape 7)

## `donnees/transit-plateau/css/transit.css`

- `:root { --tr-transit: #dc2626; --tr-local: #2563eb; }` : Page « Transit » (transit.html). Chargé après style.css et simulateur.css (panneau, blocs), avant carte-sombre.css. Couleurs : transit en rouge, déplacements du Plateau en bleu ; débits de la carte dans js/transit.js.
- `#motorisation .tr-gros b, #od .tr-gros b { color: var(--tr-local); }` : ménages du Plateau : couleur des résidents
- `.tr-legende-flottante {` : Légende : en haut à droite, repliable

## `donnees/transit-plateau/js/methodologie.js`

- `(function () {` : Fenêtre « Méthodologie détaillée ». Chaque bouton [data-methodo] dit quelles sections montrer : un ou plusieurs id séparés par des espaces (seulement ces sections), ou « tout » (introduction, sommaire et toutes les sections). Un bouton dans une autre fenêtre ferme celle-ci d'abord.

## `donnees/transit-plateau/js/saaq.js`

- `(function () {` : Encadré « De plus en plus d'autos » : data/saaq.json (scripts/preparer_saaq.py, SAAQ, Véhicules en circulation). Graphique Chart.js (vendor/) : hausse en % depuis la première année, une ligne par territoire. Rien n'est recalculé sauf ces pourcentages.
- `const etroit = () => matchMedia('(max-width: 520px)').matches;` : étiquette courte (seulement le %) sur téléphone
- `const etiquettes = {` : étiquette directe au bout de chaque ligne

## `donnees/transit-plateau/js/transit.js`

- `(function () {` : Copie publique, sans carte, de la page « Transit » de securite-plateau (transit.html) : résultats de scripts/estimer_transit.py (data/resultats.json). Rien n'est recalculé ici. La section « Interprétation » et la carte des débits sont volontairement absentes de cette copie.
- `function rendreMotorisation(M) {` : Motorisation des ménages (data/motorisation.json, recopié des fiches de l'ARTM).
- `function rendreMotorisation(M) {` : Seul calcul : le total des 4 secteurs (sommes ; part sans auto pondérée par les ménages).
- `function rendreOD(R) {` : Origines et destinations par région d'analyse de l'ARTM (resultats.json, repartition ; calcul dans le script).
- `function rendreVerif(V, R) {` : Fenêtre « Vérification du 82 % » : data/verification.json (scripts/verifier_transit.py, refait à part).
- `const overlay = document.getElementById('gfInfoOverlay');` : Fenêtre « Méthode », panneau

## `index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)
- `<section class="section" id="derniers-articles">` : DERNIERS ARTICLES : les 3 plus récents de articles/index.html, sans celui à la une (voir CONTENU.md)
- `<rect x="1"  y="10" width="42" height="48" rx="9" fill="#50a0c1"/>` : cabine conducteur (avant gauche)
- `<rect x="62"  y="15" width="40" height="15" rx="3" fill="rgba(220,240,` : wagon 1 (passagers, moitié droite)
- `<line x1="258" y1="18" x2="270" y2="3"  stroke="#555" stroke-width="1.` : pantographe (wagon 3, touche le fil de caténaire du viaduc)
- `<line x1="58" y1="18" x2="70" y2="3"  stroke="#555" stroke-width="1.5"` : pantographe (wagon 1, touche le fil de caténaire du viaduc)
- `<rect x="112" y="18" width="3" height="54" fill="#005C2E"/>` : séparateurs wagons (3 séparateurs pour 4 wagons)
- `.reel-card::after {` : Reels : le titre est déjà écrit sur la vignette Instagram ; le texte reste pour les lecteurs d'écran
- `(function () {` : Easter egg: Métro STM (touche M)
- `(function () {` : Easter egg: REM (touche R)
- `const viaductEl = document.createElement('div');` : Viaduc (plein écran, statique)
- `const trainEl = document.createElement('div');` : Train (glisse de droite à gauche sur le viaduc)
- `if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && ` : Apparition des sections : rien n'est caché par défaut (robots, aperçus de lien, impression,
- `if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && ` : captures pleine page voient tout). Une section encore sous l'écran au chargement s'anime
- `if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && ` : quand elle y entre ; pas d'animation si l'appareil demande moins de mouvement.
- `document.querySelectorAll('a[href^="#"]').forEach(anchor => {` : Smooth scroll for anchor links

## `parcours/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)
- `<section class="section">` : DECLARATIONS & RESOLUTIONS

## `plans/index.html`

- `<title>Plans — Gabriel Fortin</title>` : Les plans ont été intégrés au blogue : cette page redirige pour garder les anciens liens fonctionnels

## `plans/metro-2025/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `plans/pum-2050/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `plans/reb-2025/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `projets/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## Repris tels quels

Commentaires qui décrivent une structure de données, schémas en texte et code mis en commentaire : retirés des fichiers publiés, repris ici mot pour mot.

`applications/index.html`, avant `<section class="section">` :

```
PISTES CYCLABLES PLATEAU 
<section class="section">
  <div class="featured-app">
    <div class="featured-content">
      <h3>Pistes cyclables Plateau</h3>
      <p>Carte interactive des pistes cyclables sur le Plateau-Mont-Royal. Explorez le réseau cyclable de l'arrondissement et planifiez vos déplacements à vélo.</p>
      <div class="featured-ctas">
        <a href="https://pistes.gabfortin.com" class="btn-primary">Accéder à l'application</a>
      </div>
    </div>
    <div class="featured-visual"><img loading="lazy" src="../img/Pistes.webp" alt="Pistes cyclables Plateau"></div>
  </div>
</section>
```

`cartes/chargement-cartes.js`, avant `(function () {` :

```
Animation d'attente des cartes de gabfortin.com/cartes/ : une scène liée aux
données de chaque carte, au centre de la carte, pendant le chargement d'un
arrondissement. Base commune : vendor/chargement.js + vendor/chargement.css
(modèle ~/Developer/outils/communs/) ; scènes : chargement-scenes.css.
const attente = attenteCarte("urne", "Dépouillement des résultats…");
attente.montrer("Le Plateau-Mont-Royal");   // ou attente.erreur("…")
attente.cacher();
```

`cartes/collisions-reseau-arteriel/index.html`, avant `@media (prefers-color-scheme: dark) {` :

```
Mobile : zoom au doigt, et le résumé occupe le bas de l                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        Inter                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          Poppins   Inter                                                                     Inter', sans-serif; font-size: .78rem; font-weight: 500; color: var(--ink-500); letter-spacing: 0; margin-top: 2px; }
  .gf-pop-row {
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    padding: 7px 0; border-bottom: 1px solid rgba(11,17,32,.06); font-size: .8rem;
  }
  .gf-pop-row:last-child { border-bottom: none; }
  .gf-pop-row .k { color: var(--ink-500); flex-shrink: 0; }
  .gf-pop-row .v { font-weight: 600; color: var(--ink-900); display: flex; align-items: center; gap: 6px; text-align: right; }
  .gf-pop-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
  .gf-pop-note { margin: 8px 0 0; font-size: .72rem; line-height: 1.45; color: var(--ink-500); }

  /* Mode sombre propre à cette carte (le reste vient de ../carte-sombre.css, lié après)
```

`donnees/district/css/hybride.css`, avant `` :

```
═══════════════════════════════════════════════════════════════════════════
   Style « dashboard détaillé » (hybride) — référence pour les portails de
   données denses (voir ~/Developer/DESIGN-PAGES.md, style D).

   Entre l                      artm-data et le style verre de
   compteurvelo.com :
   - garde : fond neutre chaud, barre du haut pleine largeur, cartes presque
     opaques, chiffres en noir, rayons modérés, aucune animation ;
   - prend du verre : accent vert, trait vert sous le titre, barre verte
     sur les KPI, léger verre dépoli, boutons pilules ;
   - sobriété (21 novembre 2026) : police IBM Plex Sans au lieu d                                                                                                                                                                                                                                                  appareil uniquement (pas de bouton de thème).
   ═══════════════════════════════════════════════════════════════════════════
```

`donnees/transit-plateau/css/simulateur.css`, avant `@media (max-width: 760px) {` :

```
---------- Barre d                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 Inter                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          Inter                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                Inter                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 Inter                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  Inter', sans-serif; color: var(--ink-900); background: var(--chip-bg); }
.pop-actions button:hover { background: rgba(11, 17, 32, .12); }
.pop-actions button.large { grid-column: 1 / -1; color: #fff; background: var(--brand-dark); }
.pop-actions button.trajet { grid-column: 1 / -1; color: #fff; background: #6d28d9; }
.pop-actions button:focus-visible { outline: 2px solid var(--brand); outline-offset: 1px; }
.pop-modif { margin: 6px 0 0; padding: 7px 9px; border-radius: 9px; background: rgba(37, 99, 235, .1); font-size: .76rem; line-height: 1.45; color: var(--ink-700); }
.pop-modif b { color: var(--ink-900); }

/* ---------- Mobile ----------
```
