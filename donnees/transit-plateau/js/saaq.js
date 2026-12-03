/* Encadré « De plus en plus d'autos » : data/saaq.json (scripts/preparer_saaq.py, SAAQ, Véhicules en circulation).
   Graphique Chart.js (vendor/) : hausse en % depuis la première année, une ligne par territoire. Rien n'est recalculé
   sauf ces pourcentages. */
(function () {
  'use strict';
  const nb = v => Math.round(v).toLocaleString('fr-CA');
  const pctS = v => (v >= 0 ? '+' : '−') + Math.abs(v).toLocaleString('fr-CA', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' %';
  const etroit = () => matchMedia('(max-width: 520px)').matches;   // étiquette courte (seulement le %) sur téléphone
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const SERIES = [
    { cle: 'quebec', nom: 'Québec', couleur: '--sa-1' },
    { cle: 'montreal', nom: 'Île de Montréal', couleur: '--sa-2' },
  ];

  function rendre(S) {
    const A = S.annees, a0 = A[0], aN = A[A.length - 1];
    const hausse = (a, k) => (a[k] / a0[k] - 1) * 100;
    document.getElementById('saaqPeriode').textContent = a0.an + ' à ' + aN.an;
    document.getElementById('saaqMessage').innerHTML =
      '<p class="tr-gros"><b>' + nb(aN.quebec - a0.quebec) + ' autos de plus</b> au Québec en ' + (aN.an - a0.an) + ' ans (' + pctS(hausse(aN, 'quebec')) + '), dont ' +
      nb(aN.montreal - a0.montreal) + ' sur l’île de Montréal (' + pctS(hausse(aN, 'montreal')) + ').</p>';

    document.getElementById('saaqTableau').innerHTML =
      '<table class="pe-table"><thead><tr><th scope="col">Année</th><th scope="col">Québec</th><th scope="col">Île de Montréal</th></tr></thead><tbody>' +
      A.map(a => '<tr><th scope="row">' + a.an + '</th><td>' + nb(a.quebec) + '</td><td>' + nb(a.montreal) + '</td></tr>').join('') + '</tbody></table>';
    document.getElementById('saaqNote').innerHTML =
      'Automobiles et camions légers « de promenade » (classe PAU), autorisés à circuler au 31 décembre, selon la résidence du propriétaire ; ' +
      'sans les véhicules d’entreprise, taxis, camions lourds et motos. Île de Montréal : région administrative 06. ' +
      'Source : <a href="' + S.source_url + '" target="_blank" rel="noopener">SAAQ, Véhicules en circulation</a> (Données Québec), un fichier par année.';

    const encre = css('--ink-500') || '#5b6b62', grille = css('--hairline') || 'rgba(0,0,0,.08)', texte = css('--ink-700') || '#33413a';
    const etiquettes = {   // étiquette directe au bout de chaque ligne
      id: 'etiquettes',
      afterDatasetsDraw(c) {
        const ctx = c.ctx; ctx.save(); ctx.font = '600 12px Inter, sans-serif'; ctx.fillStyle = texte; ctx.textBaseline = 'middle';
        c.data.datasets.forEach((d, i) => {
          const p = c.getDatasetMeta(i).data.at(-1); if (!p) return;
          ctx.fillText((etroit() ? '' : d.label + ' ') + pctS(d.data.at(-1)), p.x + 8, p.y);
        });
        ctx.restore();
      },
    };
    new Chart(document.getElementById('saaqGraph'), {
      type: 'line',
      data: {
        labels: A.map(a => a.an),
        datasets: SERIES.map(s => ({
          label: s.nom, data: A.map(a => +hausse(a, s.cle).toFixed(2)), brut: A.map(a => a[s.cle]),
          borderColor: css(s.couleur), backgroundColor: css(s.couleur), borderWidth: 2,
          pointRadius: 0, pointHoverRadius: 5, pointHitRadius: 12, tension: 0,
        })),
      },
      options: {
        responsive: true, maintainAspectRatio: false, animation: false,
        layout: { padding: { right: etroit() ? 62 : 150, top: 8 } },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', align: 'start', labels: { color: texte, boxWidth: 14, boxHeight: 2, font: { family: 'Inter', size: 12 } } },
          tooltip: {
            callbacks: {
              label: ctx => ' ' + ctx.dataset.label + ' : ' + nb(ctx.dataset.brut[ctx.dataIndex]) + ' autos (' + pctS(ctx.parsed.y) + ')',
            },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: encre, font: { family: 'Inter', size: 11 }, maxRotation: 0, autoSkip: true } },
          y: { beginAtZero: true, grid: { color: grille }, border: { display: false },
               ticks: { color: encre, font: { family: 'Inter', size: 11 }, callback: v => (v > 0 ? '+' : '') + v + ' %' } },
        },
      },
      plugins: [etiquettes],
    });
  }

  fetch('data/saaq.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('data/saaq.json : HTTP ' + r.status); return r.json(); })
    .then(rendre)
    .catch(err => { console.error(err); document.getElementById('saaqMessage').innerHTML = '<p class="sim-vide">Données non chargées (' + err.message + ').</p>'; });
})();
