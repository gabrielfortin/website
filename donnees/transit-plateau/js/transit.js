/* Copie publique, sans carte, de la page « Transit » de securite-plateau (transit.html) : résultats de
   scripts/estimer_transit.py (data/resultats.json). Rien n'est recalculé ici. La section « Interprétation »
   et la carte des débits sont volontairement absentes de cette copie. */
(function () {
  'use strict';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nb = v => Math.round(v).toLocaleString('fr-CA');
  const arr = (v, pas) => nb(Math.round(v / pas) * pas);          // arrondi pour le texte
  const pct = v => Math.round(v * 100) + ' %';

  function rendre(R) {
    const t = R.transit, loc = R.locaux, rues = R.rues;
    const parLocal = t.vehicules / loc.deplacements_auto;
    document.getElementById('message').innerHTML =
      '<p class="tr-gros"><b>Environ 3 véhicules sur 4</b> qui roulent au Plateau ne font que passer.</p>' +
      '<p class="tr-gros"><b>Près de 8 km sur 10</b> roulés sur nos rues, c’est du transit.</p>' +
      '<p class="pe-note">Environ ' + arr(t.vehicules, 5000) + ' véhicules traversent le Plateau chaque jour de semaine, pour ' +
      arr(loc.deplacements_auto, 5000) + ' déplacements en auto qui y commencent ou y finissent : ' +
      parLocal.toLocaleString('fr-CA', { maximumFractionDigits: 1 }) + ' fois plus.</p>';

    document.getElementById('chiffres').innerHTML =
      '<div class="tr-cartes">' +
      carte(arr(loc.deplacements_auto, 1000), 'déplacements en auto qui commencent ou finissent au Plateau', 'dont ' + arr(loc.internes, 500) + ' entièrement à l’intérieur', 'tr-local') +
      carte(arr(t.vehicules, 5000), 'véhicules qui ne font que traverser', 'de ' + arr(t.vehicules_min, 5000) + ' à ' + arr(t.vehicules_max, 5000), 'tr-transit') +
      carte(pct(t.part_vehicules), 'des véhicules qui roulent au Plateau ne font que passer', 'de ' + pct(t.part_vehicules_min) + ' à ' + pct(t.part_vehicules_max), 'tr-transit') +
      carte(pct(t.part_vkm), 'des kilomètres roulés au Plateau sont du transit', 'de ' + pct(t.part_vkm_min) + ' à ' + pct(t.part_vkm_max), 'tr-transit') +
      '</div>';

    const c = R.scenarios_detour.central;
    const total = rues.vkm_jour;
    document.getElementById('km').innerHTML =
      '<div class="tr-barre" role="img" aria-label="' + pct(c.part_transit_vkm) + ' de transit">' +
      '<span class="tr-local" style="width:' + (c.vkm_locaux / total * 100).toFixed(1) + '%"></span>' +
      '<span class="tr-transit" style="width:' + (c.vkm_transit / total * 100).toFixed(1) + '%"></span></div>' +
      '<div class="repartition-legende"><span><i class="tr-local"></i>Déplacements du Plateau <b>' + nb(c.vkm_locaux) + ' km</b></span>' +
      '<span><i class="tr-transit"></i>Transit <b>' + nb(c.vkm_transit) + ' km</b></span></div>' +
      '<p class="pe-note">Total : ' + nb(total) + ' véhicules-km par jour sur ' + rues.km.toLocaleString('fr-CA') + ' km de rues (débit × longueur de chaque tronçon). ' +
      'Une traversée du Plateau fait en moyenne ' + c.longueur_traversee_km.toLocaleString('fr-CA') + ' km.</p>' +
      '<p class="pe-note"><button type="button" class="sim-lien" id="btnVerif">Vérification du ' + pct(c.part_transit_vkm) + ' : chaque maillon refait</button></p>';

    const lignes = R.grille.map(g => '<tr><th scope="row">' + ({ central: 'Central', bas: 'Bas', haut: 'Haut' }[g.comptages]) + '</th><td>' +
      g.detour.toLocaleString('fr-CA') + '</td><td>' + arr(g.vehicules_transit, 1000) + '</td><td>' + pct(g.part_transit_vkm) + '</td></tr>').join('');
    document.getElementById('fourchette').innerHTML =
      '<table class="pe-table"><thead><tr><th scope="col">Comptages</th><th scope="col">Détour</th><th scope="col">Véhicules</th><th scope="col">Part (km)</th></tr></thead><tbody>' +
      lignes + '</tbody></table>' +
      '<p class="pe-note">Comptages : passage des heures de pointe à 24 h (central, ou quartiles). Détour : longueur de la route ÷ distance à vol d’oiseau.</p>';

    document.getElementById('majDate').textContent = 'Mis à jour le ' + new Date(R.date + 'T12:00').toLocaleDateString('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' }) +
      ' · comptages publiés jusqu’au ' + new Date(R.sources.comptages_version + 'T12:00').toLocaleDateString('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ');
  }

  // Motorisation des ménages (data/motorisation.json, recopié des fiches de l'ARTM).
  // Seul calcul : le total des 4 secteurs (sommes ; part sans auto pondérée par les ménages).
  function rendreMotorisation(M) {
    const S = M.secteurs;
    const dec = (v, n) => v.toLocaleString('fr-CA', { minimumFractionDigits: n, maximumFractionDigits: n });
    const somme = k => S.reduce((a, s) => a + s[k], 0);
    const men = somme('menages'), autos = somme('autos'), pop = somme('population');
    const sansAuto = S.reduce((a, s) => a + s.menages * s.motorisation['0 auto'], 0) / men;   // en %
    const parts = S.map(s => s.motorisation['0 auto']);
    const lignes = S.map(s => '<tr><th scope="row">' + esc(s.court) + '</th><td>' + nb(s.menages) + '</td><td>' +
      dec(s.motorisation['0 auto'], 1) + ' %</td><td>' + dec(s.autos_menage, 2) + '</td></tr>').join('');
    document.getElementById('motorisation').innerHTML =
      '<p class="tr-gros"><b>Plus de la moitié des ménages</b> du Plateau n’ont pas d’auto.</p>' +
      '<div class="tr-cartes">' +
      carte(Math.round(sansAuto) + ' %', 'des ménages n’ont pas d’auto', 'de ' + dec(Math.min(...parts), 1) + ' % à ' + dec(Math.max(...parts), 1) + ' % selon le secteur', 'tr-local') +
      carte(dec(autos / men, 2), 'auto par ménage', nb(autos) + ' autos pour ' + nb(men) + ' ménages', 'tr-local') +
      '</div>' +
      '<table class="pe-table"><thead><tr><th scope="col">Secteur</th><th scope="col">Ménages</th><th scope="col">Sans auto</th><th scope="col">Autos / ménage</th></tr></thead><tbody>' +
      lignes +
      '<tr><th scope="row">Les 4 secteurs*</th><td>' + nb(men) + '</td><td>' + dec(sansAuto, 1) + ' %</td><td>' + dec(autos / men, 2) + '</td></tr>' +
      '</tbody></table>' +
      '<p class="pe-note">Ménages qui ont 2 autos ou plus : de ' + dec(Math.min(...S.map(m2)), 1) + ' % à ' + dec(Math.max(...S.map(m2)), 1) + ' % selon le secteur. ' +
      'Par habitant : ' + dec(autos / pop, 2) + ' auto (' + nb(autos) + ' autos, ' + nb(pop) + ' habitants).</p>' +
      '<p class="pe-note">* Notre calcul : l’ARTM publie une fiche par secteur, pas de total. Milton-Parc est classé dans Ville-Marie par l’ARTM, mais il est à 99,5 % dans le Plateau. ' +
      'Source : <a href="' + esc(M.source_url) + '" target="_blank" rel="noopener">ARTM, Perspectives mobilité 2023</a>, fiches par secteur (pages ' + S.map(s => s.page).join(', ') + ').</p>';
  }
  const m2 = s => s.motorisation['2 autos'] + s.motorisation['3 autos'] + s.motorisation['4 autos et +'];

  // Origines et destinations par région d'analyse de l'ARTM (resultats.json, repartition ; calcul dans le script).
  function rendreOD(R) {
    const P = R.repartition, RA = Object.keys(P.regions);
    const tot = o => RA.map(k => (o.reel[k] || 0) + (o.miroir[k] || 0));
    const somme = v => v.reduce((a, b) => a + b, 0);
    const nomRa = k => esc(P.regions[k]) + (k === '2' ? '*' : '');
    const ile = v => somme(v.slice(0, 4)) / somme(v);   // régions 1 à 4 : l'île
    const tableau = (col1, v1, col2, v2) => {
      const s1 = somme(v1), s2 = somme(v2);
      return '<table class="pe-table"><thead><tr><th scope="col">Région</th><th scope="col">' + col1 + '</th><th scope="col">' + col2 + '</th></tr></thead><tbody>' +
        RA.map((k, i) => '<tr><th scope="row">' + nomRa(k) + '</th><td>' + pct(v1[i] / s1) + '</td><td>' + pct(v2[i] / s2) + '</td></tr>').join('') +
        '<tr><th scope="row">Total</th><td>' + arr(s1, 100) + '</td><td>' + arr(s2, 100) + '</td></tr></tbody></table>';
    };

    const A = tot(P.arrivees), D = tot(P.departs);
    const top = P.arrivees_secteurs.slice(0, 5).map(x => esc(x[1].replace(/^Montréal : /, ''))).join(', ');
    document.getElementById('od').innerHTML =
      '<p class="tr-gros"><b>' + pct(ile(A)) + ' des autos</b> qui arrivent au Plateau viennent de l’île de Montréal.</p>' +
      tableau('Arrivent de', A, 'Partent vers', D) +
      '<p class="pe-note">Déplacements en auto (conducteur) qui commencent ou finissent au Plateau, selon l’autre bout. En plus : ' +
      arr(R.locaux.internes, 100) + ' déplacements entièrement à l’intérieur du Plateau. ' +
      'Secteurs d’où arrivent le plus d’autos : ' + top + '.</p>' +
      '<p class="pe-note">* Montréal centre sans le Plateau. Départs vers Longueuil, Laval et les couronnes : la matrice ne les a pas, ils sont comptés comme les arrivées de ces régions (le retour du même déplacement).</p>';

    const O = tot(P.transit_direct_origines), Dt = tot(P.transit_direct_destinations);
    document.getElementById('transitOD').innerHTML =
      '<p class="pe-note"><b>À lire avec prudence.</b> On ne sait pas d’où viennent les ~' + arr(R.transit.vehicules, 5000) +
      ' véhicules de transit : on les obtient par soustraction. Ce tableau ne porte que sur les ' + arr(R.controle_od_direct.vehicules, 500) +
      ' déplacements en auto dont la ligne droite traverse le Plateau sans s’y arrêter.</p>' +
      tableau('Origine', O, 'Destination', Dt) +
      '<p class="pe-note">Il manque les déplacements qui partent et finissent hors de l’île (Laval → Longueuil, couronne nord → couronne sud…), absents de la matrice du projet, ainsi que les camions, les livraisons et les détours par nos rues. Les banlieues y sont donc <b>sous-représentées</b> : ' +
      pct(1 - ile(O)) + ' des origines ici est un minimum, pas une estimation.</p>';
  }

  // Fenêtre « Vérification du 82 % » : data/verification.json (scripts/verifier_transit.py, refait à part).
  function rendreVerif(V, R) {
    const C = V.calcul, d1 = v => v.toLocaleString('fr-CA', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const TYP = { artere: 'Artères', collectrice: 'Collectrices', locale: 'Rues locales' }, SRC = { mesure: 'mesuré', prolonge: 'prolongé', estime: 'estimé' };
    const reste = R.scenarios_detour.central.vkm_transit;
    const uneAlaFois = V.sensibilite.filter(s => ['detour_haut', 'comptages_moins_15', 'locales_estimees_0', 'facteur_p75'].includes(s.cle)).map(s => s.part);
    const sens = V.sensibilite.map(s => '<tr><th scope="row">' + esc(s.texte) + '</th><td>' + pct(s.part) + '</td></tr>').join('');
    const rues = V.rues.detail.map(l => '<tr><th scope="row">' + TYP[l.type] + ', ' + SRC[l.source] + '</th><td>' + d1(l.km) + ' km</td><td>' + pct(l.part) + '</td></tr>').join('');
    const fiches = V.matrice_fiches.map(f => 'SP ' + f.sp + ' : ' + nb(f.matrice) + ' contre ' + nb(f.fiche) + ' (p. ' + f.page + ')').join(' ; ');
    const cat = V.categories;
    document.getElementById('verif').innerHTML =
      '<p><b>Verdict.</b> Le calcul est juste et ses données d’entrée concordent avec leurs sources. Le ' + pct(C.part) +
      ' tient quand on change une hypothèse réaliste à la fois (de ' + pct(Math.min(...uneAlaFois)) + ' à ' + pct(C.part) + ') ; il faut les cumuler toutes, au pire, pour approcher 50 %. ' +
      'Mais ce chiffre veut dire : <b>la part des km roulés au Plateau qui ne vient pas d’un déplacement en auto, déclaré à l’enquête, qui commence ou finit au Plateau</b>. ' +
      'C’est surtout du transit, mais pas seulement (voir « Ce que le reste contient »).</p>' +

      '<h3>1. Le calcul, en trois lignes</h3>' +
      '<table class="pe-table"><tbody>' +
      '<tr><th scope="row">Km roulés sur nos rues, par jour (débit × longueur de ' + d1(V.rues.km) + ' km de rues)</th><td>' + nb(C.vkm_rues) + '</td></tr>' +
      '<tr><th scope="row">− Km roulés au Plateau par les ' + nb(C.deplacements) + ' déplacements en auto qui y commencent ou y finissent (' + nb(C.vkm_droits) + ' km en ligne droite × ' + C.detour.toLocaleString('fr-CA') + ' de détour)</th><td>' + nb(C.vkm_locaux) + '</td></tr>' +
      '<tr><th scope="row">= Reste (transit)</th><td>' + nb(reste) + '</td></tr>' +
      '<tr><th scope="row">Reste ÷ total</th><td><b>' + d1(C.part * 100) + ' %</b></td></tr>' +
      '</tbody></table>' +
      '<p>Refait à part par un second programme, qui ne réutilise pas le code du calcul : mêmes chiffres.</p>' +

      '<h3>2. Les données d’entrée</h3>' +
      '<p><b>Comptages.</b> ' + pct(V.rues.part_mesuree) + ' des km roulés sont sur des tronçons où la Ville a compté les véhicules ; ' + pct(V.rues.part_estimee) +
      ' seulement sur des rues locales sans comptage (débit estimé). Les artères portent l’essentiel :</p>' +
      '<table class="pe-table"><thead><tr><th scope="col">Rues, débit</th><th scope="col">Longueur</th><th scope="col">Part des km roulés</th></tr></thead><tbody>' + rues + '</tbody></table>' +
      '<p><b>Matrice de l’ARTM.</b> Déplacements en auto (conducteur) qui arrivent dans chaque secteur du Plateau, hors retours au domicile, comparés aux fiches publiées par l’ARTM : ' +
      fiches + '. Écart de 0,1 % au plus (arrondis).</p>' +

      '<h3>3. Et si une hypothèse est fausse ?</h3>' +
      '<table class="pe-table"><thead><tr><th scope="col">Hypothèse changée</th><th scope="col">Transit</th></tr></thead><tbody>' + sens + '</tbody></table>' +
      '<p>Pour descendre à 50 %, il faudrait que les déplacements du Plateau roulent ' + C.facteur_pour_50.toLocaleString('fr-CA') + ' fois plus au Plateau que calculé. ' +
      'Aujourd’hui : ' + C.km_par_deplacement.toLocaleString('fr-CA') + ' km au Plateau par déplacement, pour un arrondissement d’environ 3 à 4 km de large. ' +
      'Les multiplier par ' + C.facteur_pour_50.toLocaleString('fr-CA') + ' n’est pas plausible.</p>' +

      '<h3>4. Ce que le reste contient</h3>' +
      '<ul>' +
      '<li><b>Transit qu’on voit dans la matrice</b> : déplacements dont la ligne droite traverse le Plateau, ' + nb(V.transit_direct.vkm) + ' km (× détour), soit ' + pct(V.transit_direct.part_du_reste) + ' du reste.</li>' +
      (cat ? '<li><b>Camions et autobus</b> : ' + d1(cat.part_non_autos * 100) + ' % des véhicules comptés aux heures de pointe au Plateau (' + cat.intersections + ' intersections). Peu, donc.</li>' : '') +
      '<li><b>Le reste, que l’enquête ne voit pas</b> : déplacements entre banlieues qui passent par le Plateau (absents de la matrice du projet), autos dont la ligne droite passe à côté du Plateau mais dont la route fait un crochet par ses artères, taxis et VTC, livraisons et visites de travail en camionnette ou en auto (souvent mal déclarées dans une enquête auprès des ménages).</li>' +
      '</ul>' +
      '<p>Une partie de ce reste s’arrête donc au Plateau (livraisons, taxis, ouvriers). C’est pour ça que la page dit « près de 8 km sur 10 » et pas « 82 % ».</p>' +

      '<h3>5. Ce qui pourrait gonfler le chiffre</h3>' +
      '<ul>' +
      '<li>Comptages de 2008 à 2026, une bonne partie d’avant la pandémie : s’ils sont 15 % trop hauts, ' + pct(V.sensibilite.find(s => s.cle === 'comptages_moins_15').part) + '.</li>' +
      '<li>Débit d’un jour de semaine au printemps ou à l’automne, comme l’enquête : les deux se comparent.</li>' +
      '<li>La zone du calcul inclut le bord du mont Royal (8,7 km² contre 8,1) : ça compte un peu plus de km aux déplacements du Plateau, donc ça <b>baisse</b> le transit.</li>' +
      '</ul>' +
      '<p class="gf-info-legal">Vérifié le ' + new Date(V.date + 'T12:00').toLocaleDateString('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' }) + '</p>';
  }

  function carte(valeur, texte, detail, cls) {
    return '<div class="tr-carte ' + cls + '"><b>' + esc(valeur) + '</b><span>' + esc(texte) + '</span><small>' + esc(detail) + '</small></div>';
  }

  // ---------- Fenêtre « Méthode », panneau ----------
  const overlay = document.getElementById('gfInfoOverlay');
  const ouvrir = () => overlay.classList.add('open');
  document.getElementById('gfInfoBtn').addEventListener('click', ouvrir);
  document.getElementById('btnMethode').addEventListener('click', ouvrir);
  document.getElementById('gfInfoClose').addEventListener('click', () => overlay.classList.remove('open'));
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('open'); });
  const verifOverlay = document.getElementById('verifOverlay');
  document.addEventListener('click', e => { if (e.target.closest('#btnVerif')) verifOverlay.classList.add('open'); });
  document.getElementById('verifClose').addEventListener('click', () => verifOverlay.classList.remove('open'));
  verifOverlay.addEventListener('click', e => { if (e.target === verifOverlay) verifOverlay.classList.remove('open'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { overlay.classList.remove('open'); verifOverlay.classList.remove('open'); } });

  // ---------- Chargement ----------
  const json = url => fetch(url, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(url + ' : HTTP ' + r.status); return r.json(); });
  json('data/motorisation.json').then(rendreMotorisation).catch(err => {
    console.error(err);
    document.getElementById('motorisation').innerHTML = '<p class="sim-vide">Données non chargées (' + esc(err.message) + ').</p>';
  });
  json('data/resultats.json')
    .then(R => {
      rendre(R); rendreOD(R);
      json('data/verification.json').then(V => rendreVerif(V, R)).catch(err => {
        console.error(err);
        document.getElementById('verif').innerHTML = '<p>Vérification non chargée (' + esc(err.message) + ').</p>';
      });
    })
    .catch(err => {
      console.error(err);
      document.getElementById('message').innerHTML = '<p class="sim-vide">Les données n’ont pas pu être chargées (' + esc(err.message) + '). Recharger la page.</p>';
    });
})();
