# Repères dans le code

Le code (pages et scripts) n'a pas de commentaires : tout ce qui est servi se
lit dans le code source, et le dépôt est public (règle du 5 décembre 2026, voir
`~/Developer/CLAUDE.md`). Les explications qui étaient en commentaires sont
ici, par fichier ; chacune est rattachée à la ligne de code qu'elle précédait
(entre accents graves). Les fichiers communs sont expliqués dans
`outils/communs/CODE.md`.

## `404.html`

- `<link rel="icon" href="/favicon.ico" sizes="any">` : Page servie par GitHub Pages pour toute URL introuvable : chemins absolus obligatoires
- `<script>window.goatcounter = { path: function (p) { return '404 ' + p ` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle) Les URL introuvables sont préfixées « 404 » pour repérer les liens brisés dans le tableau de bord

## `applications/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `articles/avant-apres/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `articles/carte-elections-2025/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `articles/declaration-traite-alimentation-vegetale/index.html`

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
- `const COL = {` : Collisions : data/<slug>.json = { noms: [...], collisions: [rangée, ...] }, écrit par script/preparer_collisions.py. Position de chaque champ dans une rangée :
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
- `const ensemble = String(feature.properties.winner_party || '').startsW` : Violet : district gagné par Ensemble Montréal ; vert : Projet Montréal. Le gagnant vient de data/gagnants-districts.json (script/genmap3.py).
- `const attente = attenteCarte('urne', 'Dépouillement des résultats…');` : Contours (data/districts.json) + gagnant de la mairie de Montréal par district (data/gagnants-districts.json), produits par script/genmap3.py. Attente : bulletins dans l'urne (chargement-cartes.js, chargement-scenes.css)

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
- `let demande = 0;` : Affiche un arrondissement : charge ses résultats et ses sections (une seule fois), puis recolore. Un numéro de demande ignore une réponse arrivée après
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
- `let focusLabel = null;` : Tous les tronçons portant le même nom dans l'arrondissement affiché, sans tenir compte des filtres (légende, « Afficher toutes les rues »), pour voir la rue au complet.
- `const classes = CLASSE_ORDER.filter(c => rows.some(r => r[1] === c));` : Types présents sur la rue, dans l'ordre de la légende
- `const bounds = group.getBounds();` : Point d'ancrage. Écran large : à la mi-hauteur de la rue, sur son bord est (étiquette à droite). Écran étroit : sous la rue, centrée sur elle (donc au centre de l'écran après le cadrage).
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
- `const LOT = { GEO: 0, LOG: 1, ADR: 2, UNITES: 3, D: 4, ID: 7 };   // D` : Données : data/manifeste.json (arrondissements) et data/arrondissements/<clé>.json, écrits par script/preparer_tiers_lieux.py. Rangée d'un lot :
- `const LOT = { GEO: 0, LOG: 1, ADR: 2, UNITES: 3, D: 4, ID: 7 };` : D + i et ID + i, i dans l'ordre de TYPES
- `const M_PAR_MIN = 80, TEMPS_DEFAUT = 10;` : Points d'un type selon la distance : 1 jusqu'à PLEIN m, puis linéaire jusqu'à 0 à ZERO m. ZERO = temps de marche choisi × 80 m/min (10 min par défaut) ; PLEIN = le quart.
- `const POIDS = { ruelle: 1, place: 1, parc: 2 };` : Poids dans la note : le parc compte double (décision de Gabriel, 20 novembre 2026)
- `const CLASSES = [` : Classes du panneau (part des logements)
- `function decoder(polys) {` : Géométrie compacte (voir code_anneaux du script) → coordonnées [lng, lat]
- `const ATTENTE = attenteCarte('tiers', 'Calcul de l’accès aux lieux…');` : Chargement d'un arrondissement Attente : les lots s'allument du rouge au vert autour d'un parc (chargement-cartes.js)
- `const b = coucheContour.getBounds();` : Lieux de l'arrondissement et des environs (1 km) ; le compteur ne garde que ceux dont le centre est dans l'arrondissement (l[3], calculé par le script)
- `function majUrl() {` : Temps de marche : seuils, libellés, couleurs, chiffres ; gardé dans l'adresse (?temps=)
- `const sidebarToggle = document.getElementById('gfSidebarToggle');` : Panneau latéral (ouvert par défaut sur ordinateur, fermé sur mobile)

## `confidentialite/index.html`

- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)

## `css/site.css`

- `@font-face {` : Système de design partagé par toutes les pages du site. Chaque page ajoute ensuite son propre <style> pour ce qui lui est spécifique. POLICE : Inter (variable, 400-700) hébergée localement, licence SIL OFL (fonts/OFL.txt)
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

- `const ORDINAL = /^(\d+)(?:er|re|ere|eme|ieme|e)$/;` : Lecture d'une adresse montréalaise collée telle quelle, et recherche dans le registre « Adresse ponctuelle » préparé par scripts/preparer_district.py. Aucune requête vers un service externe : tout se passe dans le navigateur. Formes reconnues (exemples) : 4801 rue Saint-Denis · 4801, St-Denis · 3-4801 Saint-Denis (app. 3) 4843-45 Saint-Denis (plage) · 201 Laurier E., Montréal (Québec) H2T 3E6 61 Rachel Ouest app. 2 · 1234 1ère Avenue · 5000 Sherbrooke St W Même règle que normaliser() dans scripts/preparer_district.py.
- `const GENERIQUES = {` : Mots qui ne font pas partie du nom de la rue (après normalisation).
- `export function analyser(brut) {` : Extrait le numéro civique (avec ses autres lectures possibles) et le reste.
- `.replace(/\b(?:appartement|app|apt|unité|unite|unit|bureau|suite|local` : appartement, bureau, local… : retiré avec son numéro (le mot doit finir là : « Appleton » n'est pas « app. leton »)
- `const debut = texte.match(/^\s*(\d+)\s?[a-z]?\s?(?:[-–]\s?(\d+)[a-z]?)` : Numéro au début : « 4801 », « 4801A », « 4843-45 » (plage), « 3-4801 » (app. 3)
- `else numeros.push(+a);` : 4843-45 : plage, on garde le premier
- `const ailleurs = texte.match(/(?:^|[\s,])(\d+)(?=[\s,]|$)/);` : Numéro ailleurs (« rue Saint-Denis 4801 ») : premier nombre qui n'est pas un ordinal.
- `const sansParticule = (cle) => cle.replace(/^(?:(?:de|du|des|la|le|les` : Nom sans sa particule de tête : dans le registre, « De Lanaudière » a pour clé « de lanaudiere », mais on écrit souvent « 6800 Lanaudière ».
- `export function construireAlias(rues) {` : Forme sans particule → clés du registre. Construit une fois au chargement.
- `export function reperer(mots, rues, alias = null) {` : Cherche dans les mots la plus longue suite qui est un nom de rue connu. À longueur égale : la première (la rue suit le numéro, la ville vient après). Un nom écrit sans sa particule (« Lanaudière ») est reconnu s'il ne désigne
- `if (morceau.every(libre)) continue;` : « avenue », « est », « montreal » seuls
- `const orientation = apres.map((m) => ORIENTATIONS[m]).find(Boolean) ??` : L'orientation suit le nom : « Laurier Est », « Sherbrooke St W ».
- `if (/^\d/.test(specifique) && generique) {` : Rue numérotée : « 1re Avenue », « 10e Rue »
- `const ECART_MAX = 20;` : même règle que carte-au : numéro voisin du même côté de la rue
- `export function position(positionsRue, [i, j]) {` : Position [latitude, longitude] d'un résultat, lue dans positions/<x>.json (même ordre que les variantes et leurs plages). Entiers écrits par scripts/preparer_district.py : longitude = -74 + x / 1e5, latitude = 45 + y / 1e5.
- `export function chercherNumero(variantes, repere, numeros) {` : variantes : [[générique, lien, orientation, spécifique, [[de, a, zone], …]], …] Une même variante peut exister dans plusieurs secteurs (la « 1re Avenue » de Rosemont, de Lachine, de Verdun…) : on garde un résultat par territoire.
- `return gardees.length ? gardees : liste;` : indication ignorée si elle n'existe pas
- `const parZone = new Map();` : zone → indice de la première plage qui contient le numéro
- `const n = numeros[0];` : Numéro absent du registre : le plus proche du même côté de la rue.
- `const parZone = new Map();` : zone → voisin le plus proche
- `export function etendue(variantes) {` : Plus petit et plus grand numéro de la rue, pour aider à corriger une faute.
- `function distance(a, b, max) {` : Distance d'édition (insertion, suppression, substitution, inversion de deux lettres voisines), arrêtée dès qu'elle dépasse max.
- `export function proposer(saisie, rues, max = 8) {` : Propositions de rues pour la saisie en cours (menu de suggestions) et pour corriger une rue introuvable. Renvoie le numéro tel qu'écrit, le générique et l'orientation saisis, et les rues classées (meilleure d'abord) : 0 nom exact (avec ou sans particule) · 1 nom qui commence par la saisie · 2 chaque mot saisi commence un mot du nom · 3 et plus : faute de frappe.
- `while (motsRue.length > 1 && motsRue.at(-1) === "saint") motsRue.pop()` : « Sherbrooke St W » : « st » (lu « saint ») après le nom veut dire « street ».
- `export function reecrire(proposition, rue) {` : Saisie réécrite avec la rue choisie : « 6800 lanaudière e » → « 6800 De Lanaudière Est ».
- `const nom = /^\d/.test(rue.nom) && generique` : Rue numérotée : « 1re Avenue », comme libelleRue()
- `export function suggerer(mots, rues, max = 6) {` : Suggestions de rues quand le nom n'est pas trouvé : celles dont un mot commence comme le mot le plus long de la saisie, moins ses 3 dernières lettres (« Sherbroke » → « sherbr » → Sherbrooke).

## `donnees/district/js/district.js`

- `import { analyser, reperer, chercherNumero, etendue, suggerer, fichier` : Outil « Trouver le district » : adresse collée → district, arrondissement, élu·es. Données préparées par scripts/preparer_district.py (data/district/). Tout le texte affiché passe par textContent. pas de ?v= : le hook ne le met pas à jour ; Cloudflare revalide chaque fichier (ETag)
- `let rues = null;` : Map : nom de rue normalisé → nom affiché
- `let alias = null;` : nom sans particule (« lanaudiere ») → clés du registre
- `const fichiers = new Map();` : lettre → promesse du fichier de rues
- `p.catch(() => fichiers.delete(lettre));` : réessayer à la prochaine recherche
- `let carteActive = null;` : Petite carte à droite du résultat : épingle sur le bâtiment, pour valider d'un coup d'œil. Le résultat s'affiche d'abord ; la carte (composant commun vendor/carte/ : API de Leaflet dessinée par MapLibre) et les positions (positions/<x>.json) se chargent ensuite. Seul le fond de carte vient d'OpenFreeMap (voir /confidentialite/). Sur gabfortin.com, le composant est celui des cartes : cartes/vendor/carte/.
- `const positions = new Map();` : lettre → promesse du fichier de positions
- `const charger = (n) => new Promise((ok, echec) => {` : Feuilles de style et scripts du composant de carte : MapLibre d'abord, puis carte.js (qui crée L)
- `monterCarte(conteneur, resultats).catch(() => conteneur.remove());` : sans carte, le résultat reste complet
- `if (!conteneur.isConnected) return;` : autre recherche entre-temps
- `for (const p of points) {` : Fond OpenFreeMap (données OpenStreetMap), posé par le composant ; crédit affiché par le composant
- `const haut = (...infos) => el("div", { class: "resultat-haut" }, el("d` : Adresse et territoire à gauche, carte à droite.
- `const pourTout = arrondissement.elus.filter((e) => !e.fonction.startsW` : Conseiller·ère de la Ville élu·e pour tout l'arrondissement (Anjou, Lachine…)
- `let numeroRecherche = 0;` : Radar sur un plan de rues : faisceau, adresses qui s'allument, épingle qui tombe. Décoratif (aria-hidden) ; le lecteur d'écran entend « Recherche… ».
- `if (!repere) {` : Rue introuvable telle quelle : on prend la meilleure proposition (faute de frappe, nom incomplet) et on le dit.
- `montrer(chargement(champ.value.trim()));` : Animation pendant le chargement. Si le fichier est déjà là, le résultat la remplace avant le prochain affichage : elle ne clignote pas.
- `if (recherche !== numeroRecherche) return;` : une autre recherche a été lancée
- `for (const r of resultats) r.cle = repere.cle;` : pour retrouver la position
- `const parZone = new Map();` : Regrouper par territoire : « 100 Notre-Dame Est » et « Ouest » dans le même district donnent une seule réponse.
- `const liste = document.getElementById("suggestions");` : Dès que la saisie contient un chiffre et une lettre : rues proposées. Flèches pour choisir, Entrée prend la rue en surbrillance (sinon la première) et lance la recherche, Échap ferme.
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
- `function rendreMotorisation(M) {` : Motorisation des ménages (data/motorisation.json, recopié des fiches de l'ARTM). Seul calcul : le total des 4 secteurs (sommes ; part sans auto pondérée par les ménages).
- `function rendreOD(R) {` : Origines et destinations par région d'analyse de l'ARTM (resultats.json, repartition ; calcul dans le script).
- `function rendreVerif(V, R) {` : Fenêtre « Vérification du 82 % » : data/verification.json (scripts/verifier_transit.py, refait à part).
- `const overlay = document.getElementById('gfInfoOverlay');` : Fenêtre « Méthode », panneau

## `index.html`

- `<a href="https://mestaxes.com/" class="featured-main">` : mestaxes.com en vedette à la place de l'avenue du Parc (7 décembre 2026) ; image : l'image de partage du site (og-image-2027-v2.png), entière (`contain`) sur son jaune : en `cover`, son texte était coupé à gauche.
- `<script data-goatcounter="https://gabfortin.goatcounter.com/count" asy` : Statistiques de visite : GoatCounter (open source, sans cookies, aucune donnée personnelle)
- `<section class="section" id="derniers-articles">` : DERNIERS ARTICLES : les 3 plus récents de articles/index.html, sans celui à la une (voir CONTENU.md)
- `<rect x="1"  y="10" width="42" height="48" rx="9" fill="#50a0c1"/>` : cabine conducteur (avant gauche)
- `<rect x="62"  y="15" width="40" height="15" rx="3" fill="rgba(220,240,` : wagon 1 (passagers, moitié droite)
- `<line x1="258" y1="18" x2="270" y2="3"  stroke="#555" stroke-width="1.` : pantographe (wagon 3, touche le fil de caténaire du viaduc)
- `<line x1="58" y1="18" x2="70" y2="3"  stroke="#555" stroke-width="1.5"` : pantographe (wagon 1, touche le fil de caténaire du viaduc)
- `<rect x="112" y="18" width="3" height="54" fill="#005C2E"/>` : séparateurs wagons (3 séparateurs pour 4 wagons)
- `.reel-card::after {` : Reels : le titre est déjà écrit sur la vignette Instagram ; le texte reste pour les lecteurs d'écran
- `(function () {` : Easter egg: Métro STM (touche M) Easter egg: REM (touche R)
- `const viaductEl = document.createElement('div');` : Viaduc (plein écran, statique)
- `const trainEl = document.createElement('div');` : Train (glisse de droite à gauche sur le viaduc)
- `if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && ` : Apparition des sections : rien n'est caché par défaut (robots, aperçus de lien, impression, captures pleine page voient tout). Une section encore sous l'écran au chargement s'anime quand elle y entre ; pas d'animation si l'appareil demande moins de mouvement.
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

# Scripts, tests et automatisation

Ancien texte d'en-tête de chaque fichier, puis les repères rattachés à une fonction
ou à une ligne de code.

## `.gitignore`

- `cartes/*/script/sources/` : Sources brutes des cartes (volumineuses, retéléchargées par les scripts)

## `cartes/collisions-reseau-arteriel/script/preparer_collisions.py`

- `RAYON_NOM = 30` : m : tronçon du même nom préféré dans ce rayon
- `RAYON_MAX = 60` : m : au-delà, collision non rattachée
- `RAYON_ARRONDISSEMENT = 500` : m : pour placer une collision non rattachée
- `GRAVITES = [` : Libellés de GRAVITE, du plus grave au moins grave (valeurs exactes de la source)
- `NON_RATTACHEE = -3` : aucun tronçon à RAYON_MAX m ou moins
- `LAT0 = 45.55` : Projection locale en mètres (équirectangulaire autour de Montréal : erreur négligeable à 60 m)
- `GENERIQUES = {` : Normalisation des noms de rue ---------- RUE_ACCDN : « ST DENIS », « BD LACORDAIRE », « N-D E », « DES GDES PRAIRIES » tronçons  : « Saint-Denis », « Lacordaire », « Notre-Dame », « Grandes-Prairies »
- `cles_nom()` : Deux clés comparables (avec et sans articles), lettres collées.
- `troncons = []` : [coords, classe, artere, nom, [slugs]]
- `voisins()` : [(index du tronçon, distance en m)] à `rayon` m ou moins, du plus proche au plus loin.
- `lire_collisions()` : Une collision par ligne dans le GeoJSON de la Ville : lecture en continu.
- `km_tous = collections.Counter()` : Kilomètres de rues par classe (tronçons dédoublonnés pour « Tous »)

## `cartes/elections-2025/script/genmap3.py`

```text
genmap3.py

Prépare les données des cartes des élections municipales de Montréal 2025
(ParSectionDeVote.html et ParDistrict.html) à partir des résultats officiels.

Les pages HTML ne contiennent aucune donnée : elles chargent, avec fetch(),
seulement les fichiers de ../data/ dont elles ont besoin (architecture des
« cartes lourdes », voir ~/Developer/MAP-DESIGN-SYSTEM.md) :

  data/manifeste.json          liste des groupes (arrondissements) et de leurs fichiers
  data/postes.json             libellé de chaque poste (clé « <arrondissement>.<poste> »)
  data/districts.json          contours des 58 districts électoraux
  data/metro.json              tracé du métro (calque optionnel)
  data/gagnants-districts.json gagnant de la mairie de Montréal par district (ParDistrict)
  data/resultats/<groupe>.json résultats de chaque section pour les postes du groupe
  data/sections/<groupe>.json  polygones des sections de vote de l'arrondissement
  img/gabriel.jpg, img/nicolas.jpg  photos du bandeau de crédits (84 px)

Groupe « 0 » : mairie de Montréal (toutes les sections). Les autres groupes
sont les arrondissements (code avant le point dans la clé du poste).

Les valeurs sont celles du CSV, sans modification. Seule transformation : les
coordonnées des polygones sont arrondies à 6 décimales (environ 11 cm), comme
dans cartes/reseau-arteriel, et le JSON est écrit sans espaces.

Dépendances : pandas, Pillow (photos du bandeau)
Usage : cd script && python3 genmap3.py
```

- `CSV_PATH = Path("../resultats-detailles-2025.csv")` : Configuration des chemins
- `normalize_str()` : Normalise une chaîne en : - convertissant en str - retirant les caractères de contrôle parasites - normalisant les accents (NFC)
- `s = s.replace("\ufeff", "").replace("\xa0", " ")` : retirer BOM et espaces insécables fréquents
- `s = unicodedata.normalize("NFC", s)` : normalisation unicode (accents, etc.)
- `def build_results_index(csv_path: Path) -> Dict[str, Dict[str, Dict[st` : Construction des données à partir du CSV de résultats
- `build_results_index()` : Construit RESULTS_INDEX[poste_code][code_section] = infos pour les popups et la couleur. - poste_code : PosteNorm (ex. "0.00", "1.00", "1.10", etc.) - code_section : "DDD-SSS" pour matcher CODE_SECTION du GeoJSON des sections (ex. "011-037")
- `df["PosteNorm"] = df["Poste"].astype(str).str.replace(",", ".", regex=` : Normaliser Poste (0,00 -> 0.00)
- `df["ElectoralDistrictID"] = pd.to_numeric(df["ElectoralDistrictID"], e` : Codes de district/section au format 'DDD-SSS' pour matcher CODE_SECTION du GeoJSON
- `df["Votes"] = pd.to_numeric(df["Votes"], errors="coerce").fillna(0)` : S'assurer que Votes et totaux sont numériques
- `group_cols = ["PosteNorm", "SectionCode"]` : Grouper par poste et section
- `total_for_pct: Optional[float] = None` : Base de pourcentage : privilégier les votes valides, sinon total
- `district_id = int(grp["ElectoralDistrictID"].iloc[0])` : Pour affichage dans le popup
- `def load_poste_labels(postes_csv: Path, poste_codes: Dict[str, Any]) -` : Chargement des noms de postes
- `load_poste_labels()` : Charge postes.csv et retourne un mapping: poste_code_norm (ex. "0.00", "1.10") -> label pour le dropdown. Format d'une entrée dans le dropdown : "<type> <poste>" Hypothèse sur postes.csv : - colonne "no" : numéro de poste (float ex. 0.0, 1.0, 1.1, etc.) - colonne "type" : type de poste ("Maire d'arrondissement", "Conseiller de ville", etc.) - colonne "poste" : libellé du poste (ex. "Jeanne-Mance") On corrige les accents et bizarreries via normalize_str().
- `code = f"{f:.2f}"` : 1.1 → "1.10", 1.0 → "1.00", etc.
- `final_labels: Dict[str, str] = {}` : S'assurer qu'on a un label pour tous les codes de RESULTS_INDEX
- `final_labels[code] = code` : fallback: le code lui-même
- `def build_district_winners(csv_path: Path) -> Dict[str, Dict[str, Any]` : Gagnant de la mairie de Montréal par district (ParDistrict.html)
- `build_district_winners()` : Additionne les votes du poste 0,00 (mairie de Montréal) par district et retient le candidat qui en a le plus. S'arrête en cas d'égalité.
- `def arrondir(valeur: Any) -> Any:` : Écriture des fichiers de données
- `arrondir()` : Arrondit les coordonnées (nombres réels) à 6 décimales, récursivement.
- `alleger()` : Copie d'une FeatureCollection, propriétés intactes, coordonnées arrondies.
- `repartir_sections()` : Range chaque section de vote dans l'arrondissement (groupe) dont les postes en donnent les résultats. Une section sans résultat d'arrondissement suit les autres sections de son district.
- `shutil.rmtree(DOSSIER_DONNEES)` : repartir de zéro : pas de fichier orphelin

## `cartes/reseau-arteriel/script/extract_data.py`

```text
Extrait le GeoJSON embarqué dans reseau-arteriel.html (sortie Folium) et
produit un fichier JSON compact par arrondissement, pour un chargement
paresseux (fetch) depuis la carte reconstruite.

Chaque segment de rue est encodé comme un tableau compact plutot qu'un objet
GeoJSON complet, pour minimiser la taille des fichiers :

    [ [[lng, lat], ...], classe, artere, "Nom de la voie" ]

Un segment est inclus dans le fichier d'un arrondissement si celui-ci
correspond a ARRONDISSEMENT_O_D ou ARRONDISSEMENT_O_G (les rues limitrophes
apparaissent donc des deux cotes).

Usage:
    python3 extract_data.py
```

## `cartes/tiers-lieux/script/preparer_tiers_lieux.py`

```text
Accès aux tiers lieux : distance à pied de chaque lot résidentiel de la Ville de Montréal
à la ruelle verte, à la place publique et au parc les plus proches. Écrit ../data/.

Sources (données ouvertes de la Ville de Montréal, CC BY 4.0), dans script/sources/ (non
versionné ; `--telecharger` les récupère) :
  - Unités d'évaluation foncière (extrait géographique) : les lots et leur nombre de logements ;
  - Ruelles vertes ;
  - Grands parcs, parcs d'arrondissements et espaces publics : parcs et places publiques ;
  - Géobase - réseau routier : le réseau de rues où l'on marche ;
  - Limites administratives de l'agglomération : les 19 arrondissements.

Règles (décisions de Gabriel, 20 novembre 2026 ; détails dans ../NOTES.md) :
  - Lots : unités de la Ville de Montréal (MUNICIPALITE « 50 ») qui ont au moins un logement.
    Les unités d'un même lot (copropriétés) ont la même géométrie : elles forment un seul lot,
    dont les logements s'additionnent. Arrondissement : NO_ARROND_ILE_CUM (= CODEMAMH des limites).
  - Parcs : TYPO1 « Grand parc », et TYPO1 « Parc d'arrondissement » avec TYPO2 « Parc de
    quartier », « Parc de voisinage », « Parc linéaire » ou « Square ». Places publiques : TYPO2
    « Place publique ». Ruelles vertes : toutes.
  - Marche : tronçons de la Géobase de CLASSE 0 à 7 (sans les autoroutes, 8, ni les rues
    projetées, 9), dans les deux sens. Un lieu est atteint par tout tronçon qui passe à moins de
    ACCES m de son contour (ou le traverse) ; la distance compte le bout de tronçon et l'écart.
  - Distance d'un lot : du centre du lot au tronçon le plus proche, puis par les rues jusqu'au lieu.
    Un lot qui touche le lieu (moins de CONTACT m, ex. cour sur une ruelle verte) prend la distance
    à vol d'oiseau de son centre au lieu, si elle est plus courte.
  - Au-delà de MAX m, la distance n'est pas écrite (null).
La note de couleur (points par type, de 100 à 400 m) est calculée dans la page, à partir de ces
distances, pour que les cases à cocher fonctionnent sans recharger.

Transformations : coordonnées arrondies à 6 décimales et écrites en entiers relatifs
(millionièmes de degré, voir code_anneaux), JSON sans espaces, distances en mètres entiers. Le script vide data/ avant d'écrire et s'arrête s'il ne peut pas rattacher un lot.

    python3 script/preparer_tiers_lieux.py [--telecharger]
```

- `ACCES = 30.0` : m : un tronçon à moins de 30 m du contour d'un lieu y donne accès
- `CONTACT = 10.0` : m : lot qui touche le lieu
- `MAX = 2000` : m : au-delà, distance non écrite
- `SNAP = 300.0` : m : distance maximale du centre d'un lot au réseau
- `CELLULE = 100.0` : m : maille des index spatiaux
- `dates_sources()` : Date de mise à jour de chaque jeu (API du portail) ; vide si hors ligne.
- `LON0, LAT0 = -73.6, 45.55` : Géométrie (mètres, projection locale équirectangulaire autour de Montréal)
- `dist_point_seg()` : Distance du point au segment, et position t (0..1) du point le plus proche sur le segment.
- `dedans()` : Point dans un polygone (pair-impair sur tous les anneaux : trous compris).
- `polygones()` : Liste de polygones, chacun liste d'anneaux en coordonnées géographiques.
- `centre()` : Centroïde d'un anneau (aire), en mètres.
- `distance_point()` : Distance du point au lieu (0 dedans) ; None si plus loin que rayon.
- `plus_proche()` : (écart, position le long du tronçon) du point le plus proche.
- `acces()` : Tronçons qui donnent accès au lieu : [(tronçon, position, écart)].
- `_, tt = dist_point_seg((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, p[0], p[1` : position du croisement : point de (p,q) le plus proche du milieu de (a,c), approché
- `dijkstra()` : departs : {nœud: (distance, id du lieu)} ; rend (dist, lieu) par nœud, jusqu'à MAX + SNAP.
- `meilleur = None` : centre : celui du plus grand anneau extérieur
- `code_anneaux()` : Géométrie compacte : par polygone, par anneau, entiers en millionièmes de degré [x0, y0, dx1, dy1, …] (mêmes 6 décimales, seulement écrites autrement ; la page refait les coordonnées). Les points répétés de suite sont retirés.
- `D, L, seeds_troncon, lieux_idx = {}, {}, {}, {}` : Accès aux lieux, puis distances par les rues
- `if os.path.isdir(DATA):` : data/ vidé avant d'écrire
- `pts = [proj(*pt[:2]) for poly in a["geo"] for ring in poly for pt in r` : lieux à montrer : ceux qui touchent l'arrondissement élargi de 1 km
- `(cx, cy), _ = max((centre(poly[0]) for poly in lieu.geo), key=lambda c` : 1 si le centre du lieu est dans l'arrondissement (compteur du panneau), 0 s'il est aux environs
- `"lots": [[code_anneaux(l["polys"]), l["log"], l["adr"], l["n"]] + [l["` : lieu : [id, nom, polygones, dans l'arrondissement (1/0)] lot : [polygones, logements, adresse, unités, d_ruelle, d_place, d_parc, id_ruelle, id_place, id_parc]

## `cartes/tiers-lieux/script/verifier_tiers_lieux.py`

```text
Vérifie data/ contre les sources (à lancer après preparer_tiers_lieux.py) :

  1. Recombine les fichiers des arrondissements : nombre de lots, de logements et d'unités par
     arrondissement = sources (unités de la Ville avec au moins un logement), géométries = sources
     arrondies à 6 décimales, aucun lot en double.
  2. Distances : une distance à pied ne peut pas être plus courte que la distance en ligne droite
     du centre du lot au lieu nommé, moins la marge d'accès (30 m). Compte les écarts.
  3. Lieux nommés : chaque identifiant de lieu d'un lot existe dans le fichier de l'arrondissement.

Code de sortie 1 s'il y a un écart.
```

- `cle_source()` : Même clé que decoder() : entiers en millionièmes, points répétés de suite retirés.
- `src = defaultdict(lambda: {"log": 0, "unites": 0, "cles": {}})` : Sources : lots et logements par arrondissement
- `cle = json.dumps(decoder(l[0]))` : tuples écrits en listes : même forme que cle_source()

## `donnees/transit-plateau/scripts/compter_saaq.py`

```text
Lit un CSV SAAQ « Véhicules en circulation » sur l'entrée standard ; compte par (CLAS, REG_ADM),
et par CLAS pour la ville de Montréal (CG_FIXE 66023). Écrit un JSON.
```

## `donnees/transit-plateau/scripts/preparer_saaq.py`

```text
Écrit data/saaq.json : autos de promenade (CLAS = PAU, « automobile ou camion léger » des particuliers)
autorisées à circuler au 31 décembre, au Québec et dans la région administrative de Montréal (06, l'île).

Étape 1 (longue, ~10 Go lus en continu, rien n'est gardé sur le disque) :
  for an in 2011 ... 2022; do
    curl -s https://dq-prd-bucket1.s3.ca-central-1.amazonaws.com/saaq/Vehicule_En_Circulation_$an.csv       | python3 scripts/compter_saaq.py $an scripts/saaq/c$an.json
  done
Étape 2 : python3 scripts/preparer_saaq.py

Source : SAAQ, « Véhicules en circulation », Données Québec (CC-BY 4.0).
Les autres régions ne sont pas publiées ici : la Montérégie perd ~97 000 autos en 2021 (limites des régions modifiées).
```

- `DERNIERE_ANNEE = 2021` : choix éditorial : 2022 exclue de la page (fichier compté, mais pas publié)
- `assert list(d['AN']) == [d['an']], f` : une seule année par fichier

## `scripts/favicon.py`

```text
Génère les icônes d'onglet du site (photo en cercle) à partir de img/Gabriel Fortin.png.

Usage, depuis la racine du site (nécessite Pillow) :
    python3 scripts/favicon.py

Produit : favicon.ico (16/32/48), favicon-48.png, favicon-192.png (cercle sur fond
transparent) et apple-touch-icon.png (180 px, carré plein : iOS arrondit les coins
lui-même et remplace la transparence par du noir).
favicon-96.png (logo de la barre de navigation, flux RSS) n'est pas touché.
```

- `CENTRE_X, CENTRE_Y, COTE = 375, 375, 540` : Carré centré sur le visage, en pixels de l'image source (742 × 860).
- `cercle()` : Photo en cercle, bord adouci (masque dessiné 4× plus grand puis réduit).


## `noel/`

« Joyeuses fêtes, le Plateau ! », carte animée du Plateau illuminé et carte de vœux (sortie prévue le 24 décembre 2026). Venue du projet séparé `noel-plateau`, abandonné le 9 décembre 2026. Accessible à `/noel/`, mais **cachée** : aucun lien depuis les pages ou les sections, absente de `sitemap.xml` et `llms.txt`, et `noindex`. Reprend les polices (`../fonts/`), la confidentialité et la page de don du site ; `js/apropos.js` et `css/apropos.css` sont des fichiers communs (`.communs.json`).

### Données

`python3 noel/script/preparer.py` écrit `noel/data/plateau.json`.

| Donnée | Source |
|---|---|
| Rues (géobase), parcs, limite de l'arrondissement | Ville de Montréal, `cartes/tiers-lieux/script/sources/` |
| Pistes cyclables | `../pistes-plateau/pistes.json` |
| Bâtiments, étang, sentiers | © contributeurs d'OpenStreetMap (ODbL), `noel/script/sources/` (non commité) |

Sources OSM téléchargées par l'API Overpass le 8 décembre 2026, zone 45.508,-73.604 à 45.545,-73.552 : `osm.json` (bâtiments, requête dans `osm.ql`) ; `relations.json` (bâtiments complexes, étang (relation 14474534) et patinoire (relation 14482536) du parc La Fontaine, fontaine du square Saint-Louis (way 38781659), sentiers du parc ; requête terminée par `out geom;`, car avec `out tags geom;` les relations arrivent sans leur forme).

Bâtiments manquants aux deux bouts de l'arrondissement (hors de la zone Overpass) : téléchargés le 9 décembre 2026 par l'API d'OpenStreetMap, puis convertis par `complement_osm.py` en `sources/complement.json`, lu par `preparer.py` :

```bash
cd noel/script/sources
curl -o osm_ouest.xml "https://api.openstreetmap.org/api/0.6/map?bbox=-73.6130,45.5215,-73.6035,45.5290"
curl -o osm_sud.xml "https://api.openstreetmap.org/api/0.6/map?bbox=-73.5790,45.5043,-73.5710,45.5085"
cd .. && python3 complement_osm.py && python3 preparer.py
```

Ajouts du 9 décembre 2026 (demandes de Gabriel) :

- `places` dans `plateau.json` : métro Mont-Royal et kiosque (coordonnées données par Gabriel), édicules du métro Laurier (bâtiments OSM 354765322 et 352575278, panneau devant), place de l'École-des-Pointerolles (géobase, tronçon 1240072 de Coloniale, Demers à Elmire), place de l'Ange-Cornu (tronçon 4018233 de De Lanaudière, entre Gilford et Saint-Joseph), cadeau de la future piscine Baldwin (au nord du chalet, seul bâtiment de la partie nord du parc), cadeau de Fullum (milieu du tronçon Mont-Royal à Laurier : piste prévue en 2027), cadeau de Laurier Est (milieu du tronçon Saint-Hubert à De Brébeuf : réaménagement en 2027).
- Pistes tirées de la géobase (`troncon_voie` : rue coupée entre deux rues transversales) : Laurier ouest de Saint-Laurent (deux bandes), des Pins de Parc à Saint-Denis, University de Milton à Sherbrooke (côté ouest, bidirectionnelle), Bernard de Saint-Urbain à Saint-Laurent (deux bandes), Saint-Laurent au nord de Bernard (côté est, bidirectionnelle). Papineau entre les deux bouts de Laurier Est : « Papineau Laurier » de `pistes.json`.
- Cyclistes sans piste dessinée : Milton (de University à Clark), Hutchison (tronçons 1250123 et 1250124, de Milton au Parc), des Pins de Hutchison au Parc, Clark (vers le nord seulement, toute la rue).
- Soleil multicolore au centre de la place des Fleurs-de-Macadam (`places.macadam`, coordonnées données par Gabriel ; `soleil` dans `scene.js` : disque sur un poteau, 18 rayons de couleur qui tournent et pulsent, lueur au sol).
- Cyclistes sur Marie-Anne, de Saint-Denis à Fullum, dans les deux sens, sans piste.
- Cyclistes sans piste aussi sur Gilford (de Mentana, partie est du décalage, à Fullum : tronçons 1230208 à 1230218 et 1210150 à 1210157, deux sens), Mentana (vers le sud, Laurier à Rachel), Saint-André (vers le nord, Rachel à Laurier) et Villeneuve (limite ouest à Saint-Denis, deux sens).
- Lumières limitées (filtre de `decor` dans `preparer.py`) : Mont-Royal de De Lorimier à Saint-Laurent, Saint-Denis de Gilford à Roy, Saint-Laurent de Sherbrooke à Laurier.
- Déneigeuses : une par 1 100 m de parcours (650 m avant).
- Logo du métro : `img/metro.webp`, même fichier que `recap-velo`.
- Clic sur un cadeau (`Scene.ouvrir`, appelé par `app.js` sur un toucher sans glissement) : le couvercle saute, feux d'artifice, bulle de texte ; le texte va aussi dans `#legende` (lu par les lecteurs d'écran). Le cadeau reste ouvert jusqu'au clic sur le x de la bulle (`Scene.fermer`, coordonnées d'écran gardées dans `boutons` au dernier dessin). En pause, le cadeau s'affiche déjà ouvert.
- Cyclistes sans piste : même densité que sur les pistes (un par 50 m et par sens) ; Clark, une seule file vers le nord.
- Autobus sans numéro sur Saint-Joseph, 45 sur Papineau. Voitures (une par 260 m et par sens, 16 m entre deux voitures) sur Parc, Saint-Joseph, Papineau, De Lorimier, Sherbrooke, Saint-Denis, Frontenac, D'Iberville et Berri : tracés propres aux voitures (`autos` dans `plateau.json`, `droite()` dans `preparer.py` : aller seulement, points à virage brusque retirés, car les tronçons parallèles faisaient zigzaguer). Toutes à double sens, sans vérifier les sens uniques ; elles n'attendent pas derrière les autobus.
- Places-écoles raccourcies à chaque bout pour ne pas déborder sur les rues transversales : 5 m (Pointerolles), 11 m (Ange-Cornu). Un seul fort de neige aux Pointerolles.
- Voitures de Saint-Denis sur le tracé du REV (entre ses deux pistes) ; voitures de Berri au nord de Cherrier seulement (piste au sud).
- Textes des boutons (`LIEUX` dans `app.js`) : Mont-Royal « Les lumières multicolores de la SDC Mont-Royal. », Saint-Denis « Les lumières dans les arbres de la SDC Saint-Denis. ».
- `js/scene.js` : `places` (sol vert ou bleu, fort de neige, champignons, bonhomme de neige, enfants et balles de neige), `metros` (logo `img/metro.webp`), `godin` (gens autour du kiosque), `cadeaux`.

### `data/plateau.json`

Mètres, origine au centre du Plateau, pivoté pour que Saint-Denis soit vertical (nord de Montréal en haut, y vers le bas). `batiments` : hauteur (0 = inconnue), puis x, y… ; `rues` : classe de la géobase, puis x, y… ; `odonymes` : noms des rues tels quels (champ `ODONYME` de la géobase, espaces de fin retirés) ; `odo` : pour chaque élément de `rues`, l'indice de son nom dans `odonymes` ; `decor` : arbres et guirlandes, sans les intersections ; `parcours` : rues des déneigeuses.

### `js/scene.js`

- Vue oblique : `T` écrase l'axe y, `Z` donne la hauteur. Seuls les murs tournés vers le bas sont dessinés.
- `fond()` : tout ce qui ne bouge pas ; sous 0,42 px/m, bâtiments à plat. `vivant()` : personnages triés par y, puis lumières en mode `lighter`. `noms()` : étiquettes.
- Hauteur inconnue (la plupart des bâtiments) : de 7,5 à 11 m, tirée au hasard mais toujours la même.
- Personnages et véhicules agrandis (environ 2 fois et 1,6 fois) pour rester lisibles.
- `marches` : marché du parc Lahaie et « Noël dans le parc » sur l'avenue Calixa-Lavallée (demande de Gabriel du 8 décembre 2026), tronçon nord, entre Rachel et le centre du parc. Kiosques de chaque côté, sapin au bout (`sapin` : position y).

- `bus` : autobus 97, 55, 80 et 24, arrêt de 3,5 s tous les 260 m (pas les vrais arrêts). `files` : autobus et déneigeuses d'une même rue et d'un même sens, qui gardent 40 m entre eux.
- `pistesSki` : boucles de ski de fond écrites à la main ; les arbres les évitent.
- Berri : vélos vers le sud seulement, de Cherrier à Sherbrooke (demande de Gabriel du 8 décembre 2026).

- `sapins` et `decors` : avenue Duluth (demande de Gabriel du 8 décembre 2026).

- Lueur autour du contour : traits transparents, pas `shadowBlur` (laissait des restes des vues précédentes hors de l'arrondissement).

### `js/app.js`

- Le fond est gardé dans un canvas 1,36 fois plus grand que l'écran, déplacé pendant le geste, redessiné après.
- `qualite` baisse si les images sont trop lentes. Mouvement réduit : en pause dès le départ, sans traîneau ni vol de caméra.
- `LIEUX` : centre et largeur visible (m) de chaque bouton.
- L'adresse du site s'écrit sur la carte de vœux seulement en ligne (pas sur localhost).
- Clic ou toucher sur la carte, hors cadeau (attente de 320 ms pour laisser passer un double-clic), ou Entrée : vue de rue (`descendre`). Échap ou « Retour à la carte » : retour centré sur l'endroit atteint (`remonter`).

### `js/rue.js` (vue de rue, 10 décembre 2026, demande de Gabriel)

- Module chargé seulement au premier passage en vue de rue, avec Three.js r169 (`js/three.module.min.js`, téléchargé de unpkg et hébergé avec le site ; avis de licence MIT gardé).
- Lit l'état de `scene.js` (`Scene.etat()`, `Scene.sur`, `Scene.ligne`) : mêmes bâtiments, hauteurs, rues, lumières et personnages que la carte ; `Scene.avancer` fait bouger le monde (sauf en pause).
- Décor fixe découpé en tuiles de 200 m ; par tuile, une géométrie fusionnée par matériau (sol et objets, murs à fenêtres, parties lumineuses, flaques de lumière, ampoules en points). Tuiles à plus de 840 m masquées, brouillard à 640 m.
- Marquage au sol (demande de Gabriel, 10 décembre 2026) : calque `marques` par tuile, matériau avec `polygonOffset` pour ne pas scintiller sur la chaussée. Les segments de `D.rues` vont d'une intersection à l'autre (extrémités partagées) : à chaque extrémité partagée, passage piéton (bandes de 0,5 m sur 3 m) puis ligne d'arrêt sur la moitié droite, en reculant de la demi-largeur de la rue la plus large qui croise. Artères (classes 5 et plus) : double ligne jaune au centre et pointillés blancs (3 m sur 12) à un quart de la largeur. Rues locales (classe 0) : passages et lignes d'arrêt seulement. Ruelles (classes 1 et 4) : rien. Le sens unique n'est pas dans les données : toutes les artères ont la ligne jaune, sauf les cas suivants.
- Cas particuliers du marquage (demandes de Gabriel, 10 décembre 2026). Les segments d'une rue sont reconnus par `long()` : tous leurs points à moins de 4 m du tracé de `D.parcours` ou `D.axes`, et alignés avec lui. Saint-Joseph : deux chaussées séparées dans les données (`D.parcours["Saint-Joseph"]` fait l'aller par le nord et le retour par le sud). Au milieu des deux chaussées, terre-plein vert de 3,2 m (bordure, gazon, arbustes et petits conifères enneigés, lampadaires à deux bras tous les 36 m), dessiné une seule fois par la chaussée nord (`J.nord`) ; il s'arrête avant les passages piétons. De chaque côté, 3 voies de 3,4 m à partir du bord du terre-plein, séparées par des pointillés, la voie extérieure étant réservée aux bus (losanges tous les 40 m). Saint-Laurent : sens unique vers le nord, 4 voies (pointillés à -3,4, 0 et 3,4 m), pas de ligne jaune, ligne d'arrêt sur toute la largeur du côté sud des carrefours. Saint-Denis : une voie par sens, donc pas de pointillés. Saint-Urbain (demande de Gabriel) : tout vers le sud ; d'ouest en est, piste cyclable (bande verte de 2,5 m, vélo et flèche peints tous les 50 m), zone hachurée, voie réservée aux bus (losanges), voie d'autos (séparée par des pointillés larges), ligne continue, stationnement (voitures garées enneigées tous les 6,4 m, 1 place sur 5 libre). Les cyclistes et la piste de la carte 2D sont passés de 4 à 6,25 m du tracé (`scene.js`), et le bus 55 roule dans la voie réservée (`dec` 2,25).
- Saint-Denis : bacs de plantations (conifères, arbustes, graminées, parfois de petites lumières) tous les 3,1 m entre la piste cyclable et les voies d'autos (à 4,55 m du tracé de la piste), sauf près des carrefours (`libre()`).
- Lampadaires : retirés quand le pied tombe sur la chaussée d'une autre rue (`chaussee()`, grille de 25 m), par exemple sur le terre-plein de Saint-Joseph. Guirlandes de Saint-Laurent : un poteau de chaque côté (±9,8 m du point de décor, qui est au centre de la rue), guirlande tendue en travers, comme sur la carte.
- Bouton « Mode jeu » (en haut à droite, caché sur écran tactile) : verrouillage du curseur (`requestPointerLock`), la souris tourne la vue. Échap libère seulement le curseur, la vue de rue reste ouverte.
- Laurier Est, de Saint-Laurent à De Brébeuf (`laurierEst`, demande de Gabriel) : une voie d'autos au centre, vers l'est, bordée de lignes continues à ±2,4 m ; pistes à ±3,4 m (déjà dans les données : au sud vers l’est, au nord vers l’ouest), bande verte sur toute la largeur de la piste, de la ligne continue jusqu’au bord de la chaussée, avec vélo et flèche peints dans le sens de chaque piste (`pictoVelo`) et flèches vers l'est sur la voie (`fleche`). Ligne d'arrêt de la voie et de la piste sud au bout est de chaque tronçon, de la piste nord au bout ouest.
- Viaduc Van Horne (`viaduc()`, demande de Gabriel) : les tronçons « Avenue Van Horne » de classe 5 et plus à l'est du coin de Saint-Urbain (deux chaussées dans la géobase, jusqu'à la limite de l'arrondissement à la voie ferrée). Axe = moyenne des deux chaussées, rééchantillonnée en 80 pas ; demi-largeur = demi-écart + 6,5 m. Hauteur : de 0 à 7,5 m sur les 110 premiers mètres (`H`), puis 7,5 m. Tablier, garde-corps enneigés, dessous en matériau non éclairé, piliers tous les 26 m (pas au-dessus de Saint-Laurent, à 257 m, ni de Cloutier, à 333 m), lampadaires sur le garde-corps. Les tronçons du viaduc ne sont pas dessinés au sol ; lampadaires, arbres, sapins, guirlandes et panneaux sont retirés sous le tablier (`sousV`). Hauteur du joueur (`niveau()`, `pied`) : sur le tablier si on arrive par la rampe, dessous sinon ; murs là où il y a moins de 2,3 m sous le tablier ; piliers infranchissables.
- Skatepark sous le viaduc, à l'est de Saint-Laurent (de 268 à 325 m le long du viaduc, demande de Gabriel) : dalle de béton, deux quarter pipes (rayon 3,2 m, 1,3 m de haut, `quart()`), fun box au milieu, rail, ledge, piliers peints, lumières sous le tablier, 6 skateurs en va-et-vient. La hauteur des modules (`hs()`) sert aussi au joueur. Dans la zone, à pied, encadré « Appuie sur S 3 fois pour faire du skate » (`#rue-invite`, caché sur écran tactile) ; S trois fois en 1,5 s : mode skate (planche visible en regardant vers le bas, W pousse, S freine, A et D tournent, Espace pour un ollie ; la pente des modules ralentit ou accélère).
- Mont Royal : relief 1,5 fois plus haut qu'avant (toujours approximatif), forêt de conifères (environ 4 000 cônes, coiffés de neige au-dessus de 70 m), neige au-dessus d'environ 130 m. Lune (`ciel()` : disque et halo dessinés dans un canvas, à l'ouest au-dessus de la montagne, tournée vers la caméra) ; la lumière directionnelle vient de la lune.
- Édicule du métro Mont-Royal et kiosque de la place Gérald-Godin (demande de Gabriel) : les bâtiments OSM qui contiennent `places.edicule` et `places.kiosque` ne sont pas dessinés comme des immeubles. Édicule : murs vitrés éclairés, montants sombres, toit vert et butte gazonnée. Kiosque : un étage (3,2 m), bas en bois, bande vitrée lumineuse, haut rouge, toit enneigé, guirlande multicolore, étals de petits sapins, boules et cadeaux, étoile.
- Églises (`places.eglises`, demande de Gabriel) : pierre grise texturée (`pierres()`), toit à deux pentes enneigé sur le rectangle minimal du bâtiment, vitraux, clocher (horloge, abat-sons, flèche, croix dorée) au bout côté façade. Façade : vers la cible donnée en 3e et 4e valeur (église Saint-Denis et Rivard : vers le métro Mont-Royal), sinon le bout le plus proche d'une rue (`distRue`). Deuxième église : centre du bâtiment OSM 46867692 (Saint-Enfant-Jésus du Mile-End ; le point donné par Gabriel tombait à côté du bâtiment).
- Avenue du Mont-Royal : guirlande multicolore en spirale autour de chaque tronc (44 ampoules, très lumineuses) et flaque de couleur au pied ; ampoules des branches plus grosses.
- Saint-Laurent au sud de Bernard (y > -1640) : voies extrêmes en stationnement (lignes continues à ±3,4 m, voitures garées), deux voies de circulation au centre ; le bus 55 roule à 1,7 m (`scene.js`).
- Duluth entre Saint-Laurent et Saint-Hubert (`pietonne`) : rue piétonne en pavé brun-rouge (`paves()`, texture de petites pierres rectangulaires), aucun marquage, sapins dans de gros bacs gris au milieu de la rue (à ±2,6 m au lieu des trottoirs), 90 piétons qui vont et viennent (`flaneurs`), déneigeuses non dessinées.
- Fullum, de Mont-Royal à Sherbrooke : même traitement que Laurier Est (voie vers le sud, bandes cyclables de chaque côté), plus des bollards blancs à bande réfléchissante tous les 3 m sur les lignes.
- Avenue des Pins, du Parc à Saint-Denis (`pins`) : une voie par sens (double ligne jaune), bande d'arbres majestueux (12 à 16 m, petites lumières blanches) à ±3,95 m, piste verte de 2,8 m à ±6 m de chaque côté.
- Bandes vertes : les pistes des données ne sont plus dessinées sur des Pins, Fullum et Laurier Est (de Saint-Laurent à De Brébeuf), où le marquage dessine la piste sur toute sa largeur.
- Mât du Stade olympique (`places.stade`, demande de Gabriel) : tour inclinée et anneau du stade à environ 4,2 km, agrandis 4 fois pour qu'on les voie de l'avenue du Mont-Royal, sans brouillard ; observatoire éclairé, feux rouges au sommet.
- Textures générées par code (demande de Gabriel, 10 décembre 2026), sans aucune image :
  - `textures()` : façades en brique (rangs décalés, teinte par brique, suie), fenêtres avec linteau de pierre, cadre, carreaux reflétant le ciel, rebord enneigé et traînées ; texture de 1024 px (512 sur écran tactile, `HQ`), avec carte de relief (`relief()` : relief calculé à partir d'une carte de hauteur dessinée en même temps).
  - `pierres()` (églises) et `paves()` (Duluth) : même principe, avec relief.
  - `enrichir()` : ajout au matériau du sol (`mSol`) et au grand plan de neige, calculé par la carte graphique à partir de la position dans le monde. Asphalte (surfaces horizontales sombres) : grain sur trois échelles, fissures (seulement `HQ`), zones mouillées plus foncées qui renvoient la lumière des lampadaires et de la lune selon l'angle de vue (seulement `HQ`). Neige (surfaces claires tournées vers le haut) : légères ondulations et paillettes qui scintillent quand on bouge (moins de 26 m). Troncs (reconnus à leur couleur exacte, `ecorces`) : écorce striée.
- Rendu en deux temps (`post()`, étape 1 du « next level », demande de Gabriel) : la scène est dessinée dans une texture HDR (demi-flottants si la carte le permet, multiéchantillonnage 4x sur ordinateur), puis halo lumineux (`mClair` garde ce qui dépasse une luminance d'environ 0,85, flou gaussien séparé sur 5 niveaux de résolution, 4 sur écran tactile), compression ACES, légère désaturation, ombres un peu bleutées et hautes lumières un peu chaudes, vignettage, grain contre les bandes de couleur, conversion sRGB. Les shaders maison (lumières, ciel, flocons) convertissent leurs couleurs en linéaire (`pow(..., 2.2)`) pour suivre le même chemin ; fenêtres à `emissiveIntensity` 1,7 pour qu'elles rayonnent. Le ciel a une lueur chaude de la ville à l'horizon.
- Métro Mont-Royal (demande de Gabriel) : porte vitrée éclairée sur la face de l'édicule la plus proche du logo du métro (`porteMetro`), panneau bleu. S'approcher à moins de 1,1 m : on entre dans un wagon (`wagon()`, construit à 60 m sous la ville, caché sinon) : murs bleu foncé, bancs et portes bleu pâle vif, barres jaune vif (lumière propre plus forte pour garder ces couleurs après la compression), sol gris, détail et légère saleté calculés par code (`salir` : grain, joints de panneaux, taches, traces, saleté au bas des murs), bandes lumineuses au plafond, grandes fenêtres, barres d'appui, 3 portes par côté, tunnel dont les lumières défilent, léger balancement, 5 passagers debout. Pousser contre une porte du wagon : retour devant l'édicule. La ville et la neige ne sont pas dessinées pendant ce temps ; modes vélo, bus et skate désactivés.
- Avenue du Mont-Royal, de Saint-Laurent à De Lorimier (`mroyal`) : voies latérales de stationnement (lignes continues à ±3,6 m), sans voitures garées.
- Détails générés à la volée (`detailler()`, étape 2 et 4) : pour chaque tuile à moins de 290 m (190 sur écran tactile), une tuile par image, libérés au-delà de 450 m. Façades qui donnent sur une rue (`t.facades`, rue à moins de 6,5 m) : corniche enneigée avec consoles ; sur 60 % des immeubles de 2 ou 3 étages, balcons (dalle, neige, garde-corps, colonnes) et, souvent, escalier extérieur en fer jusqu'au 2e. Bancs de neige (`bancs()`, `t.bordures`) : monticule arrondi le long de chaque bordure, côté trottoir, interrompu aux carrefours et aux passages piétons.
- Formes arrondies (étape 3, `HQ` seulement) : personnages en capsules et tête ronde, voitures extrudées d'un profil (`profilAuto`, aussi pour les voitures garées), autobus aux coins arrondis (`caisse`), cônes à 12 faces pour les conifères des parcs et les sapins. Mont Royal : terrain lisse (grille de 160, normales lissées, couleurs fondues selon l'altitude).
- Ciel (étape 5) : voile de nuages fins (`nuages`, bruit fractal) qui dérive, argenté près de la lune, devant les étoiles et la lune, derrière les bâtiments.
- Véhicules réalistes (demande de Gabriel, `HQ`) : matériau verni (`matVehicule` : MeshStandard avec reflets de la carte d'environnement générée par `environnement()` (ciel, lune, lueurs de rue), traînées de sel en bas de caisse et neige sur le toit calculées dans le shader). Autobus détaillé (pare-brise, rétroviseurs, portes vitrées à droite, équipements de toit, panneau de destination ambré, sans logo ni livrée réelle). Souffleuse : cabine orange, tambour, vis sans fin qui tourne (`vis`), goulotte, jet de neige en particules, gyrophares alternés, deux vraies lumières orange (`GYRO`) qui suivent les souffleuses à moins de 60 m et éclairent les façades. Roues à jantes qui tournent selon la distance parcourue (`roues`, `ROUES_*`).
- Ombres réelles de la lune (`HQ`) : carte d'ombre 2048, zone de 120 m qui suit le joueur ; immeubles, objets, détails et personnages projettent et reçoivent.
- Neige éclairée par les lampadaires : les 8 lampadaires les plus proches (`M.lampes`, mis à jour toutes les 0,4 s) colorent les flocons qui tombent dans leur cône. Cônes de lumière visibles dans l'air sous les lampadaires proches (`cones()`, généré à la volée avec les détails).
- Saint-Denis : les boules lumineuses sont des gerbes figées (46 rayons de 4 points, pointes de couleur qui scintillent) entourées de 4 petites gerbes.
- Animaux : un piéton sur huit (un flâneur de Duluth sur six) promène un chien (`chien`, 5 robes) ; 40 écureuils sautillent autour d'arbres de parcs (`ecureuils`).
- Son (`son()`, Web Audio, rien de téléchargé) : fond feutré de la ville, pas dans la neige, cloches à moins de 600 m d'une église (environ toutes les minutes), grondement et claquements dans le métro, carillon fa, si bémol, fa à l'octave (noire, noire, ronde) en entrant et en sortant du wagon. Bouton « Son » pour couper. Démarré à l'entrée dans la rue (geste de la personne), suspendu à la sortie.
- Autobus : près d'un autobus, encadré « Appuie sur M pour monter dans l'autobus » ; à bord, assis côté fenêtre (`interieurBus` : sièges, montants, plafond lumineux, barres), la souris regarde, P pour descendre à côté du bus.
- Artères commerciales (Saint-Laurent, Laurier Ouest, Mont-Royal, Duluth) : pas de balcons ni d'escaliers sur les façades qui y donnent (`surCommerce`).
- Reflets réels (`post()`, `HQ` avec HDR) : les surfaces mouillées de `enrichir()` écrivent `1 - 0,5 × mouillé` dans l'alpha ; une passe (`mSSR`) lit la profondeur (`rt.depthTexture`), lance un rayon réfléchi en espace écran (44 pas) et ajoute la couleur trouvée, avec ondulations et effet de Fresnel, avant le halo. Les matériaux additifs utilisent `ADDITIF` (mélange qui ne touche pas l'alpha) pour ne pas effacer ce marquage.
- Phares (`faisceaux`, `HQ`) : deux cônes additifs et une tache au sol devant chaque voiture et autobus. Givre léger sur les vitres des véhicules (`matVehicule`). Haleine visible des passants à moins de 20 m. Vent en rafales dans la neige et poudrerie au ras du sol (`poudre`).
- Personnages : jambes et bras séparés (`jambe`, `bras`) qui pivotent à la hanche et à l'épaule selon la marche (`gens(..., ph)`).
- Pistes cyclables : plus aucune bande verte ; deux lignes blanches délimitent chaque piste des données (demande de Gabriel).
- Mobilier et devantures (`mobilier()`, généré à la volée avec les détails) : lueur chaude des fenêtres sur le trottoir devant les façades sur rue ; sur les artères commerciales, vitrine éclairée avec meneaux et tablettes, auvent rayé, guirlande, enseigne générique (`NOMS_COMMERCES`, atlas `enseignes()` : aucun vrai commerce). Bornes-fontaines aux coins, poubelles et supports à vélos sur les artères, poteaux électriques et fils sur les rues locales. Feux de circulation aux carrefours d'artères (`M.signaux`, cycle de 30 s, rues perpendiculaires décalées). Branches fines et un peu de neige sur les arbres nus.
- Pas faits : vraies lumières des lampadaires et occlusion ambiante (écartés par Gabriel), profondeur de champ et reflets d'objectif, traces de pas et de pneus, trottoirs surélevés (le sol est plus bas que la chaussée, il faudrait tout relever).
- Personnages (`HQ`) : torse tourné (`LatheGeometry`) en doudoune matelassée ou en manteau long avec capuchon de fourrure (`profil()` : choix, taille, cheveux et foulard tirés d'une graine faite des couleurs, donc stables pour une personne) ; visage (yeux, nez, joues rosies), cheveux, foulard qui bouge au vent, bottes, mitaines ; jambes et bras en deux segments (`cuisse`/`tibia`, `brasH`/`avantBras`) avec genoux et coudes qui plient selon la phase de marche ; geste de conversation (`geste`). Duluth : des flâneurs s'arrêtent quelques secondes face aux vitrines, 10 groupes de trois discutent en cercle.
- Intérieurs des fenêtres (`interieurs()` sur `mMurs`, `HQ`) : dans chaque fenêtre allumée, une pièce en profondeur calculée par lancer de rayon dans une boîte (murs, plancher en bois, plafond), parfois un sapin décoré ou une lampe et un cadre ; la pièce se décale selon le point de vue.
- Cheminées sur 35 % des façades sur rue, fumée qui monte et dérive (`mFumee`, 30 particules par cheminée, générée avec les détails).
- Panneaux de noms de rues (demande de Gabriel, 10 décembre 2026) : à chaque carrefour d'au moins deux rues de noms différents (classes 0 et 5 et plus), un poteau au premier coin qui n'est pas sur une chaussée, arrêté sous les panneaux, avec un panneau dans l'axe de chacune des deux premières rues (empilés). Les noms sont les `odonymes` de `plateau.json`, dessinés une fois dans une texture (`panneaux()`, 8 noms par rangée, 256 × 48 px chacun), fond blanc, texte noir, encadré rouge (demande de Gabriel). Sans `odo` dans les données (ancienne version en cache), pas de panneaux.
- Modes de déplacement au clavier : V vélo, B bus, P à pied (`changerMode`, `conduire`). Vitesse avec inertie, A et D tournent selon la vitesse, collisions vérifiées aux coins avant (ou arrière en marche arrière). Le poste de conduite (`cabines`) suit la position et le cap, sans l'inclinaison du regard. À vélo et en bus, la souris (verrouillée ou en glissant) tourne seulement le regard (`regardCote`, jusqu'à 2,8 rad de chaque côté) ; le cap ne change qu'avec A et D. En redevenant piéton, le regard devient la direction de marche. Bus : conducteur à gauche, caisse décalée de 0,7 m vers la droite, 10,5 m vers l'arrière.
- Fenêtres : texture de 8 × 8 fenêtres dessinée au canvas (allumées au hasard, 9 % avec des lumières de Noël), répétée tous les 32 m de mur et 25,6 m de haut.
- Personnages et véhicules : maillages instanciés remplis à chaque image pour ce qui est à moins de 230 m ; phares et gyrophares dans un seul nuage de points.
- Lampadaires (un par 34 ou 42 m, en alternance), arbres des rues lumineuses, sapins, marchés, cadeaux, édicules, place des Fleurs-de-Macadam et places-écoles : formes simples à l'échelle réelle (pas agrandies comme sur la carte).
- Mont Royal et croix au loin : forme approximative (deux bosses), pas de données d'élévation.
- Collisions : bâtiments de plus de 4 m, grille de 25 m. Départ déplacé hors d'un bâtiment si besoin.
- Résolution réduite (jusqu'à 0,6) si les images sont lentes, remontée ensuite. Mouvement réduit : pas de neige, pas de balancement de la tête, étoiles fixes.
