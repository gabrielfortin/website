/* Fenêtre « Méthodologie détaillée ». Chaque bouton [data-methodo] dit quelles sections montrer :
   un ou plusieurs id séparés par des espaces (seulement ces sections), ou « tout » (introduction, sommaire et
   toutes les sections). Un bouton dans une autre fenêtre ferme celle-ci d'abord. */
(function () {
  'use strict';
  const overlay = document.getElementById('methodoOverlay');
  const panneau = overlay.querySelector('.gf-info-panel');
  const sections = [...overlay.querySelectorAll('.tr-methodo-section')];
  const generaux = [overlay.querySelector('#methodoTitre + p'), overlay.querySelector('.tr-methodo-sommaire')];
  let retour = null;
  function ouvrir(choix, bouton) {
    document.querySelectorAll('.gf-info-overlay.open').forEach(o => { if (o !== overlay) o.classList.remove('open'); });
    const tout = choix === 'tout', ids = tout ? [] : choix.split(/\s+/);
    sections.forEach(s => { s.hidden = !tout && !ids.includes(s.id); });
    generaux.forEach(el => { if (el) el.hidden = !tout; });
    retour = bouton;
    overlay.classList.add('open');
    panneau.scrollTop = 0;
    document.getElementById('methodoClose').focus({ preventScroll: true });
  }
  function fermer() { overlay.classList.remove('open'); if (retour) retour.focus({ preventScroll: true }); }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-methodo]');
    if (b) { e.preventDefault(); ouvrir(b.dataset.methodo, b); }
  });
  overlay.querySelectorAll('.tr-methodo-sommaire a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); const c = document.getElementById(a.getAttribute('href').slice(1)); if (c) panneau.scrollTop = c.offsetTop - 12;
  }));
  document.getElementById('methodoClose').addEventListener('click', fermer);
  overlay.addEventListener('click', e => { if (e.target === overlay) fermer(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && overlay.classList.contains('open')) fermer(); });
})();
