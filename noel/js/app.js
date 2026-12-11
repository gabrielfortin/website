(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const toile = $("toile"), ctx = toile.getContext("2d");
  const cache = document.createElement("canvas"), cctx = cache.getContext("2d");
  const lent = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const S = window.Scene;
  const LIEUX = {
    tout: { texte: (matchMedia("(pointer: coarse)").matches ? "Touche" : "Clique sur") + " un point de la carte pour te promener dans la rue." },
    montroyal: { x: -60, y: -166, l: 125, texte: "Les lumières multicolores de la SDC Mont-Royal." },
    saintdenis: { x: -444, y: 225, l: 110, texte: "Les lumières dans les arbres de la SDC Saint-Denis." },
    saintlaurent: { x: -948, y: 300, l: 100, texte: "La Main décorée pour les fêtes." },
    marche: { x: 378, y: 429, l: 90, h: 160, texte: "Noël dans le parc et son marché de Noël, avenue Calixa-Lavallée." },
    patinoire: { x: 170, y: 735, l: 170, texte: "On patine sur l'étang du parc La Fontaine." },
    laurier: { x: -1180, y: -768, l: 125, texte: "La SDC Laurier Ouest décorée pour les fêtes." },
    duluth: { x: -1283, y: 489, l: 125, texte: "Des installations de Noël entre Parc et de l'Esplanade, puis des sapins de Saint-Laurent à Saint-Hubert." },
    carre: { x: -548, y: 1100, l: 84, texte: "On patine autour de la fontaine du square Saint-Louis." },
  };
  const v = { x: 0, y: 0, s: 0.2, w: 0, h: 0 };
  const ICI = document.currentScript.src;
  let enRue = false, rue = null, descenteT = 0;
  let dpr = 1, min = 0.1, cv = null, aRefaire = 0, dernierFond = 0, pause = lent, t = 0, avant = 0, allume = lent ? 1 : 0, vol = null, pret = false, qualite = 1, lentes = 0, sale = true, lieu = "tout";
  const MAX = 8, MARGE = 1.36;
  const HAUT = 76;
  let BAS = 142;
  const borne = (x, a, b) => Math.max(a, Math.min(b, x));
  const flocons = Array.from({ length: 150 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.8, v: 0.02 + Math.random() * 0.045, p: Math.random() * 7 }));

  function mesurer() {
    const r = toile.getBoundingClientRect();
    v.w = r.width; v.h = r.height; BAS = $("lieux").offsetHeight + 92; dpr = Math.min(2, devicePixelRatio || 1);
    toile.width = Math.round(v.w * dpr); toile.height = Math.round(v.h * dpr);
    cv = null; sale = true;
    if (pret) { const e = S.emprise(); min = Math.min((v.w - 20) / (e[2] - e[0]), Math.max(160, v.h - HAUT - BAS) / ((e[3] - e[1]) * S.T)); }
  }
  function vueDe(nom) {
    const e = S.emprise();
    if (nom === "tout") return { x: (e[0] + e[2]) / 2, y: (e[1] + e[3]) / 2 + (BAS - HAUT) / 2 / min / S.T, s: min };
    const q = LIEUX[nom];
    const s = borne(Math.min(Math.min(v.w, 720, (v.h - 200) * 1.1) / q.l, q.h ? (v.h - 133 - BAS) / q.h : 9), 1.5, 7);
    return { x: q.x, y: q.y + ((BAS - HAUT) / 2 + 12) / s / S.T, s };
  }
  function depart() {
    if (v.w > v.h) return vueDe("tout");
    return { x: -120, y: 290, s: Math.max(min, v.w / 1500) };
  }
  function borner() {
    const e = S.emprise();
    v.s = borne(v.s, min, MAX); v.x = borne(v.x, e[0], e[2]); v.y = borne(v.y, e[1], e[3]); sale = true;
  }
  function voler(b, duree = 2200) {
    sale = true;
    if (lent) { Object.assign(v, b); vol = null; borner(); return; }
    vol = { a: { x: v.x, y: v.y, s: v.s }, b, t: 0, d: duree };
  }
  function pasVol(dt) {
    vol.t += dt * 1000;
    const p = Math.min(1, vol.t / vol.d), e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2, { a, b } = vol;
    const loin = Math.hypot(b.x - a.x, b.y - a.y) * Math.min(a.s, b.s) > v.w * 0.8 ? 0.5 : 0;
    v.s = Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * e - Math.sin(Math.PI * e) * loin);
    v.x = a.x + (b.x - a.x) * e; v.y = a.y + (b.y - a.y) * e; sale = true;
    if (p === 1) vol = null;
  }

  function refaireFond(now) {
    const w = v.w * MARGE, h = v.h * MARGE, d = Math.min(dpr, Math.sqrt(11e6 / (w * h)));
    const lw = Math.round(w * d), lh = Math.round(h * d);
    if (cache.width !== lw || cache.height !== lh) { cache.width = lw; cache.height = lh; }
    cctx.setTransform(1, 0, 0, 1, 0, 0); cctx.globalAlpha = 1; cctx.globalCompositeOperation = "source-over";
    cctx.clearRect(0, 0, lw, lh);
    cctx.setTransform(d, 0, 0, d, 0, 0);
    cv = { x: v.x, y: v.y, s: v.s, w, h };
    S.fond(cctx, cv); dernierFond = now;
  }
  function poserFond(now) {
    const bouge = !cv || cv.x !== v.x || cv.y !== v.y || cv.s !== v.s;
    if (bouge) {
      const k = cv ? v.s / cv.s : 0, dx = cv ? Math.abs(v.x - cv.x) * v.s : 0, dy = cv ? Math.abs(v.y - cv.y) * v.s * S.T : 0;
      const trou = !cv || (cv.w * k) / 2 - dx < v.w / 2 || (cv.h * k) / 2 - dy < v.h / 2;
      if (!cv || (trou && now - dernierFond > 160) || (Math.abs(k - 1) > 0.002 && now > aRefaire && !vol) || k > 1.6) refaireFond(now);
    }
    const k = v.s / cv.s, w = cv.w * k, h = cv.h * k;
    ctx.fillStyle = "#070b1a"; ctx.fillRect(0, 0, v.w, v.h);
    ctx.drawImage(cache, v.w / 2 + (cv.x - v.x) * v.s - w / 2, v.h / 2 + (cv.y - v.y) * v.s * S.T - h / 2, w, h);
  }

  function neige(c, w, h, k) {
    c.fillStyle = "#fff";
    for (const f of flocons) { c.globalAlpha = 0.25 + f.r * 0.22; c.beginPath(); c.arc(((f.x + Math.sin(t * 0.5 + f.p) * 0.015 + 1) % 1) * w, ((f.y + t * f.v) % 1) * h, f.r * k, 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }
  function traineau(c, w, h, k) {
    const p = ((t + 12) % 42) / 13;
    if (p > 1) return;
    const u = k * borne(w / 420, 1, 1.9), x = -130 * u + p * (w + 260 * u), y = h * (0.3 - 0.1 * Math.sin(p * Math.PI)) + Math.sin(t * 2) * 4 * u;
    c.save(); c.translate(x, y); c.rotate(-0.1 + p * 0.2); c.scale(u, u); c.lineCap = "round";
    for (let i = 0; i < 16; i++) { c.globalAlpha = (1 - i / 16) * 0.8; c.fillStyle = i % 2 ? "#ffe9a8" : "#fff"; c.beginPath(); c.arc(-26 - i * 7, 6 + Math.sin(t * 5 + i) * 5, 1.5 - i * 0.07, 0, 7); c.fill(); }
    c.globalAlpha = 1; c.strokeStyle = "#e9c46a"; c.lineWidth = 1; c.beginPath(); c.moveTo(14, 2); c.lineTo(84, -2); c.stroke();
    c.lineWidth = 2; c.beginPath(); c.moveTo(-20, 13); c.lineTo(14, 13); c.quadraticCurveTo(22, 12, 20, 5); c.stroke();
    c.fillStyle = "#c4202c"; c.beginPath(); c.moveTo(-20, -6); c.quadraticCurveTo(-18, 9, -8, 10); c.lineTo(12, 10); c.quadraticCurveTo(17, 4, 15, -1); c.lineTo(2, 1); c.lineTo(-12, 0); c.fill();
    c.fillStyle = "#7a4c2f"; c.beginPath(); c.arc(-11, -5, 7, 0, 7); c.fill();
    c.fillStyle = "#e02b38"; c.beginPath(); c.ellipse(3, -5, 5, 6.5, 0, 0, 7); c.fill();
    c.fillStyle = "#f0c3a0"; c.beginPath(); c.arc(4, -13, 3.2, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(5, -10.6, 3, 0, 3.3); c.fill();
    c.fillStyle = "#e02b38"; c.beginPath(); c.moveTo(0.6, -14); c.lineTo(7.2, -14.6); c.lineTo(-2, -20); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(-2, -20, 1.5, 0, 7); c.fill();
    for (let i = 0; i < 4; i++) {
      const rx = 34 + i * 16, ry = Math.sin(t * 8 + i) * 1.6 - i * 0.6, q = Math.sin(t * 10 + i * 1.4) * 3;
      c.fillStyle = c.strokeStyle = "#a8744a"; c.lineWidth = 1.4; c.beginPath(); c.ellipse(rx, ry, 6, 3, -0.1, 0, 7); c.fill();
      c.beginPath(); c.moveTo(rx - 4, ry + 2); c.lineTo(rx - 5 - q, ry + 9); c.moveTo(rx + 4, ry + 2); c.lineTo(rx + 6 + q, ry + 8); c.moveTo(rx + 5, ry - 1); c.lineTo(rx + 8, ry - 6); c.stroke();
      c.beginPath(); c.ellipse(rx + 9.4, ry - 6.6, 2.7, 1.7, 0.3, 0, 7); c.fill();
      c.strokeStyle = "#e7d3b5"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(rx + 8, ry - 8); c.lineTo(rx + 6, ry - 13); c.moveTo(rx + 7, ry - 10.5); c.lineTo(rx + 9.5, ry - 13); c.stroke();
      if (i === 3) { c.fillStyle = "#ff2b2b"; c.shadowColor = "#ff2b2b"; c.shadowBlur = 10; c.beginPath(); c.arc(rx + 12.4, ry - 6, 1.5, 0, 7); c.fill(); c.shadowBlur = 0; }
    }
    c.restore();
  }

  function image(now) {
    requestAnimationFrame(image);
    if (!pret || document.hidden || enRue) { avant = now; return; }
    const brut = (now - avant) / 1000, dt = Math.min(0.05, brut); avant = now;
    if (vol) pasVol(dt);
    if (!pause) {
      t += dt; if (allume < 1) allume = Math.min(1, allume + dt / 3.6);
      S.avancer(dt); sale = true;
      lentes = brut > 0.03 && brut < 0.3 ? lentes + 1 : Math.max(0, lentes - 1);
      if (lentes > 50 && qualite > 0.45) { qualite -= 0.2; lentes = 0; if (dpr > 1.5) { const g = qualite; mesurer(); dpr = 1.5; toile.width = v.w * dpr; toile.height = v.h * dpr; qualite = g; } }
    }
    if (!sale) return;
    sale = false;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    poserFond(now);
    S.vivant(ctx, v, t, allume, qualite);
    S.noms(ctx, v);
    neige(ctx, v.w, v.h, 1);
    if (!lent) traineau(ctx, v.w, v.h, 1);
    if (cv.s !== v.s || vol) sale = true;
  }

  const doigts = new Map();
  let ecart = 0;
  const gele = () => { vol = null; aRefaire = performance.now() + 140; };
  function zoomer(k, px, py) {
    gele();
    const s = borne(v.s * k, min, MAX), r = 1 / v.s - 1 / s;
    v.x += (px - v.w / 2) * r; v.y += ((py - v.h / 2) * r) / S.T; v.s = s; borner(); libre();
  }
  function libre() { if (lieu) { lieu = ""; marquer(); } }
  let tape = null;
  toile.addEventListener("pointerdown", (e) => { clearTimeout(descenteT); tape = doigts.size ? null : [e.clientX, e.clientY]; toile.setPointerCapture(e.pointerId); doigts.set(e.pointerId, [e.clientX, e.clientY]); ecart = 0; gele(); toile.classList.add("tire"); });
  toile.addEventListener("pointermove", (e) => {
    const a = doigts.get(e.pointerId);
    if (!a || !pret) return;
    const n = doigts.size, dx = (e.clientX - a[0]) / n, dy = (e.clientY - a[1]) / n;
    doigts.set(e.pointerId, [e.clientX, e.clientY]);
    v.x -= dx / v.s; v.y -= dy / v.s / S.T; borner();
    if (Math.abs(dx) + Math.abs(dy) > 1) libre();
    if (n === 2) {
      const [p, q] = [...doigts.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (ecart) zoomer(d / ecart, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
      ecart = d;
    }
  });
  toile.addEventListener("pointerup", (e) => {
    if (!tape || !pret || doigts.size > 1 || Math.hypot(e.clientX - tape[0], e.clientY - tape[1]) > 8) return;
    const r = toile.getBoundingClientRect();
    if (S.fermer(e.clientX - r.left, e.clientY - r.top, t, pause)) { $("legende").textContent = ""; sale = true; return; }
    const wx = v.x + (e.clientX - r.left - v.w / 2) / v.s, wy = v.y + (e.clientY - r.top - v.h / 2) / v.s / S.T;
    const texte = S.ouvrir(wx, wy, pause ? t - 1.2 : t, v.s);
    if (texte) { $("legende").textContent = texte; sale = true; } else descenteT = setTimeout(() => descendre(wx, wy), 320);
  });
  for (const n of ["pointerup", "pointercancel"]) toile.addEventListener(n, (e) => { doigts.delete(e.pointerId); ecart = 0; if (!doigts.size) toile.classList.remove("tire"); });
  toile.addEventListener("wheel", (e) => { e.preventDefault(); if (pret) zoomer(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), e.clientX, e.clientY); }, { passive: false });
  toile.addEventListener("dblclick", (e) => { if (pret) zoomer(1.8, e.clientX, e.clientY); });
  toile.addEventListener("keydown", (e) => {
    const p = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (e.key === "Enter") descendre(v.x, v.y);
    else if (p) { v.x += (p[0] * 70) / v.s; v.y += (p[1] * 70) / v.s; borner(); libre(); } else if (e.key === "+" || e.key === "=") zoomer(1.3, v.w / 2, v.h / 2); else if (e.key === "-") zoomer(1 / 1.3, v.w / 2, v.h / 2); else return;
    e.preventDefault();
  });
  $("plus").addEventListener("click", () => zoomer(1.5, v.w / 2, v.h / 2));
  $("moins").addEventListener("click", () => zoomer(1 / 1.5, v.w / 2, v.h / 2));

  function descendre(x, y) {
    if (!pret || enRue || $("descente").textContent) return;
    vol = null; $("descente").textContent = "On descend dans la rue…";
    import(new URL("rue.js?v=1.2.10", ICI).href).then((m) => new Promise((ok) => setTimeout(() => ok(m), 30))).then((m) => {
      rue ??= m.creer(S, { canvas: $("rue"), pause: () => pause, lent, sortir: remonter });
      enRue = true; document.body.classList.add("en-rue"); $("descente").textContent = "";
      rue.entrer(x, y);
    }).catch(() => { $("descente").textContent = ""; $("legende").textContent = "La vue de rue n'a pas pu s'ouvrir sur cet appareil."; });
  }
  function remonter(p) {
    enRue = false; document.body.classList.remove("en-rue");
    v.x = p.x; v.y = p.y; v.s = Math.max(v.s, 2.4); borner(); cv = null; sale = true; lieu = ""; marquer();
    toile.focus({ preventScroll: true });
  }

  function marquer() {
    document.querySelectorAll("[data-lieu]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lieu === lieu)));
    $("legende").textContent = LIEUX[lieu]?.texte || "";
  }
  $("lieux").addEventListener("click", (e) => {
    const b = e.target.closest("[data-lieu]");
    if (!b || !pret) return;
    lieu = b.dataset.lieu; marquer(); voler(vueDe(lieu));
    b.scrollIntoView({ behavior: lent ? "auto" : "smooth", inline: "center", block: "nearest" });
  });
  function direPause() { $("pause").setAttribute("aria-label", pause ? "Animer la scène" : "Mettre en pause"); $("pause").classList.toggle("arret", pause); }
  $("pause").addEventListener("click", () => { pause = !pause; allume = 1; direPause(); });

  const fenetre = $("carte"), rendu = $("rendu"), r2 = rendu.getContext("2d");
  const W = 1080, H = 1350, decor = document.createElement("canvas"), d2 = decor.getContext("2d");
  function dessinerDecor(vue) {
    const k = 2.4, q = { ...vue, w: W / k, h: H / k };
    decor.width = W; decor.height = H;
    d2.setTransform(k, 0, 0, k, 0, 0); S.fond(d2, q); S.vivant(d2, q, t, 1, 1);
    d2.setTransform(1, 0, 0, 1, 0, 0); neige(d2, W, H, 2.4);
  }
  function dessinerCarte() {
    rendu.width = W; rendu.height = H; r2.drawImage(decor, 0, 0);
    let g = r2.createLinearGradient(0, 0, 0, 430); g.addColorStop(0, "rgba(7,11,26,.94)"); g.addColorStop(0.6, "rgba(7,11,26,.66)"); g.addColorStop(1, "rgba(7,11,26,0)"); r2.fillStyle = g; r2.fillRect(0, 0, W, 430);
    g = r2.createLinearGradient(0, H - 260, 0, H); g.addColorStop(0, "rgba(7,11,26,0)"); g.addColorStop(0.7, "rgba(7,11,26,.88)"); r2.fillStyle = g; r2.fillRect(0, H - 260, W, 260);
    r2.strokeStyle = "#ffe2a8"; r2.lineWidth = 3; r2.strokeRect(34, 34, W - 68, H - 68);
    r2.textAlign = "center"; r2.textBaseline = "alphabetic"; r2.fillStyle = "#fff7e4"; r2.font = "700 104px Poppins, sans-serif"; r2.fillText("Joyeuses fêtes", W / 2, 170);
    r2.fillStyle = "#ffd98f"; r2.font = "600 54px Poppins, sans-serif"; r2.fillText("du Plateau-Mont-Royal", W / 2, 248);
    const de = $("de").value.trim();
    r2.fillStyle = "#fff7e4"; let f = 46;
    if (de) { do { r2.font = `600 ${f}px Poppins, sans-serif`; f -= 2; } while (r2.measureText(de).width > W - 160 && f > 20); r2.fillText(de, W / 2, H - 112); }
    if (/\./.test(location.hostname) && !/^[\d.]+$/.test(location.hostname)) { r2.fillStyle = "#c9d4f2"; r2.font = "500 26px Inter, sans-serif"; r2.fillText(location.host + location.pathname.replace(/\/(index\.html)?$/, ""), W / 2, H - 62); }
    rendu.setAttribute("aria-label", `Carte de vœux : Joyeuses fêtes du Plateau-Mont-Royal${de ? ", " + de : ""}`);
  }
  $("ouvrir-carte").addEventListener("click", () => {
    if (!pret) return;
    vol = null; dessinerDecor({ x: v.x, y: v.y, s: Math.max(v.s * Math.min(1, 450 / Math.min(v.w, 900)), 0.28) });
    $("statut").textContent = ""; dessinerCarte(); fenetre.showModal();
  });
  $("de").addEventListener("input", dessinerCarte);
  $("fermer-carte").addEventListener("click", () => fenetre.close());
  fenetre.addEventListener("click", (e) => { if (e.target === fenetre) fenetre.close(); });
  const blob = () => new Promise((ok) => rendu.toBlob(ok, "image/png"));
  async function telecharger() {
    const a = document.createElement("a"); a.href = URL.createObjectURL(await blob()); a.download = "joyeuses-fetes-du-plateau.png"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000); $("statut").textContent = "Carte téléchargée.";
  }
  $("telecharger").addEventListener("click", telecharger);
  $("partager").addEventListener("click", async () => {
    const f = new File([await blob()], "joyeuses-fetes-du-plateau.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [f] })) navigator.share({ files: [f] }).catch(() => {}); else telecharger();
  });

  addEventListener("resize", () => { mesurer(); if (pret) borner(); });
  direPause(); mesurer(); requestAnimationFrame(image);
  Promise.all([fetch("data/plateau.json").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }), document.fonts ? Promise.all([document.fonts.load("600 16px Poppins"), document.fonts.load("700 16px Poppins")]) : 0]).then(([d]) => {
    S.preparer(d); pret = true; mesurer(); Object.assign(v, vueDe("tout")); marquer();
    document.body.classList.add("pret"); voler(depart(), 3600);
  }).catch(() => { $("attente").textContent = "La carte n'a pas pu se charger. Recharge la page pour réessayer."; });
})();
