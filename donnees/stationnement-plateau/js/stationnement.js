(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const nb = v => Math.round(v).toLocaleString('fr-CA');
  const dec = (v, n) => v.toLocaleString('fr-CA', { minimumFractionDigits: n, maximumFractionDigits: n });
  const pctS = v => (v >= 0 ? '+' : '−') + dec(Math.abs(v), 1) + ' %';
  const jour = d => new Date(d + 'T12:00').toLocaleDateString('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' });
  const jourCourt = d => new Date(d + 'T12:00').toLocaleDateString('fr-CA', { day: 'numeric', month: 'long' });
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const echap = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tableau = (tetes, lignes) => '<table class="pe-table"><thead><tr>' + tetes.map(t => '<th scope="col">' + t + '</th>').join('') + '</tr></thead><tbody>' +
    lignes.map(l => '<tr><th scope="row">' + l[0] + '</th>' + l.slice(1).map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  const carte = (gros, texte, petit) => '<div class="tr-carte"><b>' + gros + '</b><span>' + texte + '</span>' + (petit ? '<small>' + petit + '</small>' : '') + '</div>';

  function rendreVignettes(V) {
    const A = V.annees, c = A.at(-1), p = A.at(-2), fin = jourCourt(V.derniere_date);
    const ecart = (c.vignettes / p.meme_date - 1) * 100;
    $('resumeVignettes').innerHTML = '<b>' + nb(c.vignettes) + ' vignettes SRRR</b> délivrées au Plateau en ' + c.an + ', au ' + fin + ' (' + pctS(ecart) + ' par rapport à la même date en ' + p.an + ').';
    $('vignettesPeriode').textContent = 'au ' + jour(V.derniere_date);
    $('vignettesCartes').innerHTML =
      carte(nb(c.vignettes), 'vignettes délivrées en ' + c.an, nb(p.meme_date) + ' à la même date en ' + p.an) +
      carte(nb(c.numeros), 'numéros de vignette différents', 'un même numéro peut revenir dans l’année') +
      carte(dec(c.montant / 1e6, 2) + ' M$', 'total des montants', dec(p.montant / 1e6, 2) + ' M$ pour toute l’année ' + p.an) +
      carte(dec(c.vignettes / V.ville_annee * 100, 1) + ' %', 'des vignettes du jeu de données de la Ville', nb(V.ville_annee) + ' vignettes, tous arrondissements');
    $('vignettesTableau').innerHTML = tableau(['Année', 'Vignettes', 'Au ' + fin, 'Numéros différents', 'Montants'],
      [...A].reverse().map(a => [a.an + (a === c ? '*' : ''), nb(a.vignettes), nb(a.meme_date), nb(a.numeros), nb(a.montant) + ' $']));
    $('vignettesNote').textContent = '* Année en cours, jusqu’au ' + fin + '. Montants en dollars de chaque année, sans correction pour l’inflation.';
    $('secteursEtat').textContent = c.an + ', au ' + fin;
    $('secteursTableau').innerHTML = tableau(['Secteur', c.an, p.an + ', même date'], V.secteurs.map(s => [echap(s.no + ' · ' + s.nom), nb(s.vignettes), nb(s.avant)]));

    const encre = css('--ink-500'), grille = css('--hairline'), barre = css('--st-barre');
    new Chart($('vignettesGraph'), {
      type: 'bar',
      data: { labels: A.map(a => a.an + (a === c ? '*' : '')), datasets: [{ data: A.map(a => a.vignettes), backgroundColor: A.map(a => a === c ? barre + '80' : barre), borderColor: barre, borderWidth: A.map(a => a === c ? 1.5 : 0), borderRadius: 3 }] },
      options: {
        responsive: true, maintainAspectRatio: false, animation: false,
        plugins: { legend: { display: false }, tooltip: { displayColors: false, callbacks: { label: x => nb(x.parsed.y) + ' vignettes' + (x.dataIndex === A.length - 1 ? ' (au ' + fin + ')' : '') } } },
        scales: {
          x: { grid: { display: false }, ticks: { color: encre, font: { family: 'Inter', size: 11 }, maxRotation: 0, autoSkip: true } },
          y: { beginAtZero: true, grid: { color: grille }, border: { display: false }, ticks: { color: encre, font: { family: 'Inter', size: 11 }, callback: v => nb(v) } },
        },
      },
    });
  }

  function rendrePlaces(P) {
    const combien = (liste, debut) => liste.filter(t => t.nom.startsWith(debut)).reduce((s, t) => s + t.places, 0);
    const tarif = P.tarifs[0], prix = dec(tarif.nom / 100, 2) + ' $';
    $('resumePlaces').innerHTML = '<b>' + nb(P.sur_rue) + ' places tarifées sur rue</b> au Plateau, au ' + jour(P.date) + '.';
    $('placesPeriode').textContent = 'au ' + jour(P.date);
    $('placesCartes').innerHTML =
      carte(nb(P.sur_rue), 'places tarifées sur rue', nb(P.hors_rue) + ' autres places municipales hors rue') +
      carte(prix, 'tarif horaire', nb(tarif.places) + ' places sur ' + nb(P.sur_rue)) +
      carte(nb(combien(P.types, 'Parcojour')), 'places « Parcojour »', nb(combien(P.types, 'Régulier')) + ' places « Régulier »') +
      carte(nb(combien(P.genres, 'HANDICAPÉ')), 'places du genre « Handicapé »', 'comprises dans le total');
    const ligne = r => [echap(r.nom), nb(r.places), dec(r.places / P.sur_rue * 100, 1) + ' %'];
    $('ruesTableau').innerHTML = tableau(['Rue', 'Places', 'Part'], P.rues.slice(0, 10).map(ligne));
    $('ruesSuite').innerHTML = tableau(['Rue', 'Places', 'Part'], P.rues.slice(10).map(ligne));
    $('ruesResume').textContent = 'Voir les ' + (P.rues.length - 10) + ' autres rues';
  }

  function rendrePart(E) {
    const S = E.scenarios[0], e = v => Math.round(v), c100 = v => Math.round(v / 100) * 100, cent = v => nb(c100(v));
    const de = (a, b) => e(a) === e(b) ? e(a) + '\u00a0%' : e(a) + ' à ' + e(b) + '\u00a0%';
    const payant = S.srrr + S.tarif, libre = S.libre_confirme + S.libre_incertain, total = payant + libre;
    $('resumePart').innerHTML = '<b>Au moins ' + e(S.part_min) + '\u00a0% des places sur rue</b> ont une vignette ou une tarification, selon notre estimation (de ' + de(S.part_min, S.part_max) + '). <a href="#titrePart">Voir le détail</a>';
    $('partPeriode').textContent = 'panneaux au ' + jour(E.date);
    $('partMessage').innerHTML = '<p class="tr-gros"><b>' + de(S.part_min, S.part_max) + '</b> des places sur rue ont une vignette ou une tarification. <b>' + de(100 - e(S.part_max), 100 - e(S.part_min)) + '</b> n’ont ni l’une ni l’autre.</p>';
    const parts = [['st-srrr', S.srrr], ['st-tarif', S.tarif], ['st-libre', S.libre_confirme], ['st-incertain', S.libre_incertain]];
    $('partBarre').innerHTML = parts.map(p => '<span class="' + p[0] + '" style="width:' + p[1] / total * 100 + '%"></span>').join('');
    $('partBarre').setAttribute('aria-label', 'Répartition estimée des places sur rue ; les chiffres sont dans le tableau qui suit');
    const puce = c => '<i class="st-puce ' + c + '" aria-hidden="true"></i>';
    $('partTableau').innerHTML = tableau(['Type de place', 'Places (environ)', 'Part'], [
      [puce('st-srrr') + 'Réservées aux vignettes (SRRR)', cent(S.srrr), de(S.srrr_min, S.srrr_max)],
      [puce('st-tarif') + 'Tarifées', cent(S.tarif), de(S.tarif_min, S.tarif_max)],
      ['<strong>Vignette ou tarification</strong>', '<b>' + nb(c100(S.srrr) + c100(S.tarif)) + '</b>', '<b>' + de(S.part_min, S.part_max) + '</b>'],
      [puce('st-libre') + 'Ni l’une ni l’autre, confirmées par un panneau', cent(S.libre_confirme), ''],
      [puce('st-incertain') + 'Ni l’une ni l’autre, non confirmées', cent(S.libre_incertain), ''],
      ['<strong>Ni vignette ni tarification</strong>', '<b>' + cent(S.libre_confirme) + ' à ' + nb(c100(S.libre_confirme) + c100(S.libre_incertain)) + '</b>', '<b>' + de(100 - e(S.part_max), 100 - e(S.part_min)) + '</b>'],
    ]);
    $('partNote').textContent = 'Places arrondies à la centaine. Environ ' + cent(S.reserve) + ' places réservées (livraison, personnes handicapées, recharge, etc.) sont exclues du calcul. Calcul fait sur ' + nb(E.cotes_de_rue) + ' côtés de rue et ' + nb(E.panneaux) + ' panneaux.';
    const bas = Math.min(...E.scenarios.map(s => s.part_min)), haut = Math.max(...E.scenarios.map(s => s.part_max));
    $('partFourchette').innerHTML =
      '<li><b>' + e(S.part_max) + '\u00a0%</b>\u00a0: en comptant seulement les places sans vignette ni tarification confirmées par un panneau.</li>' +
      '<li><b>' + e(S.part_min) + '\u00a0%</b>\u00a0: en ajoutant celles que rien ne confirme, comme si elles étaient toutes gratuites. C’est un minimum.</li>' +
      '<li><b>Pourquoi l’écart est si grand</b>\u00a0: environ ' + cent(S.libre_incertain) + ' places ne sont pas confirmées. La plupart sont au bout ou entre des zones de vignettes, là où les données de la Ville ne montrent aucun panneau de vignette. Deux de ces endroits ont été vérifiés\u00a0: l’un est couvert par une vignette, l’autre est interdit au stationnement.</li>' +
      '<li><b>Autres hypothèses</b>\u00a0: en changeant la longueur d’une place ou l’étendue des interdictions, le résultat reste entre ' + e(bas) + ' et ' + e(haut) + '\u00a0%.</li>' +
      '<li><b>Côtés de rue sans aucun panneau</b>\u00a0: ' + dec(E.km_sans_panneau, 1) + '\u00a0km sont exclus, notamment le long de terre-pleins. Si tout y était permis et gratuit, le bas de la fourchette descendrait à ' + e(S.part_sans_panneau_libres) + '\u00a0%.</li>';
    const corrections = effet => E.corrections.filter(c => c.effet === effet).map(c => echap(c.rue + (c.de ? (c.cote.includes(' et ') ? ', côtés ' : ', côté ') + c.cote + (/^[aeiouyéèêh]/i.test(c.de) ? ', d’' : ', de ') + c.de + ' à ' + c.a : ', au complet')) + ' (' + echap(c.raison.toLowerCase()) + ')').join('\u00a0; ');
    $('partCorrections').innerHTML = '<b>Corrections faites à la main</b>\u00a0: retirés du calcul, parce qu’on ne peut pas s’y stationner\u00a0: ' + corrections('retirer') +
      '. Aucune place gratuite\u00a0: ' + corrections('sans_gratuit') + '. Places confirmées\u00a0: ' + corrections('confirmer') + '. Le reste n’a pas été vérifié sur place.';
    $('scenariosTableau').innerHTML = tableau(['Hypothèse', 'Vignette ou tarification'], E.scenarios.map(s => [echap(s.nom), de(s.part_min, s.part_max)]));
  }

  const charger = f => fetch('data/' + f, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(f + ' : HTTP ' + r.status); return r.json(); });
  Promise.all([charger('stationnement.json'), charger('estimation.json')])
    .then(([d, e]) => { rendreVignettes(d.vignettes); rendrePlaces(d.places); rendrePart(e); })
    .catch(err => { console.error(err); document.querySelectorAll('.sim-vide').forEach(e => { e.textContent = 'Impossible de charger les données. Réessayez dans quelques instants.'; }); });

  const overlay = $('methodoOverlay');
  let retour = null;
  const fermer = () => { if (!overlay.classList.contains('open')) return; overlay.classList.remove('open'); overlay.inert = true; if (retour) retour.focus({ preventScroll: true }); };
  document.querySelectorAll('[data-methodo]').forEach(b => b.addEventListener('click', () => {
    retour = b; overlay.inert = false; overlay.classList.add('open'); $('methodoClose').focus({ preventScroll: true });
    const cible = $(b.dataset.methodo), panneau = overlay.querySelector('.gf-info-panel');
    panneau.scrollTop = cible ? cible.offsetTop - 12 : 0;
  }));
  $('methodoClose').addEventListener('click', fermer);
  overlay.addEventListener('click', e => { if (e.target === overlay) fermer(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
})();
