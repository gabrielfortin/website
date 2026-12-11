window.Scene = (() => {
  "use strict";
  const T = 0.78, Z = 0.52, TAU = Math.PI * 2;
  const MULTI = ["#ff3b3b", "#35e06a", "#3f8dff", "#ffd23f", "#ff8a2b", "#ff5fc4"];
  const DORES = ["#ffc95c", "#ffe2a6", "#ffb53d"];
  const CHAUD = "#ffc070", FROID = "#9ccbff", AMBRE = "#ffab2e";
  const MANTEAUX = ["#e2483d", "#2fa36b", "#3f7de0", "#f0b429", "#b565d9", "#f07f3c", "#e8e4da", "#27b3b3"];
  const LOGO = new Image();
  LOGO.src = "img/metro.webp";
  const MURS = ["#4a2f35", "#553a38", "#3d3440", "#5a4038", "#3b3a4c", "#4b3a33"];

  let D, bat, arbres, murets, velos = [], patineurs = [], pietons = [], convois = [], bus = [], files = [], skieurs = [], pistesSki = [], marches, sapins = [], decors = [], etang, carre, feux, cadeaux, autos = [], boutons = [], metros, kiosqueGodin, godin = [], places = [];

  function alea(g) {
    return () => {
      g = (g + 0x6d2b79f5) | 0;
      let t = Math.imul(g ^ (g >>> 15), 1 | g);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hash = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

  const halos = new Map();
  function halo(couleur) {
    let c = halos.get(couleur);
    if (c) return c;
    c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "#fff"); g.addColorStop(0.07, couleur); g.addColorStop(0.26, couleur + "cc"); g.addColorStop(0.36, couleur + "40"); g.addColorStop(0.6, couleur + "14"); g.addColorStop(1, couleur + "00");
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    halos.set(couleur, c);
    return c;
  }
  const globes = new Map();
  function globe(couleur) {
    let c = globes.get(couleur);
    if (c) return c;
    c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 10, 32, 32, 32);
    g.addColorStop(0, couleur + "88"); g.addColorStop(0.4, couleur + "30"); g.addColorStop(1, couleur + "00");
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const b = x.createRadialGradient(29, 28, 1, 32, 32, 14);
    b.addColorStop(0, "#fffdf6"); b.addColorStop(0.45, couleur === CHAUD ? "#ffe3b3" : "#dcecff"); b.addColorStop(1, couleur);
    x.fillStyle = b; x.beginPath(); x.arc(32, 32, 14, 0, TAU); x.fill();
    globes.set(couleur, c);
    return c;
  }
  const lueurs = new Map();
  function lueur(couleur) {
    let c = lueurs.get(couleur);
    if (c) return c;
    c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, couleur + "70"); g.addColorStop(0.4, couleur + "2e"); g.addColorStop(1, couleur + "00");
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    lueurs.set(couleur, c);
    return c;
  }

  function boite(p, d = 0) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
    for (let i = d; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); e = Math.max(e, p[i + 1]); }
    return [a, b, c, e];
  }
  function dedans(x, y, p) {
    let r = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) r = !r;
    }
    return r;
  }
  function ligne(p) {
    const cum = [0];
    for (let i = 2; i < p.length; i += 2) cum.push(cum.at(-1) + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]));
    return { p, cum, n: cum.at(-1) };
  }
  function sur(l, d, dec) {
    let i = 1;
    while (i < l.cum.length - 1 && l.cum[i] < d) i++;
    const a = l.cum[i - 1], n = l.cum[i] - a || 1, t = (d - a) / n, k = 2 * (i - 1), p = l.p;
    const ux = (p[k + 2] - p[k]) / n, uy = (p[k + 3] - p[k + 1]) / n;
    return { x: p[k] + ux * n * t - uy * dec, y: p[k + 1] + uy * n * t + ux * dec, ux, uy };
  }

  function preparer(donnees) {
    D = donnees;
    const r = alea(24);
    bat = D.batiments.map((b, i) => {
      const bb = boite(b, 1), a = (bb[2] - bb[0]) * (bb[3] - bb[1]);
      const h = b[0] || (a < 70 ? 4 : 7.5 + hash(i) * 3.5 + (a > 900 ? 3 : 0));
      return { p: b, bb, h, m: Math.floor(hash(i + 7) * MURS.length), i };
    });
    const eau = Object.fromEntries(D.eau.map((e) => [e.nom, e.p]));
    etang = eau.patinoire;
    const f = boite(eau.fontaine);
    carre = { x: (f[0] + f[2]) / 2, y: (f[1] + f[3]) / 2, a: 27, b: 17 };
    marches = [
      { nom: "Noël dans le parc", x: 378, e: 16, y: 345, n: 9, sapin: 522, h: 30, foule: 58 },
      { nom: "Marché du parc Lahaie", x: -910, e: 17, y: -738, n: 5, sapin: -644, h: 20, foule: 28 },
    ];
    for (const m of marches) m.bb = [m.x - 33, m.y - 20, m.x + 33, m.sapin + 18];

    const boucle = (q) => {
      const n = q.length, out = [];
      for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) {
        const t = k / 8, [a, b, c, d] = [q[(i + n - 1) % n], q[i], q[(i + 1) % n], q[(i + 2) % n]];
        for (const e of [0, 1]) out.push(0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3));
      }
      out.push(out[0], out[1]);
      return out;
    };
    pistesSki = [
      boucle([[450, 390], [530, 380], [612, 400], [606, 500], [618, 610], [600, 720], [545, 660], [470, 715], [448, 600], [480, 490]]),
      boucle([[-1350, -105], [-1280, -118], [-1215, -95], [-1208, 40], [-1235, 140], [-1208, 225], [-1290, 238], [-1355, 215], [-1325, 100], [-1358, 0]]),
      boucle([[-1350, 310], [-1270, 300], [-1210, 320], [-1215, 440], [-1290, 430], [-1352, 448]]),
    ];
    const surPiste = (x, y) => pistesSki.some((p) => { for (let i = 0; i < p.length; i += 2) if (Math.hypot(p[i] - x, p[i + 1] - y) < 8) return true; return false; });

    arbres = [];
    const libre = (x, y) => {
      for (const e of D.eau) if (dedans(x, y, e.p)) return false;
      if (marches.some((m) => x > m.bb[0] && x < m.bb[2] && y > m.bb[1] && y < m.bb[3])) return false;
      if (x > -1380 && x < -1180 && y > 474 && y < 512) return false;
      if (Math.abs(x - D.places.piscine[0]) < 17 && Math.abs(y - D.places.piscine[1]) < 15) return false;
      if (surPiste(x, y)) return false;
      return ((x - carre.x) / 33) ** 2 + ((y - carre.y) / 22) ** 2 > 1;
    };
    for (const q of D.parcs) {
      const b = boite(q.p), n = Math.min(900, ((b[2] - b[0]) * (b[3] - b[1])) / 330);
      for (let k = 0; k < n; k++) {
        const x = b[0] + r() * (b[2] - b[0]), y = b[1] + r() * (b[3] - b[1]);
        if (dedans(x, y, q.p) && libre(x, y)) arbres.push({ x, y, h: 7 + r() * 5, c: r() < 0.36, i: arbres.length });
      }
    }
    const tri = (a, b) => a.y - b.y;
    arbres.sort(tri);

    const inter = boite(D.contour);
    murets = D.rues.map((q) => ({ c: q[0], p: q, bb: boite(q, 1) })).filter((q) => q.bb[2] > inter[0]);

    const pistes = { "Saint-Denis": [[6.4, 1], [-6.4, -1]], Rachel: [[1.3, 1], [-1.3, -1]], Laurier: [[3.4, 1], [-3.4, -1]], "Saint-Urbain": [[6.25, 1]], Fullum: [[3.6, 1], [-3.6, -1]], Cherrier: [[1.3, 1], [-1.3, -1]], "Parc-La Fontaine": [[1.3, 1], [-1.3, -1]], Berri: [[-0.9, 1], [0.9, 1]], Papineau: [[1.3, 1], [-1.3, -1]], Pins: [[5, 1], [-5, -1]], University: [[-6.3, 1], [-4.7, -1]], Bernard: [[3.2, 1], [-3.2, -1]], "Saint-Laurent nord": [[6.8, 1], [5.2, -1]], Milton: [[1.5, 1], [-1.5, -1]], Hutchison: [[1.5, 1], [-1.5, -1]], Clark: [[0.6, 1]], "Pins ouest": [[2, 1], [-2, -1]], "Marie-Anne": [[1.5, 1], [-1.5, -1]], Gilford: [[1.5, 1], [-1.5, -1]], Mentana: [[-0.6, -1]], "Saint-André": [[0.6, 1]], Villeneuve: [[1.5, 1], [-1.5, -1]] };
    for (const [nom, sens] of Object.entries(pistes)) for (const q of D.pistes[nom] || []) {
      const l = ligne(q.c);
      for (const [dec, s] of sens) {
        const n = Math.max(1, Math.round(l.n / (nom === "Saint-Denis" ? 48 : nom === "Papineau" ? 30 : nom === "Milton" || nom === "Hutchison" || nom === "Clark" || nom === "Pins ouest" || nom === "Marie-Anne" || nom === "Gilford" || nom === "Mentana" || nom === "Saint-André" || nom === "Villeneuve" ? 50 : nom === "Berri" ? 34 : nom === "Cherrier" || nom === "Parc-La Fontaine" ? 46 : 60)));
        for (let k = 0; k < n; k++) velos.push({ l, dec, s, d: ((k + r() * 0.8) / n) * l.n, v: 8 + r() * 5, m: MANTEAUX[Math.floor(r() * 8)], t: MANTEAUX[Math.floor(r() * 8)], f: r() * 9, cargo: r() < 0.14 });
      }
    }

    for (const [nom, c] of [["montroyal", 5.2], ["saintdenis", 9], ["saintlaurent", 6.5], ["laurier", 5]]) {
      const l = ligne(D.axes[nom][0]);
      for (let k = 0; k < l.n / 26; k++) pietons.push({ l, dec: (r() < 0.5 ? -1 : 1) * (c + r() * 1.6), s: r() < 0.5 ? -1 : 1, d: r() * l.n, v: 1.4 + r() * 1.2, m: MANTEAUX[Math.floor(r() * 8)], t: MANTEAUX[Math.floor(r() * 8)], f: r() * 9 });
    }

    const routes = { ...D.parcours, montroyal: D.axes.montroyal[0], saintdenis: D.axes.saintdenis[0], saintlaurent: D.axes.saintlaurent[0] };
    for (const [nom, c] of Object.entries(routes)) {
      const l = ligne(c), n = Math.max(1, Math.round(l.n / 1100));
      for (let k = 0; k < n; k++) convois.push({ l, nom, s: nom === "saintlaurent" ? (c[1] > c.at(-1) ? 1 : -1) : k % 2 ? -1 : 1, d: ((k + r() * 0.6) / n) * l.n, v: 7 + r() * 2, dec: nom === "saintdenis" ? 2.6 : 2.2, tr: nom === "Sherbrooke" || nom === "Saint-Joseph" || k % 3 === 0 });
    }

    const nord = (c) => (c.at(-1) < c[1] ? 1 : -1);
    for (const [no, nom, c, sens, n] of [["97", "montroyal", D.axes.montroyal[0], 0, 8], ["55", "saintlaurent", D.axes.saintlaurent[0], nord(D.axes.saintlaurent[0]), 5], ["55", "sainturbain", D.axes.sainturbain[0], -nord(D.axes.sainturbain[0]), 5], ["80", "Parc", D.parcours.Parc, 0, 8], ["24", "Sherbrooke", D.parcours.Sherbrooke, 0, 8], ["", "Saint-Joseph", D.parcours["Saint-Joseph"], 0, 6], ["45", "Papineau", D.parcours.Papineau, 0, 4]]) {
      const l = ligne(c);
      for (let k = 0; k < n; k++) bus.push({ no, nom, l, s: sens || (k % 2 ? -1 : 1), d: ((k + 0.5) / n) * l.n, v: 13, dec: nom === "sainturbain" ? 2.25 : nom === "saintlaurent" ? 1.7 : sens ? 0 : nom === "montroyal" ? 2.9 : nom === "Saint-Joseph" ? 4.4 : 3.6, attente: 0, parcouru: r() * 260 });
    }
    const CARROSSERIES = ["#c9ced8", "#2b2f3a", "#8e1f2a", "#2f5d9e", "#e8e8ea", "#5b6a4a", "#9aa3b2", "#b5652b"];
    const voies = { Parc: 3.6, "Saint-Joseph": 4.4, Papineau: 3.6, "De Lorimier": 3.2, Sherbrooke: 3.6, "Saint-Denis": 3 };
    for (const [n, c] of Object.entries(D.autos)) { const nom = "auto " + n, dec = voies[n] || 2.6; {
      const l = ligne(c), n = Math.max(1, Math.round(l.n / 260));
      for (let k = 0; k < n * 2; k++) autos.push({ nom, l, s: k % 2 ? -1 : 1, d: ((Math.floor(k / 2) + r() * 0.8) / n) * l.n, v: 9 + r() * 3, dec, auto: 1, c: CARROSSERIES[Math.floor(r() * CARROSSERIES.length)] });
    } }
    const groupes = new Map();
    for (const v of [...bus, ...convois, ...autos]) { const c = v.nom + v.s; if (!groupes.has(c)) groupes.set(c, []); groupes.get(c).push(v); }
    files = [...groupes.values()].filter((g) => g.length > 1);

    pistesSki.forEach((p, i) => {
      const l = ligne(p), n = Math.round(l.n / 42);
      for (let k = 0; k < n; k++) skieurs.push({ l, s: i % 2 ? -1 : 1, d: ((k + r() * 0.7) / n) * l.n, v: 3.6 + r() * 2.2, dec: r() < 0.5 ? -1.1 : 1.1, m: MANTEAUX[Math.floor(r() * 8)], t: MANTEAUX[Math.floor(r() * 8)], f: r() * 9 });
    });

    const pts = [], b = boite(etang);
    while (pts.length < 160) {
      const x = b[0] + r() * (b[2] - b[0]), y = b[1] + r() * (b[3] - b[1]);
      if (dedans(x, y, etang) && [0, 1, 2, 3, 4, 5].every((k) => dedans(x + 7 * Math.cos(k), y + 7 * Math.sin(k), etang))) pts.push([x, y]);
    }
    const voit = (x, y, q) => { for (let k = 1; k < 12; k++) if (!dedans(x + ((q[0] - x) * k) / 12, y + ((q[1] - y) * k) / 12, etang)) return false; return true; };
    for (let k = 0; k < 62; k++) {
      const q = pts[k];
      patineurs.push({ x: q[0], y: q[1], a: r() * TAU, v: 3.5 + r() * 3.5, but: q, pts, voit, m: MANTEAUX[Math.floor(r() * 8)], t: MANTEAUX[Math.floor(r() * 8)], f: r() * 9 });
    }
    for (let k = 0; k < 16; k++) patineurs.push({ rond: 0.62 + r() * 0.3, a: r() * TAU, v: 3 + r() * 2.5, x: 0, y: 0, m: MANTEAUX[Math.floor(r() * 8)], t: MANTEAUX[Math.floor(r() * 8)], f: r() * 9 });

    for (const m of marches) {
      m.kiosques = [];
      for (let k = 0; k < m.n; k++) for (const c of [-1, 1]) m.kiosques.push({ x: m.x + c * m.e, y: m.y + k * 18, cote: c, i: m.kiosques.length, c: ["#b3262e", "#1f7a4d", "#c98a1b"][(k + (c > 0 ? 1 : 0)) % 3] });
      m.gens = Array.from({ length: m.foule }, () => ({ x: m.x + (r() - 0.5) * 12, y: m.y - 6 + r() * (m.n * 18 + 2), f: r() * 9, r: 1 + r() * 2, v: 0.15 + r() * 0.25, m: MANTEAUX[Math.floor(r() * 8)], t: MANTEAUX[Math.floor(r() * 8)] }));
    }

    const ld = ligne(D.parcours.Duluth), croise = D.rues.filter((q) => { const z = boite(q, 1); return z[2] - z[0] < 25 && z[3] - z[1] > 25 && z[1] < 492 && z[3] > 484; }).map((q) => q[1]);
    for (let d = 8; d < ld.n; d += 13) for (const c of [-6.2, 6.2]) {
      const q = sur(ld, d, c);
      if (q.x > -938 && q.x < -226 && croise.every((x) => Math.abs(x - q.x) > 9)) sapins.push({ x: q.x, y: q.y, h: 10, i: sapins.length });
    }
    for (let x = -1362, k = 0; x < -1192; x += 17, k++) for (const c of [0, 1]) decors.push({ x: x + c * 8, y: 489 + (c ? 11 : -9), t: ["arche", "cadeau", "renne", "boule", "etoile"][(k + c * 2) % 5], i: k * 2 + c });
    for (let k = 0; k < 46; k++) pietons.push({ l: ld, dec: (r() < 0.5 ? -1 : 1) * (3 + r() * 2), s: r() < 0.5 ? -1 : 1, d: r() * ld.n * 0.8, v: 1.3 + r(), m: MANTEAUX[Math.floor(r() * 8)], t: MANTEAUX[Math.floor(r() * 8)], f: r() * 9 });

    const P = D.places, enfant = () => ({ f: r() * 9, m: MANTEAUX[Math.floor(r() * 8)], t: MANTEAUX[Math.floor(r() * 8)] });
    cadeaux = [{ x: P.piscine[0], y: P.piscine[1], L: 24, W: 18, H: 11, texte: ["La future piscine Baldwin", "en construction"] }, { x: P.fullum[0], y: P.fullum[1], L: 9, W: 15, H: 7, texte: ["Une nouvelle piste cyclable sur Fullum", "aménagée en 2027"] }, { x: P.laurier[0], y: P.laurier[1], L: 15, W: 9, H: 7, texte: ["Laurier Est, de Saint-Hubert à Brébeuf", "réaménagée en 2027"] }];
    metros = P.metros.map(([x, y]) => ({ x, y }));
    kiosqueGodin = { x: P.kiosque[0], y: P.kiosque[1], c: "#b3262e", i: 0, cote: -1 };
    const ruban = (l, w, m) => { const a = [], b = []; for (const d of [m, ...l.cum.filter((d) => d > m && d < l.n - m), l.n - m]) { const g = sur(l, d, w / 2), e = sur(l, d, -w / 2); a.push(g.x, g.y); b.unshift(e.x, e.y); } return [...a, ...b]; };
    for (const [cle, sol, bord, objet, m] of [["pointerolles", "#2f7d4f", "#6fbf86", "fort", 5], ["angecornu", "#2c5cb4", "#7aa6f2", "champignon", 11]]) {
      const l = ligne(P[cle]), poly = ruban(l, 9, m), dans = (f) => m + 3 + f * (l.n - 2 * m - 6), q = { l, dans, poly, bb: boite(poly), sol, bord, objets: [], enfants: [], boules: [] };
      const n = objet === "fort" ? 1 : 5;
      for (let k = 0; k < n; k++) { const a = sur(l, dans((k + 0.5) / n), (objet === "fort" ? 0 : (k % 2 ? 1 : -1) * 2.4)); q.objets.push({ t: objet, x: a.x, y: a.y, h: 4 + r() * 3, r: 2.4 + r() * 1.4, k }); }
      if (objet === "champignon") { const a = sur(l, l.n * 0.62, 0.4); q.objets.push({ t: "bonhomme", x: a.x, y: a.y }); }
      for (let k = 0; k < (objet === "fort" ? 4 : 3); k++) {
        const d = dans((k + 0.25 + r() * 0.4) / 4), a = sur(l, d, -3.2), b = sur(l, d + (r() - 0.5) * 6, 3.2), ga = { x: a.x, y: a.y, ...enfant() }, gb = { x: b.x, y: b.y, ...enfant() };
        q.enfants.push(ga, gb); q.boules.push({ a: ga, b: gb, ph: r() * 2, v: 0.55 + r() * 0.3 });
      }
      for (const o of q.objets) if (o.t !== "bonhomme") { const a = { x: o.x + 2.6, y: o.y + 1.5, ...enfant(), pelle: 1 }; q.enfants.push(a); }
      places.push(q);
    }
    const [gx, gy] = P.metros[0], [kx, ky] = P.kiosque;
    for (let k = 0; k < 22; k++) godin.push({ x: gx - 36 + r() * 44, y: gy + 3 + r() * 15, r: 0.3 + r() * 0.6, v: 0.1 + r() * 0.15, ...enfant() });
    for (let k = 0; k < 6; k++) { const a = r() * TAU; godin.push({ x: kx + Math.cos(a) * 9, y: ky + 5 + Math.abs(Math.sin(a)) * 4, r: 0.3, v: 0.1 + r() * 0.1, ...enfant() }); }

    feux = [];
    const rang = (nom, cle) => { const a = D.decor[cle]; for (let i = 0; i < a.length; i += 2) feux.push({ t: nom, x: a[i], y: a[i + 1], i: i / 2, n: a.length / 2 }); };
    rang("multi", "montroyal"); rang("dore", "laurier"); rang("boules", "saintdenis"); rang("fils", "saintlaurent");
    feux.sort(tri);
    avancer(0.01);
  }

  function avancer(dt) {
    for (const v of velos) { v.d += v.s * v.v * dt; if (v.d < 0) v.d += v.l.n; if (v.d > v.l.n) v.d -= v.l.n; v.f += dt * 9; }
    for (const v of pietons) { v.d += v.s * v.v * dt; if (v.d < 0) v.d += v.l.n; if (v.d > v.l.n) v.d -= v.l.n; v.f += dt * 7; }
    for (const g of files) for (const v of g) v.bloque = g.some((a) => { if (a === v) return false; const e = (((a.d - v.d) * v.s) % v.l.n + v.l.n) % v.l.n; return e > 0 && e < (v.auto ? 16 : 40); });
    for (const b of bus) {
      if (b.attente > 0) { b.attente -= dt; continue; }
      if (b.bloque) continue;
      const p = b.v * dt;
      b.d += b.s * p; b.parcouru += p;
      if (b.d < 0) b.d += b.l.n; if (b.d > b.l.n) b.d -= b.l.n;
      if (b.parcouru > 260) { b.parcouru = 0; b.attente = 3.5; }
    }
    for (const v of autos) { if (v.bloque) continue; v.d += v.s * v.v * dt; if (v.d < 0) v.d += v.l.n; if (v.d > v.l.n) v.d -= v.l.n; }
    for (const v of convois) { if (v.bloque) continue; v.d += v.s * v.v * dt; if (v.d < 0) v.d += v.l.n; if (v.d > v.l.n) v.d -= v.l.n; }
    for (const v of skieurs) { v.d += v.s * v.v * dt; if (v.d < 0) v.d += v.l.n; if (v.d > v.l.n) v.d -= v.l.n; v.f += dt * 4.5; }
    for (const m of marches) for (const g of m.gens) g.f += dt * g.v;
    for (const g of godin) g.f += dt * g.v;
    for (const q of places) for (const g of q.enfants) g.f += dt * (g.pelle ? 3 : 1.2);
    for (const p of patineurs) {
      p.f += dt * 4;
      if (p.rond) {
        p.a += (dt * p.v) / (carre.a * p.rond);
        p.x = carre.x + Math.cos(p.a) * carre.a * p.rond; p.y = carre.y + Math.sin(p.a) * carre.b * (p.rond + 0.04);
        p.dx = -Math.sin(p.a);
        continue;
      }
      if (Math.hypot(p.but[0] - p.x, p.but[1] - p.y) < 5) {
        for (let k = 0; k < 12; k++) { const q = p.pts[Math.floor(Math.random() * p.pts.length)]; if (p.voit(p.x, p.y, q)) { p.but = q; break; } }
      }
      let e = Math.atan2(p.but[1] - p.y, p.but[0] - p.x) - p.a;
      e = Math.atan2(Math.sin(e), Math.cos(e));
      p.a += e * Math.min(1, dt * 1.8);
      const nx = p.x + Math.cos(p.a) * p.v * dt, ny = p.y + Math.sin(p.a) * p.v * dt;
      if (dedans(nx, ny, etang)) { p.x = nx; p.y = ny; } else p.a = Math.atan2(p.but[1] - p.y, p.but[0] - p.x);
      p.dx = Math.cos(p.a);
    }
  }

  function outils(ctx, v) {
    const s = v.s, ox = v.w / 2 - v.x * s, oy = v.h / 2 - v.y * s * T;
    const X = (x) => x * s + ox, Y = (y, z = 0) => y * s * T + oy - z * s * Z;
    const m = 30, x0 = v.x - v.w / 2 / s - m, x1 = v.x + v.w / 2 / s + m, y0 = v.y - v.h / 2 / s / T - m, y1 = v.y + v.h / 2 / s / T + m + 30;
    const vu = (b) => b[2] > x0 && b[0] < x1 && b[3] > y0 && b[1] < y1;
    const voit = (x, y) => x > x0 && x < x1 && y > y0 && y < y1;
    const trace = (p, d = 0, z = 0) => { ctx.moveTo(X(p[d]), Y(p[d + 1], z)); for (let i = d + 2; i < p.length; i += 2) ctx.lineTo(X(p[i]), Y(p[i + 1], z)); };
    const bloc = (cx, cy, l, w, h, ux, uy, dessus, cote, z0 = 0) => {
      const a = l / 2, b = w / 2, p = [cx + ux * a - uy * b, cy + uy * a + ux * b, cx - ux * a - uy * b, cy - uy * a + ux * b, cx - ux * a + uy * b, cy - uy * a - ux * b, cx + ux * a + uy * b, cy + uy * a - ux * b];
      ctx.fillStyle = cote; ctx.beginPath();
      for (let i = 0; i < 8; i += 2) {
        const j = (i + 2) % 8;
        if (p[j] < p[i]) { ctx.moveTo(X(p[i]), Y(p[i + 1], z0)); ctx.lineTo(X(p[j]), Y(p[j + 1], z0)); ctx.lineTo(X(p[j]), Y(p[j + 1], z0 + h)); ctx.lineTo(X(p[i]), Y(p[i + 1], z0 + h)); ctx.closePath(); }
      }
      ctx.fill(); ctx.fillStyle = dessus; ctx.beginPath(); trace(p, 0, z0 + h); ctx.closePath(); ctx.fill();
    };
    return { s, X, Y, vu, voit, trace, bloc };
  }

  function fond(ctx, v) {
    const o = outils(ctx, v), { s, X, Y, vu, voit, trace, bloc } = o;
    ctx.fillStyle = "#070b1a"; ctx.fillRect(0, 0, v.w, v.h);
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.beginPath(); trace(D.contour); ctx.closePath();
    ctx.strokeStyle = "rgba(79,111,196,.055)";
    for (let k = 14; k > 0; k--) { ctx.lineWidth = k * 6; ctx.stroke(); }
    ctx.fillStyle = "#26335a"; ctx.fill();

    ctx.fillStyle = "#3d4d7d"; ctx.beginPath();
    for (const q of D.parcs) if (vu(boite(q.p))) { trace(q.p); ctx.closePath(); }
    ctx.fill();
    if (s > 0.25) {
      ctx.strokeStyle = "#2b3763"; ctx.lineWidth = Math.max(0.6, 2.4 * s); ctx.beginPath();
      for (const q of D.sentiers) trace(q);
      ctx.stroke();
    }

    if (s > 0.2) for (const p of pistesSki) {
      ctx.beginPath(); trace(p);
      ctx.strokeStyle = "#6678ad"; ctx.lineWidth = Math.max(0.8, 5 * s); ctx.stroke();
      if (s > 0.8) for (const d of [-1.5, -0.7, 0.7, 1.5]) {
        const l = ligne(p); ctx.beginPath();
        for (let i = 0; i < l.cum.length; i++) { const a = sur(l, l.cum[i], d); if (i) ctx.lineTo(X(a.x), Y(a.y)); else ctx.moveTo(X(a.x), Y(a.y)); }
        ctx.strokeStyle = "#a9b9e4"; ctx.lineWidth = Math.max(0.5, 0.25 * s); ctx.stroke();
      }
    }

    const larg = (c) => (c >= 6 ? 15 : c === 5 ? 12 : c === 0 ? 8.5 : 5);
    for (const [coul, plus] of [["#51629a", 4], ["#161d38", 0]]) {
      if (plus && s < 0.3) continue;
      for (const g of [0, 1, 5, 6]) {
        ctx.beginPath();
        for (const q of murets) if ((q.c >= 6 ? 6 : q.c === 5 ? 5 : q.c === 0 ? 0 : 1) === g && vu(q.bb)) trace(q.p, 1);
        ctx.strokeStyle = coul; ctx.lineWidth = Math.max(0.7, (larg(g) + plus) * s); ctx.stroke();
      }
    }

    for (const [nom, l, decs] of [["Saint-Denis", 2.4, [6.4, -6.4]], ["Rachel", 4, [0]], ["Laurier", 1.9, [3.4, -3.4]], ["Saint-Urbain", 2.5, [6.25]], ["Fullum", 2.2, [3.6, -3.6]], ["Cherrier", 4, [0]], ["Parc-La Fontaine", 4, [0]], ["Berri", 4, [0]], ["Papineau", 4, [0]], ["Pins", 2.4, [5, -5]], ["University", 4, [-5.5]], ["Bernard", 1.9, [3.2, -3.2]], ["Saint-Laurent nord", 4, [6]]]) {
      for (const q of D.pistes[nom] || []) for (const d of decs) {
        const li = ligne(q.c), n = q.c.length / 2;
        ctx.beginPath();
        for (let i = 0; i < n; i++) { const a = sur(li, li.cum[i], d); if (i) ctx.lineTo(X(a.x), Y(a.y)); else ctx.moveTo(X(a.x), Y(a.y)); }
        ctx.strokeStyle = "#2d6f78"; ctx.lineWidth = Math.max(0.9, l * s); ctx.stroke();
      }
    }

    for (const e of D.eau) {
      if (e.nom === "fontaine") continue;
      ctx.beginPath(); trace(e.p); ctx.closePath();
      ctx.fillStyle = e.nom === "patinoire" ? "#a9cdf0" : "#6d8fc4"; ctx.fill();
      ctx.strokeStyle = "#dbe9ff"; ctx.lineWidth = Math.max(0.6, 1.6 * s); ctx.stroke();
    }
    for (const q of places) if (vu(q.bb)) {
      ctx.beginPath(); trace(q.poly); ctx.closePath(); ctx.fillStyle = q.sol; ctx.fill();
      ctx.strokeStyle = q.bord; ctx.lineWidth = Math.max(0.6, 0.8 * s); ctx.stroke();
      if (s > 0.6) { ctx.fillStyle = "rgba(238,244,255,.55)"; for (let k = 0; k < 40; k++) { const a = sur(q.l, q.dans(hash(k + q.l.n)), (hash(k * 3.1 + q.l.n) - 0.5) * 8); ctx.beginPath(); ctx.ellipse(X(a.x), Y(a.y), (0.6 + hash(k * 7.7) * 1.2) * s, (0.4 + hash(k * 5.3) * 0.6) * s * T, 0, 0, TAU); ctx.fill(); } }
    }
    ctx.fillStyle = "#a9cdf0"; ctx.strokeStyle = "#dbe9ff"; ctx.beginPath(); ctx.ellipse(X(carre.x), Y(carre.y), carre.a * s, carre.b * s * T, 0, 0, TAU); ctx.fill(); ctx.stroke();

    if (s < 0.42) {
      ctx.fillStyle = "#5a6a9c"; ctx.beginPath();
      for (const b of bat) if (vu(b.bb)) { trace(b.p, 1); ctx.closePath(); }
      ctx.fill();
      ctx.fillStyle = "#ffca7a"; const t = Math.max(0.7, 2.4 * s);
      for (const b of bat) if (hash(b.i + 3) < 0.2 && vu(b.bb)) ctx.fillRect(X((b.bb[0] + b.bb[2]) / 2), Y(b.bb[3]), t, t);
    } else for (const b of bat) if (vu(b.bb)) batiment(ctx, o, b);

    if (s > 0.2) for (const a of arbres) if (voit(a.x, a.y)) arbre(ctx, o, a);
    if (s > 0.35) {
      ctx.strokeStyle = "#1d1a2b"; ctx.lineWidth = Math.max(0.5, 0.45 * s); ctx.beginPath();
      for (const f of feux) if (f.t !== "fils" && voit(f.x, f.y)) {
        const x = X(f.x), y = Y(f.y);
        ctx.moveTo(x, y); ctx.lineTo(x, Y(f.y, 7));
        for (const [a, h, k] of [[-2.6, 8.5, 3.5], [2.6, 8.8, 3.8], [-1.6, 10.5, 5.4], [1.5, 10.8, 5.8]]) { ctx.moveTo(x, Y(f.y, k)); ctx.lineTo(X(f.x + a), Y(f.y, h)); }
      }
      ctx.stroke();
    }
    if (s > 0.3) {
      if (voit(carre.x, carre.y)) {
        ctx.fillStyle = "#8d97b5"; ctx.beginPath(); ctx.ellipse(X(carre.x), Y(carre.y), 9 * s, 6.5 * s * T, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = "#e6eefc"; ctx.beginPath(); ctx.ellipse(X(carre.x), Y(carre.y, 1.4), 7.8 * s, 5.5 * s * T, 0, 0, TAU); ctx.fill();
        bloc(carre.x, carre.y, 2, 2, 6, 1, 0, "#dfe8fb", "#7f8cae");
      }
    }
  }

  function batiment(ctx, { s, X, Y, trace }, b) {
    const p = b.p, n = p.length, h = b.h;
    ctx.fillStyle = MURS[b.m]; ctx.beginPath();
    for (let i = 1; i < n; i += 2) {
      const j = i + 2 < n ? i + 2 : 1;
      if (p[j] < p[i]) { ctx.moveTo(X(p[i]), Y(p[i + 1])); ctx.lineTo(X(p[j]), Y(p[j + 1])); ctx.lineTo(X(p[j]), Y(p[j + 1], h)); ctx.lineTo(X(p[i]), Y(p[i + 1], h)); ctx.closePath(); }
    }
    ctx.fill();
    const et = Math.max(1, Math.floor(h / 3.3));
    for (let i = 1; i < n; i += 2) {
      const j = i + 2 < n ? i + 2 : 1, dx = p[i] - p[j], dy = p[i + 1] - p[j + 1];
      if (dx < 2.5) continue;
      const k = Math.max(1, Math.floor(dx / 3));
      for (let a = 0; a < k; a++) for (let e = 0; e < et; e++) {
        const q = hash(b.i * 3.7 + i * 1.3 + a * 7.1 + e * 2.9);
        if (q > 0.5) continue;
        const t = (a + 0.5) / k;
        ctx.fillStyle = q < 0.04 ? "#8fd0ff" : q < 0.28 ? "#ffc766" : "#d98f45";
        ctx.fillRect(X(p[j] + dx * t - 0.55), Y(p[j + 1] + dy * t, e * 3.3 + 2.7), Math.max(0.6, 1.1 * s), Math.max(0.6, 1.7 * s * Z));
      }
    }
    ctx.fillStyle = b.i % 3 ? "#7584b4" : "#8291bf"; ctx.beginPath(); trace(p, 1, h); ctx.closePath(); ctx.fill();
    if (s > 0.8) { ctx.strokeStyle = "#a8b6dd"; ctx.lineWidth = Math.max(0.5, 0.3 * s); ctx.stroke(); }
  }

  function arbre(ctx, { s, X, Y }, a) {
    const x = X(a.x), y = Y(a.y), h = a.h * s * 0.85;
    if (s < 0.42) { ctx.fillStyle = a.c ? "#1d3b45" : "#2a3560"; ctx.beginPath(); ctx.arc(x, y - h / 2, Math.max(0.6, 2 * s), 0, TAU); ctx.fill(); return; }
    if (a.c) {
      const l = h * 0.36;
      for (const [k, c] of [[0, "#17383a"], [0.3, "#1e4645"], [0.58, "#295753"]]) {
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - l * (1 - k * 0.8), y - h * k); ctx.lineTo(x + l * (1 - k * 0.8), y - h * k); ctx.lineTo(x, y - h * (k + 0.48)); ctx.fill();
      }
      ctx.fillStyle = "#e3ecff"; ctx.beginPath(); ctx.moveTo(x - l * 0.2, y - h * 0.86); ctx.lineTo(x + l * 0.2, y - h * 0.86); ctx.lineTo(x, y - h * 1.07); ctx.fill();
    } else {
      ctx.strokeStyle = "#1f2442"; ctx.lineWidth = Math.max(0.5, 0.4 * s); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h * 0.7);
      for (const [dx, b, t] of [[-0.3, 0.35, 0.8], [0.3, 0.4, 0.85], [-0.16, 0.6, 1], [0.18, 0.62, 1.02]]) { ctx.moveTo(x, y - h * b); ctx.lineTo(x + h * dx, y - h * t); }
      ctx.stroke();
    }
  }

  function sapin(ctx, { s, X, Y }, wx, wy, hm) {
    const x = X(wx), y = Y(wy), h = hm * s * 0.9, l = h * 0.34;
    ctx.fillStyle = "#3a2419"; ctx.fillRect(x - h * 0.03, y - h * 0.05, h * 0.06, h * 0.08);
    for (let k = 0; k < 5; k++) {
      const b = k * 0.17, w = l * (1 - k * 0.185);
      ctx.fillStyle = k % 2 ? "#1c5a41" : "#174b38"; ctx.beginPath(); ctx.moveTo(x - w, y - h * (b + 0.04)); ctx.quadraticCurveTo(x, y - h * (b - 0.02), x + w, y - h * (b + 0.04)); ctx.lineTo(x, y - h * (b + 0.34)); ctx.fill();
    }
  }

  function kiosque(ctx, { s, X, Y, bloc }, k) {
    bloc(k.x, k.y, 12, 7, 9, 1, 0, "#5b3a27", "#85532f");
    ctx.fillStyle = "#ffd488"; ctx.fillRect(X(k.x - 4.6), Y(k.y + 3.5, 7.6), 9.2 * s, 4.4 * s * Z);
    ctx.fillStyle = "#a33b2f"; for (let i = 0; i < 4; i++) ctx.fillRect(X(k.x - 3.6 + i * 2.1), Y(k.y + 3.5, 4.6), 1 * s, 1.4 * s * Z);
    ctx.fillStyle = k.c; ctx.beginPath(); ctx.moveTo(X(k.x - 7.2), Y(k.y + 4.6, 9)); ctx.lineTo(X(k.x + 7.2), Y(k.y + 4.6, 9)); ctx.lineTo(X(k.x + 5.6), Y(k.y - 1, 14)); ctx.lineTo(X(k.x - 5.6), Y(k.y - 1, 14)); ctx.fill();
    ctx.fillStyle = "#d5e0fa"; ctx.beginPath(); ctx.moveTo(X(k.x - 6.4), Y(k.y + 1.9, 11.4)); ctx.quadraticCurveTo(X(k.x - 3), Y(k.y + 3.6, 10), X(k.x), Y(k.y + 1.9, 11.4)); ctx.quadraticCurveTo(X(k.x + 3), Y(k.y + 3.6, 10), X(k.x + 6.4), Y(k.y + 1.9, 11.4)); ctx.lineTo(X(k.x + 5.6), Y(k.y - 1, 14)); ctx.lineTo(X(k.x - 5.6), Y(k.y - 1, 14)); ctx.fill();
  }

  function bonhomme(ctx, x, y, u, p, pas) {
    ctx.strokeStyle = "#151728"; ctx.lineWidth = Math.max(0.5, u * 0.22); ctx.beginPath();
    ctx.moveTo(x, y - u * 0.8); ctx.lineTo(x - u * 0.28 * pas, y); ctx.moveTo(x, y - u * 0.8); ctx.lineTo(x + u * 0.28 * pas, y); ctx.stroke();
    ctx.fillStyle = p.m; ctx.beginPath(); ctx.ellipse(x, y - u * 1.1, u * 0.34, u * 0.52, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "#e9b994"; ctx.beginPath(); ctx.arc(x, y - u * 1.78, u * 0.25, 0, TAU); ctx.fill();
    ctx.fillStyle = p.t; ctx.beginPath(); ctx.arc(x, y - u * 1.85, u * 0.27, Math.PI, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - u * 2.15, u * 0.1, 0, TAU); ctx.fill();
  }

  function skieur(ctx, x, y, u, p, ux, uy) {
    const b = Math.sin(p.f), g = ux >= 0 ? 1 : -1;
    ctx.strokeStyle = "#ffe08a"; ctx.lineWidth = Math.max(0.6, u * 0.13); ctx.beginPath();
    for (const c of [-1, 1]) { const ox = x + c * b * u * 0.35 * ux - uy * c * u * 0.2, oy = y + c * b * u * 0.35 * uy * T + ux * c * u * 0.14; ctx.moveTo(ox - ux * u * 0.95, oy - uy * u * 0.95 * T); ctx.lineTo(ox + ux * u * 0.95, oy + uy * u * 0.95 * T); }
    ctx.stroke();
    ctx.strokeStyle = "#e6ecfa"; ctx.lineWidth = Math.max(0.4, u * 0.07); ctx.beginPath();
    for (const c of [-1, 1]) { const mx = x + c * u * 0.42 + g * b * c * u * 0.3 * Math.abs(ux), my = y - u * 1.15; ctx.moveTo(mx, my); ctx.lineTo(mx - ux * u * 0.55, y - uy * u * 0.4 * T); }
    ctx.stroke();
    bonhomme(ctx, x, y, u, p, b * 0.9);
    ctx.strokeStyle = p.m; ctx.lineWidth = u * 0.15; ctx.beginPath();
    for (const c of [-1, 1]) { ctx.moveTo(x, y - u * 1.42); ctx.lineTo(x + c * u * 0.42 + g * b * c * u * 0.3 * Math.abs(ux), y - u * 1.15); }
    ctx.stroke();
  }

  function cycliste(ctx, x, y, u, p, ux, uy) {
    ctx.lineWidth = Math.max(0.5, u * 0.11);
    if (Math.abs(ux) > 0.5) {
      const g = ux > 0 ? 1 : -1, e = p.cargo ? 1.25 : 0.62;
      ctx.strokeStyle = "#dfe6f5"; ctx.beginPath(); ctx.arc(x - u * 0.62 * g, y - u * 0.38, u * 0.38, 0, TAU); ctx.moveTo(x + u * e * g + u * 0.38, y - u * 0.38); ctx.arc(x + u * e * g, y - u * 0.38, u * 0.38, 0, TAU); ctx.stroke();
      ctx.strokeStyle = p.t; ctx.beginPath(); ctx.moveTo(x - u * 0.62 * g, y - u * 0.38); ctx.lineTo(x - u * 0.15 * g, y - u * 1); ctx.lineTo(x + u * 0.42 * g, y - u * 0.95); ctx.lineTo(x + u * e * g, y - u * 0.38); ctx.stroke();
      if (p.cargo) { ctx.fillStyle = "#c8323a"; ctx.fillRect(x + (g > 0 ? u * 0.45 : -u * 1.15), y - u * 0.98, u * 0.7, u * 0.5); ctx.fillStyle = "#ffd23f"; ctx.fillRect(x + (g > 0 ? u * 0.75 : -u * 0.85), y - u * 0.98, u * 0.12, u * 0.5); }
      ctx.strokeStyle = "#151728"; ctx.lineWidth = u * 0.17; const c = Math.sin(p.f) * u * 0.16;
      ctx.beginPath(); ctx.moveTo(x - u * 0.15 * g, y - u * 1.05); ctx.lineTo(x + u * 0.1 * g + c, y - u * 0.3); ctx.stroke();
      ctx.strokeStyle = p.m; ctx.lineWidth = u * 0.4; ctx.beginPath(); ctx.moveTo(x - u * 0.12 * g, y - u * 1.15); ctx.lineTo(x + u * 0.12 * g, y - u * 1.65); ctx.stroke();
      ctx.lineWidth = u * 0.14; ctx.beginPath(); ctx.moveTo(x + u * 0.1 * g, y - u * 1.55); ctx.lineTo(x + u * 0.45 * g, y - u * 1.08); ctx.stroke();
      x += u * 0.2 * g;
    } else {
      ctx.strokeStyle = "#dfe6f5"; ctx.lineWidth = Math.max(0.5, u * 0.16); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - u * 0.8); ctx.stroke();
      ctx.strokeStyle = "#151728"; ctx.lineWidth = u * 0.17; const c = Math.sin(p.f) * u * 0.14;
      ctx.beginPath(); ctx.moveTo(x - u * 0.17, y - u * 1); ctx.lineTo(x - u * 0.2, y - u * 0.3 + c); ctx.moveTo(x + u * 0.17, y - u * 1); ctx.lineTo(x + u * 0.2, y - u * 0.3 - c); ctx.stroke();
      if (p.cargo) { ctx.fillStyle = "#c8323a"; ctx.fillRect(x - u * 0.36, y - u * 0.85, u * 0.72, u * 0.5); }
      ctx.fillStyle = p.m; ctx.beginPath(); ctx.ellipse(x, y - u * 1.35, u * 0.33, u * 0.48, 0, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = uy < -0.5 ? p.t : "#e9b994"; ctx.beginPath(); ctx.arc(x, y - u * 2, u * 0.24, 0, TAU); ctx.fill();
    ctx.fillStyle = p.t; ctx.beginPath(); ctx.arc(x, y - u * 2.05, u * 0.28, Math.PI, TAU); ctx.fill();
  }

  function vivant(ctx, v, t, allume, q = 1) {
    const o = outils(ctx, v), { s, X, Y, vu, voit, bloc } = o;
    const g = (c, x, y, r) => ctx.drawImage(halo(c), x - r, y - r, r * 2, r * 2);
    const l = (c, x, y, r) => ctx.drawImage(lueur(c), x - r, y - r, r * 2, r * 2);
    const eclat = [];
    ctx.lineCap = ctx.lineJoin = "round";

    ctx.globalCompositeOperation = "lighter";
    for (const f of feux) {
      const on = Math.min(1, Math.max(0, allume * 1.4 - (f.i / f.n)) * 5);
      if (!on || !voit(f.x, f.y)) continue;
      if ((s < 0.3 || q < 0.9) && f.i % 2) continue;
      ctx.globalAlpha = on * (f.t === "boules" ? 0.42 : 0.62);
      l(f.t === "multi" ? MULTI[f.i % 6] : f.t === "dore" ? CHAUD : f.t === "boules" ? (f.i % 4 < 2 ? CHAUD : FROID) : "#fff0d2", X(f.x), Y(f.y), Math.max(4, 13 * s));
    }
    ctx.globalAlpha = Math.min(1, allume * 2) * 0.62;
    for (const m of marches) if (vu(m.bb)) { for (let y = m.y; y < m.sapin; y += 34) l(CHAUD, X(m.x), Y(y), 42 * s); l("#ff9a4a", X(m.x), Y(m.sapin), 46 * s); }
    for (const q of decors) if (voit(q.x, q.y)) l(q.i % 2 ? CHAUD : MULTI[q.i % 6], X(q.x), Y(q.y), 13 * s);
    for (const q of sapins) if (q.i % 2 && voit(q.x, q.y)) l(MULTI[q.i % 6], X(q.x), Y(q.y), 10 * s);
    if (voit(carre.x, carre.y)) l(CHAUD, X(carre.x), Y(carre.y), 48 * s);
    if (voit(kiosqueGodin.x, kiosqueGodin.y)) l(CHAUD, X(kiosqueGodin.x), Y(kiosqueGodin.y), 30 * s);
    const [mx, my] = D.places.macadam;
    if (voit(mx, my)) { ctx.globalAlpha = Math.min(1, allume * 2) * (0.5 + 0.15 * Math.sin(t * 1.7)); l(MULTI[Math.floor(t / 2) % 6], X(mx), Y(my), 34 * s); l("#ffd23f", X(mx), Y(my), 22 * s); ctx.globalAlpha = Math.min(1, allume * 2) * 0.62; }
    for (const q of places) if (vu(q.bb)) for (const o of q.objets) if (o.t === "champignon") l("#4f8dff", X(o.x), Y(o.y), 12 * s);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";

    const u = Math.max(1.5, 2.1 * s), petits = s < 0.5;
    const acteurs = [];
    for (const c of convois) {
      const base = sur(c.l, c.d, c.dec * c.s);
      if (!voit(base.x, base.y)) continue;
      acteurs.push({ y: base.y, f: () => deneigeuse(c, base) });
    }
    for (const b of bus) { const p = sur(b.l, b.d, b.dec * b.s); if (voit(p.x, p.y)) acteurs.push({ y: p.y, f: () => autobus(b, p) }); }
    for (const a of autos) { const p = sur(a.l, a.d, a.dec * a.s); if (voit(p.x, p.y)) acteurs.push({ y: p.y, f: () => auto(a, p) }); }
    const auto = (a, p) => {
      const ux = p.ux * a.s, uy = p.uy * a.s, k = s < 0.9 ? 1.9 : 1.6, L = 4.4 * k, W = 2 * k;
      if (s >= 0.3) {
        bloc(p.x, p.y, L, W, 0.9 * k, ux, uy, a.c, a.c);
        bloc(p.x - ux * 0.3 * k, p.y - uy * 0.3 * k, L * 0.55, W * 0.86, 0.6 * k, ux, uy, "#e9eef8", "#1c2438", 0.9 * k);
      }
      eclat.push(["#fff2cf", X(p.x + ux * L * 0.52), Y(p.y + uy * L * 0.52, 0.6), Math.max(1.8, 3.2 * s), 0.7], ["#ff3b3b", X(p.x - ux * L * 0.52), Y(p.y - uy * L * 0.52, 0.7), Math.max(1.2, 1.8 * s), 0.6]);
    };
    const autobus = (b, p) => {
      const ux = p.ux * b.s, uy = p.uy * b.s, k = s < 0.9 ? 1.9 : 1.6, L = 12 * k, W = 2.7 * k;
      if (s >= 0.3) {
        bloc(p.x, p.y, L, W, 1.9 * k, ux, uy, "#0b6bbf", "#0b6bbf");
        bloc(p.x, p.y, L, W, 1.5 * k, ux, uy, "#ffe2a0", "#ffe2a0", 1.9 * k);
        bloc(p.x, p.y, L, W, 0.7 * k, ux, uy, "#f1f5ff", "#1583dd", 3.4 * k);
        ctx.strokeStyle = "#0a3f78"; ctx.lineWidth = Math.max(0.4, 0.3 * s); ctx.beginPath();
        if (Math.abs(ux) > 0.5) for (let i = -4; i <= 4; i++) { const a = (i * L) / 9, e = ((ux > 0 ? 1 : -1) * W) / 2, x = p.x + ux * a - uy * e, y = p.y + uy * a + ux * e; ctx.moveTo(X(x), Y(y, 1.9 * k)); ctx.lineTo(X(x), Y(y, 3.4 * k)); }
        ctx.stroke();
        ctx.fillStyle = "#10131f"; if (Math.abs(ux) > 0.5) for (const i of [-0.3, 0.32]) { const e = ((ux > 0 ? 1 : -1) * W) / 2; ctx.beginPath(); ctx.arc(X(p.x + ux * i * L - uy * e), Y(p.y + uy * i * L + ux * e, 0.4), 0.55 * k * s, 0, TAU); ctx.fill(); }
        if (s > 0.8 && b.no) { ctx.fillStyle = "#0b4f93"; ctx.font = `700 ${2.3 * k * s}px Poppins, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(b.no, X(p.x), Y(p.y, 4.1 * k) + 0.12 * k * s); }
      }
      eclat.push(["#fff2cf", X(p.x + ux * L * 0.54), Y(p.y + uy * L * 0.54, 1.2), Math.max(2.4, 4.5 * s), 0.8], ["#ff3b3b", X(p.x - ux * L * 0.51), Y(p.y - uy * L * 0.51, 1.8), Math.max(1.6, 2.2 * s), b.attente > 0 || b.bloque ? 1 : 0.5]);
      if (s < 0.3) eclat.push(["#3f9dff", X(p.x), Y(p.y, 2), 4, 1]);
    };
    const deneigeuse = (c, b) => {
      const ux = b.ux * c.s, uy = b.uy * c.s, k = s < 0.9 ? 1.9 : 1.6;
      const en = (a, e = 0) => [b.x + ux * a * k - uy * e * k, b.y + uy * a * k + ux * e * k];
      const piece = [];
      if (s >= 0.3) {
        piece.push([...en(5.2), 0.8, 4.2, 1.7, "#ffcf33", "#c98f12"], [...en(3), 2.4, 2.5, 3.2, "#ffa21f", "#c96e0a"], [...en(-0.6), 4.4, 2.6, 2.4, "#eaf1ff", "#b5610c"]);
        if (c.tr) piece.push([...en(-8), 2.2, 2.5, 3, "#4a90e2", "#2c5d9c"], [...en(-12), 5.4, 2.7, 3, "#f3f7ff", "#39445f"]);
        piece.sort((p, r) => p[1] - r[1]);
        for (const p of piece) bloc(p[0], p[1], p[2] * k, p[3] * k, p[4] * k, ux, uy, p[5], p[6]);
        ctx.fillStyle = "#f4f8ff";
        for (let i = 0; i < 9 * q; i++) {
          const a = (t * 1.6 + i / 9 + hash(c.d * 0 + i)) % 1, [px, py] = en(5 - a * 5, 2.4 + a * 5);
          ctx.globalAlpha = (1 - a) * 0.8; ctx.beginPath(); ctx.arc(X(px), Y(py, 3.4 * Math.sin(a * Math.PI)), Math.max(0.5, (0.5 + a * 0.9) * s), 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      const clig = 0.35 + 0.65 * Math.max(0, Math.sin(t * 7 + c.v * 9)), [hx, hy] = en(3), [px, py] = en(9);
      eclat.push([AMBRE, X(hx), Y(hy, 4.6 * k), Math.max(5, 9 * s) * (0.6 + clig * 0.6), clig], ["#fff2cf", X(px), Y(py, 1), Math.max(2, 6 * s), 0.55]);
    };
    if (!petits) for (const p of pietons) { const b = sur(p.l, p.d, p.dec); if (voit(b.x, b.y)) acteurs.push({ y: b.y, f: () => bonhomme(ctx, X(b.x), Y(b.y), u * 0.9, p, Math.sin(p.f)) }); }
    for (const p of velos) {
      const b = sur(p.l, p.d, p.dec);
      if (!voit(b.x, b.y)) continue;
      const ux = b.ux * p.s, uy = b.uy * p.s;
      if (!petits) acteurs.push({ y: b.y, f: () => cycliste(ctx, X(b.x), Y(b.y), u, p, ux, uy) });
      const a = petits ? 0 : u * 0.8;
      eclat.push(["#eaffff", X(b.x) + ux * a, Y(b.y) - (petits ? 0 : u * 0.8) + uy * a * T, petits ? Math.max(2.4, 4 * s) : u * (Math.abs(ux) > 0.5 ? 0.95 : 0.6), uy < -0.5 && !petits ? 0.25 : 0.9]);
      if (!petits) eclat.push(["#ff3b3b", X(b.x) - ux * a, Y(b.y) - u * 0.75 - uy * a * T, u * 0.6, 0.9]);
    }
    for (const p of skieurs) {
      const b = sur(p.l, p.d, p.dec);
      if (voit(b.x, b.y)) acteurs.push({ y: b.y, f: () => {
        if (petits) { ctx.fillStyle = p.m; ctx.beginPath(); ctx.arc(X(b.x), Y(b.y), Math.max(0.8, 1.6 * s), 0, TAU); ctx.fill(); } else skieur(ctx, X(b.x), Y(b.y), u, p, b.ux * p.s, b.uy * p.s);
      } });
    }
    for (const p of patineurs) if (voit(p.x, p.y)) acteurs.push({ y: p.y, f: () => {
      const x = X(p.x), y = Y(p.y);
      if (petits) { ctx.fillStyle = p.m; ctx.beginPath(); ctx.arc(x, y, Math.max(0.8, 1.6 * s), 0, TAU); ctx.fill(); return; }
      ctx.fillStyle = "rgba(40,70,120,.35)"; ctx.beginPath(); ctx.ellipse(x, y, u * 0.5, u * 0.16, 0, 0, TAU); ctx.fill();
      ctx.save(); ctx.translate(x, y); ctx.rotate((p.dx || 0) * 0.16 + Math.sin(p.f) * 0.08);
      bonhomme(ctx, 0, 0, u, p, 0.5 + Math.sin(p.f) * 0.9);
      ctx.strokeStyle = p.m; ctx.lineWidth = u * 0.16; ctx.beginPath(); ctx.moveTo(-u * 0.75, -u * 1.2 - Math.sin(p.f) * u * 0.2); ctx.lineTo(0, -u * 1.4); ctx.lineTo(u * 0.75, -u * 1.2 + Math.sin(p.f) * u * 0.2); ctx.stroke();
      ctx.restore();
    } });
    if (!petits) for (const m of marches) if (vu(m.bb)) for (const p of m.gens) {
      const x = p.x + Math.cos(p.f) * p.r, y = p.y + Math.sin(p.f) * p.r * 3;
      if (voit(x, y)) acteurs.push({ y, f: () => bonhomme(ctx, X(x), Y(y), u * 0.95, p, Math.sin(p.f * 14) * 0.7) });
    }
    for (const m of marches) if (vu(m.bb)) {
      if (s > 0.3) for (const k of m.kiosques) if (voit(k.x, k.y)) acteurs.push({ y: k.y + 3, f: () => kiosque(ctx, o, k) });
      acteurs.push({ y: m.sapin, f: () => sapin(ctx, o, m.x, m.sapin, m.h) });
    }
    for (const q of sapins) if (voit(q.x, q.y)) {
      if (s > 0.3) acteurs.push({ y: q.y, f: () => sapin(ctx, o, q.x, q.y, q.h) });
      const h = q.h * 0.9 * s, n = s < 0.3 ? 1 : s < 1 ? 4 : 14;
      for (let k = 0; k < n; k++) { const b = (k + 0.5) / n; eclat.push([MULTI[(k + q.i) % 6], X(q.x) + Math.sin(k * 2.4) * h * 0.32 * (1 - b), Y(q.y) - h * (0.08 + b * 0.88), Math.max(1.8, 0.95 * s), allume * (0.65 + 0.35 * Math.sin(t * 2 + k * 1.7 + q.i))]); }
      if (s > 0.6) eclat.push(["#ffe36b", X(q.x), Y(q.y) - h * 1.03, 2 * s, allume]);
    }
    for (const q of decors) if (voit(q.x, q.y)) acteurs.push({ y: q.y, f: () => installation(q) });
    for (const m of metros) if (voit(m.x, m.y)) {
      if (s < 0.3) { eclat.push(["#3f8dff", X(m.x), Y(m.y), 4, 1]); continue; }
      acteurs.push({ y: m.y, f: () => metro(X(m.x), Y(m.y)) });
    }
    const metro = (x, y) => {
      const c = 3.4 * s, h = 9 * s;
      ctx.strokeStyle = "#1d1a2b"; ctx.lineWidth = Math.max(0.6, 0.35 * s); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h + c / 2); ctx.stroke();
      if (LOGO.complete && LOGO.naturalWidth) ctx.drawImage(LOGO, x - c / 2, y - h - c / 2, c, c);
      else { ctx.fillStyle = "#0085cb"; ctx.fillRect(x - c / 2, y - h - c / 2, c, c); }
      eclat.push(["#5fa8ff", x, y - h, c * 1.1, 0.35]);
    };
    for (const c of cadeaux) if (voit(c.x, c.y)) {
      if (s < 0.25) eclat.push(["#ff3b3b", X(c.x), Y(c.y), 5, 1]);
      else acteurs.push({ y: c.y + c.W / 2, f: () => cadeau(c) });
    }
    const bulles = [];
    const cadeau = (c) => {
      if (c.ferme != null && t - c.ferme > 0.6) c.o = c.ferme = null;
      const { x, y, L, W, H } = c, n = L / 24, e = c.o == null ? -1 : t - c.o, f = c.ferme == null ? -1 : t - c.ferme;
      bloc(x, y, L, W, H, 1, 0, e < 0 ? "#e04a55" : "#5a1418", "#b3262e");
      if (e >= 0) {
        const m = Math.min(1, e / 0.5), z = H + (f < 0 ? m * m * H * 0.9 + Math.sin(e * 3) * 0.4 * m : (1 - f / 0.6) * H * 0.9);
        ctx.save(); ctx.translate(X(x), Y(y)); ctx.rotate(Math.sin(e * 2.2) * 0.12 * m); ctx.translate(-X(x), -Y(y));
        bloc(x, y, L + 1.2, W + 1.2, 2, 1, 0, "#e04a55", "#c8323a", z);
        ctx.restore();
        ctx.globalCompositeOperation = "lighter";
        for (let k = 0; k < 14; k++) { const a = (e * 0.9 + hash(k * 4.1)) % 1, px = X(x) + (hash(k * 2.3) - 0.5) * L * s * 0.8, py = Y(y, H) - a * 26 * s * Math.max(0.6, n); ctx.globalAlpha = (1 - a) * 0.9; ctx.drawImage(halo(DORES[k % 3]), px - 3 * s, py - 3 * s, 6 * s, 6 * s); }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
        for (let b = 0; b < 6; b++) {
          const tb = e - 0.35 - b * 0.55;
          if (tb < 0 || tb > 1.7) continue;
          const ox = X(x + (hash(b * 7.3) - 0.5) * 50), oy = Y(y, H + 34 + hash(b * 3.1) * 22), c0 = MULTI[b % 6], c1 = MULTI[(b + 3) % 6];
          for (let k = 0; k < 28; k++) { const a = (k / 28) * TAU, r = (1 - (1 - tb / 1.7) ** 3) * (16 + hash(b + k) * 6) * s; eclat.push([k % 2 ? c0 : c1, ox + Math.cos(a) * r, oy + Math.sin(a) * r + tb * tb * 4 * s, Math.max(2, 2.2 * s), 1 - tb / 1.7]); }
        }
        if (f < 0) bulles.push([X(x), Y(y, H) - (H * 0.9 + 12) * s, c.texte, Math.min(1, e * 2), c]);
        return;
      }
      const quad = (p, z, c) => { ctx.fillStyle = c; ctx.beginPath(); p.forEach(([a, b, h], i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, X(a), Y(b, h ?? z))); ctx.fill(); };
      quad([[x - 1.5, y - W / 2], [x + 1.5, y - W / 2], [x + 1.5, y + W / 2], [x - 1.5, y + W / 2]], H, "#f6d36b");
      quad([[x - L / 2, y - 1.5], [x + L / 2, y - 1.5], [x + L / 2, y + 1.5], [x - L / 2, y + 1.5]], H, "#f6d36b");
      quad([[x - 1.5, y + W / 2, 0], [x + 1.5, y + W / 2, 0], [x + 1.5, y + W / 2, H], [x - 1.5, y + W / 2, H]], 0, "#e2b23d");
      const cx = X(x), cy = Y(y, H + 0.1);
      ctx.strokeStyle = "#f6d36b"; ctx.lineWidth = Math.max(0.8, 1.1 * s);
      const k = Math.max(0.5, n) * s;
      for (const g of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + g * 3.2 * k, cy - 2.2 * k, 3.4 * k, 2 * k, g * -0.5, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + g * 1.5 * k, cy + 2 * k, cx + g * 2.4 * k, cy + 4.5 * k); ctx.stroke(); }
      ctx.fillStyle = "#ffe08a"; ctx.beginPath(); ctx.arc(cx, cy - 0.6 * k, 1.1 * k, 0, TAU); ctx.fill();
      for (let k = 0; k < Math.round(16 * Math.max(0.5, n)); k++) { const a = hash(k * 1.9 + x); eclat.push([MULTI[k % 6], X(x - L / 2 + a * L), Y(y + W / 2, H * (0.15 + 0.7 * hash(k * 3.3))), Math.max(1.4, 1.1 * s), allume * (0.6 + 0.4 * Math.sin(t * 2.3 + k))]); }
      eclat.push(["#ffe08a", cx, cy - 1 * k, 6 * k, allume * 0.5]);
    };
    if (voit(mx, my)) {
      if (s < 0.3) eclat.push([MULTI[Math.floor(t * 2) % 6], X(mx), Y(my), 6, allume]);
      else acteurs.push({ y: my, f: () => soleil(X(mx), Y(my)) });
    }
    const soleil = (x, y) => {
      const cy = y - 9 * s, R = 2.4 * s;
      ctx.strokeStyle = "#1d1a2b"; ctx.lineWidth = Math.max(0.6, 0.4 * s); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, cy); ctx.stroke();
      const g = ctx.createRadialGradient(x - R * 0.3, cy - R * 0.3, R * 0.1, x, cy, R);
      g.addColorStop(0, "#fffdf2"); g.addColorStop(0.45, "#ffd23f"); g.addColorStop(1, "#ff8a2b");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, cy, R, 0, TAU); ctx.fill();
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * TAU + t * 0.35, long = (5.2 + 1.6 * Math.sin(t * 2.4 + k * 1.3)) * s, c = MULTI[k % 6];
        for (let i = 0; i < 5; i++) { const r = R * 1.25 + (long * (i + 0.5)) / 5; eclat.push([c, x + Math.cos(a) * r, cy + Math.sin(a) * r, Math.max(1.4, (1.3 - i * 0.12) * s), allume * (0.95 - i * 0.12)]); }
      }
      eclat.push(["#fff3c4", x, cy, R * 2.6, allume * (0.55 + 0.2 * Math.sin(t * 3))]);
    };
    if (s > 0.3 && voit(kiosqueGodin.x, kiosqueGodin.y)) acteurs.push({ y: kiosqueGodin.y + 3, f: () => kiosque(ctx, o, kiosqueGodin) });
    if (!petits) for (const p of godin) {
      const x = p.x + Math.cos(p.f) * p.r, y = p.y + Math.sin(p.f) * p.r;
      if (voit(x, y)) acteurs.push({ y, f: () => bonhomme(ctx, X(x), Y(y), u * 0.9, p, Math.sin(p.f * 6) * 0.25) });
    }
    for (const q of places) if (vu(q.bb)) {
      if (s > 0.3) for (const b of q.objets) acteurs.push({ y: b.y, f: () => (b.t === "fort" ? fort : b.t === "champignon" ? champignon : neigeux)(X(b.x), Y(b.y), b) });
      if (!petits) for (const p of q.enfants) acteurs.push({ y: p.y, f: () => gamin(p) });
      if (!petits) for (const b of q.boules) {
        const a = (t * b.v + b.ph) % 2, e = a % 1, [d, f] = a < 1 ? [b.a, b.b] : [b.b, b.a];
        if (e > 0.75) continue;
        const k = e / 0.75, x = X(d.x + (f.x - d.x) * k), y = Y(d.y + (f.y - d.y) * k) - u * 1.3 - Math.sin(k * Math.PI) * 5 * s;
        eclat.push(["#f4f8ff", x, y, Math.max(1.2, 0.9 * s), 0.9]);
        d.lance = e < 0.12 ? 1 : 0;
      }
    }
    const gamin = (p) => {
      const x = X(p.x), y = Y(p.y), k = u * 0.62, b = p.pelle ? Math.sin(p.f) : 0;
      bonhomme(ctx, x, y + (p.pelle ? Math.abs(b) * k * 0.15 : 0), k, p, p.pelle ? 0.6 : Math.sin(p.f) * 0.4);
      ctx.strokeStyle = p.m; ctx.lineWidth = k * 0.22; ctx.beginPath(); ctx.moveTo(x, y - k * 1.35);
      if (p.lance) ctx.lineTo(x + k * 0.35, y - k * 2.35); else if (p.pelle) ctx.lineTo(x - k * 0.7, y - k * (0.75 + b * 0.35)); else ctx.lineTo(x + k * 0.55, y - k * 0.95);
      ctx.stroke();
    };
    const fort = (sx, sy, b) => {
      const { x, y } = b, f = (cx, cy, l, w, h) => bloc(cx, cy, l, w, h, 1, 0, "#f4f8ff", "#c3d1ee"), L = 5.4, P = 6.5, h = 2.8;
      f(x, y - P / 2, L, 0.8, h);
      for (let i = -2; i <= 2; i++) f(x + i * 1.05, y - P / 2, 0.55, 0.8, h + 0.9);
      f(x - L / 2, y, 0.8, P, h); f(x + L / 2, y, 0.8, P, h);
      for (const c of [-1, 1]) { f(x + c * L / 2, y - P / 2, 0.9, 0.9, h + 1.2); f(x + c * L / 2, y + P / 2, 0.9, 0.9, h + 1.2); }
      f(x - L / 2 + 0.75, y + P / 2, 1.5, 0.8, h * 0.85); f(x + L / 2 - 0.75, y + P / 2, 1.5, 0.8, h * 0.85);
      if (s > 0.7) { ctx.fillStyle = "#e3ebfb"; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(X(x - 0.8 + k * 0.8), Y(y + 0.6), 0.32 * s, 0, TAU); ctx.fill(); } }
    };
    const champignon = (x, y, b) => {
      const H = b.h * s, L = b.r * s;
      ctx.fillStyle = "#bcd2ff"; ctx.beginPath(); ctx.moveTo(x - L * 0.22, y); ctx.quadraticCurveTo(x - L * 0.1, y - H * 0.5, x - L * 0.18, y - H); ctx.lineTo(x + L * 0.18, y - H); ctx.quadraticCurveTo(x + L * 0.1, y - H * 0.5, x + L * 0.22, y); ctx.fill();
      const g = ctx.createRadialGradient(x - L * 0.3, y - H - L * 0.45, L * 0.1, x, y - H, L * 1.1);
      g.addColorStop(0, "#7fb0ff"); g.addColorStop(0.55, "#2f6fe0"); g.addColorStop(1, "#173c8f");
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y - H, L, L * 0.62, 0, Math.PI, TAU); ctx.quadraticCurveTo(x, y - H + L * 0.22, x - L, y - H); ctx.fill();
      ctx.fillStyle = "#f2f7ff"; ctx.beginPath(); ctx.ellipse(x, y - H - L * 0.45, L * 0.62, L * 0.17, 0, Math.PI, TAU); ctx.fill();
      ctx.fillStyle = "#b9d4ff"; for (const [a, e, r] of [[-0.55, 0.22, 0.13], [0.42, 0.28, 0.11], [-0.1, 0.12, 0.09], [0.7, 0.1, 0.07]]) { ctx.beginPath(); ctx.arc(x + a * L, y - H - e * L, r * L, 0, TAU); ctx.fill(); }
      eclat.push(["#4f8dff", x, y - H, L * 0.9, allume * (0.35 + 0.15 * Math.sin(t * 1.5 + b.k))]);
    };
    const neigeux = (x, y) => {
      ctx.fillStyle = "#eef4ff";
      for (const [e, r] of [[0.9, 1], [2.3, 0.75], [3.4, 0.52]]) { ctx.beginPath(); ctx.arc(x, y - e * s, r * s, 0, TAU); ctx.fill(); }
      ctx.fillStyle = "#151728"; for (const a of [-0.2, 0.2]) { ctx.beginPath(); ctx.arc(x + a * s, y - 3.55 * s, 0.09 * s, 0, TAU); ctx.fill(); }
      ctx.fillStyle = "#f08a2b"; ctx.beginPath(); ctx.moveTo(x, y - 3.45 * s); ctx.lineTo(x + 0.7 * s, y - 3.35 * s); ctx.lineTo(x, y - 3.3 * s); ctx.fill();
      ctx.fillStyle = "#c8323a"; ctx.fillRect(x - 0.55 * s, y - 3.05 * s, 1.1 * s, 0.25 * s);
    };
    const installation = (q) => {
      const x = X(q.x), y = Y(q.y), c = MULTI[(q.i * 5 + 1) % 6], z = Math.max(1.3, 1.1 * s);
      const pt = (a, b, coul, k) => eclat.push([coul, x + a * s, y - b * s, z, allume * (0.75 + 0.25 * Math.sin(t * 2.2 + k))]);
      if (s < 0.4) { eclat.push([c, x, y, 2.6, allume]); return; }
      const trait = (p, coul, n) => { for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < n; k++) pt(p[i][0] + ((p[i + 1][0] - p[i][0]) * k) / n, p[i][1] + ((p[i + 1][1] - p[i][1]) * k) / n, coul, i + k); };
      if (q.t === "arche") for (let k = 0; k <= 18; k++) { const a = (k / 18) * Math.PI; pt(Math.cos(a) * 4.6, Math.sin(a) * 8, CHAUD, k); pt(Math.cos(a) * 3.6, Math.sin(a) * 6.6, "#ff3b3b", k + 2); }
      else if (q.t === "cadeau") {
        bloc(q.x, q.y, 6, 5, 8, 1, 0, "#f3d27a", c);
        ctx.fillStyle = "#fff3cf"; ctx.fillRect(x - 0.5 * s, Y(q.y + 2.5, 8), 1 * s, 8 * s * Z);
        for (let k = 0; k <= 6; k++) pt(-3 + k, 2.2, CHAUD, k);
        for (const g of [-1, 1]) { ctx.strokeStyle = "#fff3cf"; ctx.lineWidth = 0.5 * s; ctx.beginPath(); ctx.ellipse(x + g * 1.1 * s, Y(q.y, 8) - 0.9 * s, 1.1 * s, 0.7 * s, g * -0.4, 0, TAU); ctx.stroke(); }
      } else if (q.t === "boule") {
        const g = ctx.createRadialGradient(x - 1.2 * s, y - 5 * s, 0.3 * s, x, y - 3.8 * s, 3.9 * s);
        g.addColorStop(0, "#fff"); g.addColorStop(0.25, c); g.addColorStop(1, "#2a1030");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 3.8 * s, 3.7 * s, 0, TAU); ctx.fill();
        ctx.fillStyle = "#f0c95c"; ctx.fillRect(x - 0.7 * s, y - 8.2 * s, 1.4 * s, 1 * s);
        for (let k = 0; k < 9; k++) pt(-3.3 + k * 0.82, 3.8 - Math.sin((k / 8) * Math.PI) * 0.9, CHAUD, k);
      } else if (q.t === "etoile") {
        ctx.strokeStyle = "#1d1a2b"; ctx.lineWidth = 0.3 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 4 * s); ctx.stroke();
        const p = Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * TAU + Math.PI / 2, d = i % 2 ? 1.8 : 4.2; return [Math.cos(a) * d, 7.2 + Math.sin(a) * d]; });
        trait(p, "#ffe36b", 4);
      } else {
        trait([[-2.6, 0], [-2.2, 3], [-2.6, 4.4], [1.6, 4.4], [2.6, 7], [4.2, 6.6], [3.2, 5.6], [2, 3], [2.4, 0]], CHAUD, 5);
        trait([[2.6, 7], [2, 9.4]], "#fff3dc", 4); trait([[2.9, 7.2], [3.9, 9.4]], "#fff3dc", 4);
        eclat.push(["#ff2b2b", x + 4.3 * s, y - 6.6 * s, 1.5 * s, allume]);
      }
    };
    acteurs.sort((a, b) => a.y - b.y).forEach((a) => a.f());

    if (s > 0.5 && allume > 0) {
      ctx.strokeStyle = "rgba(20,22,40,.8)"; ctx.lineWidth = Math.max(0.4, 0.12 * s); ctx.beginPath();
      for (const f of feux) if (f.t === "fils" && voit(f.x, f.y)) { ctx.moveTo(X(f.x - 10), Y(f.y, 10)); ctx.quadraticCurveTo(X(f.x), Y(f.y, 4.5), X(f.x + 10), Y(f.y, 10)); }
      ctx.stroke();
    }

    ctx.globalCompositeOperation = "lighter";
    const nb = s < 0.3 ? 2 : s < 0.6 ? 5 : s < 1.3 ? 12 : 26;
    for (const f of feux) {
      const on = Math.min(1, Math.max(0, allume * 1.4 - (f.i / f.n)) * 5);
      if (!on || !voit(f.x, f.y)) continue;
      if (f.t === "multi" || f.t === "dore") {
        const n = Math.max(2, Math.round(nb * q));
        for (let k = 0; k < n; k++) {
          const a = hash(f.i * 5.3 + k * 1.7), b = hash(f.i * 2.1 + k * 3.9), ang = a * TAU, ray = Math.sqrt(b) * 4.4;
          ctx.globalAlpha = on * (0.55 + 0.45 * Math.sin(t * (1.2 + a * 2) + k * 2.4));
          g(f.t === "dore" ? DORES[k % 3] : MULTI[(k + f.i) % 6], X(f.x + Math.cos(ang) * ray), Y(f.y, 9 + Math.sin(ang) * ray * 1.35), Math.max(2.8, 1.6 * s));
        }
      } else if (f.t === "boules") {
        const n = s < 0.3 ? 1 : s < 0.6 ? 2 : 5;
        for (let k = 0; k < n; k++) {
          const [a, h, r] = [[0.2, 8, 1], [-2.9, 6.6, 0.85], [3, 9.4, 0.9], [-1.9, 11.6, 0.8], [1.6, 13, 0.7]][k], z = s < 0.6 ? Math.max(2.2, 3.4 * s) : 2.5 * r * s;
          ctx.globalAlpha = on * (0.86 + 0.14 * Math.sin(t * 0.9 + f.i + k * 2));
          ctx.globalCompositeOperation = "source-over"; ctx.drawImage(globe((f.i + k) % 2 ? FROID : CHAUD), X(f.x + a) - z, Y(f.y, h) - z, z * 2, z * 2); ctx.globalCompositeOperation = "lighter";
        }
      } else {
        const n = s < 0.3 ? 1 : s < 0.6 ? 5 : 13;
        for (let k = 0; k < n; k++) {
          const p = n > 1 ? k / (n - 1) : 0.5, h = 10 - 11 * p * (1 - p);
          ctx.globalAlpha = on * (0.8 + 0.2 * Math.sin(t * 2.2 + k * 1.9 + f.i * 2.3));
          g("#fff3dc", X(f.x - 10 + p * 20), Y(f.y, h), n === 1 ? 3.4 : Math.max(1.7, 1.25 * s));
        }
      }
    }
    ctx.globalAlpha = 1;

    for (const m of marches) if (vu(m.bb) && allume > 0.2) {
      const x = X(m.x), y = Y(m.sapin), h = m.h * 0.9 * s, n = s < 0.4 ? 16 : 64;
      for (let k = 0; k < n; k++) {
        const b = (k + 0.5) / n, w = h * 0.33 * (1 - b), a = k * 2.4;
        ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 2 + k * 1.3);
        g(MULTI[k % 6], x + Math.sin(a) * w, y - h * (0.06 + b * 0.92), Math.max(1.8, 1.35 * s));
      }
      ctx.globalAlpha = 1; g("#ffe36b", x, y - h * 1.04, Math.max(5, 8 * s) * (1 + 0.08 * Math.sin(t * 3)));
      if (s > 0.3) {
        ctx.globalAlpha = 0.6;
        for (const k of m.kiosques) l(CHAUD, X(k.x), Y(k.y + 10), 9 * s);
        for (const c of m.kiosques) if (c.cote < 0) for (let k = 0; k <= 14; k++) {
          const p = k / 14; ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 2 + k + c.i);
          g(CHAUD, X(c.x + 5.6 + (2 * (m.x - c.x) - 11.2) * p), Y(c.y - 1, 15 - 14 * p * (1 - p)), Math.max(1.3, 1.1 * s));
        }
      }
      ctx.globalAlpha = 1;
    }
    if (voit(carre.x, carre.y) && allume > 0.3) for (let k = 0; k < 28; k++) { const a = (k / 28) * TAU; g(CHAUD, X(carre.x + Math.cos(a) * 31), Y(carre.y + Math.sin(a) * 20, 5 - Math.abs(Math.sin(k * 0.785 * 2)) * 1.4), Math.max(1.5, 1.6 * s)); }
    if (allume > 0.3 && s > 0.2) for (let i = 0; i < etang.length; i += 2) if (voit(etang[i], etang[i + 1])) g(CHAUD, X(etang[i]), Y(etang[i + 1], 4), Math.max(1.4, 2 * s));
    for (const [c, x, y, r, a] of eclat) { ctx.globalAlpha = a; g(c, x, y, r); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    boutons = [];
    for (const [x, y, [l1, l2], a, c] of bulles) {
      ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = "700 17px Poppins, sans-serif"; const w = Math.max(ctx.measureText(l1).width, 120) + 32;
      ctx.fillStyle = "rgba(7,11,26,.88)"; ctx.strokeStyle = "#ffd488"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(x - w / 2, y - 58, w, 52, 14); ctx.moveTo(x - 8, y - 6); ctx.lineTo(x, y + 4); ctx.lineTo(x + 8, y - 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff7e4"; ctx.fillText(l1, x, y - 40);
      ctx.font = "600 13px Poppins, sans-serif"; ctx.fillStyle = "#ffd488"; ctx.fillText(l2, x, y - 21);
      const bx = x + w / 2 - 2, by = y - 56;
      ctx.fillStyle = "#1b2340"; ctx.strokeStyle = "#ffd488"; ctx.beginPath(); ctx.arc(bx, by, 11, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#fff7e4"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx - 4, by - 4); ctx.lineTo(bx + 4, by + 4); ctx.moveTo(bx + 4, by - 4); ctx.lineTo(bx - 4, by + 4); ctx.stroke();
      boutons.push({ x: bx, y: by, c });
    }
    ctx.globalAlpha = 1;
  }

  function fermer(px, py, t, fige) {
    const b = boutons.find((b) => Math.hypot(px - b.x, py - b.y) < 18);
    if (!b) return false;
    if (fige) b.c.o = null; else b.c.ferme = t;
    boutons = boutons.filter((a) => a !== b);
    return true;
  }

  function ouvrir(x, y, t, s) {
    const m = 14 / s;
    const c = cadeaux.find((c) => Math.abs(x - c.x) < c.L / 2 + m && y > c.y - c.W / 2 - (c.H * Z) / T - m && y < c.y + c.W / 2 + m);
    if (!c) return null;
    if (c.o != null && c.ferme == null) return c.texte.join(", ") + ".";
    c.o = t; c.ferme = null;
    return c.texte.join(", ") + ".";
  }

  function noms(ctx, v, k = 1) {
    const { s, X, Y } = outils(ctx, v);
    const t = Math.round(Math.min(17, Math.max(11, 9 + s * 5)) * k);
    ctx.font = `600 ${t}px Poppins, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    const ecrire = (txt, x, y, a) => {
      const m = 90 * k;
      if (x < -m || y < -m || x > v.w + m || y > v.h + m) return;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineWidth = 4 * k; ctx.strokeStyle = "rgba(7,11,26,.85)"; ctx.strokeText(txt, 0, 0); ctx.fillStyle = "#fff7e4"; ctx.fillText(txt, 0, 0); ctx.restore();
    };
    const pas = s < 0.3 ? 9999 : s < 0.8 ? 1100 : s < 2 ? 420 : 210, un = { laurier: 0.5, montroyal: 0.72, saintdenis: 0.3, saintlaurent: 0.45 };
    for (const [cle, txt] of [["montroyal", "Avenue du Mont-Royal"], ["saintdenis", "Rue Saint-Denis"], ["saintlaurent", "Boulevard Saint-Laurent"], ["laurier", "Avenue Laurier"]]) {
      if (cle === "laurier" && s < 0.2) continue;
      const l = ligne(D.axes[cle][0]);
      for (let d = pas > 9000 || (cle === "laurier" && pas > 600) ? l.n * un[cle] : pas * 0.5; d < l.n; d += pas) { const b = sur(l, d, 0), h = cle === "montroyal" || cle === "laurier"; ecrire(txt, X(b.x) + (h ? 0 : 15 * s + t), Y(b.y) + (h ? 17 * s + t : 0), h ? 0 : -Math.PI / 2); }
    }
    ecrire("Parc La Fontaine", X(400), Y(820), 0);
    if (s > 0.2) ecrire("Parc Jeanne-Mance", X(-1283), Y(60), 0);
    if (s > 0.35) { for (const m of marches) ecrire(m.nom, X(m.x), Y(m.sapin + 5) + t, 0);
      const ld = ligne(D.parcours.Duluth);
      for (let d = 100; d < ld.n; d += 340) { const b = sur(ld, d, 0); ecrire("Avenue Duluth", X(b.x), Y(b.y + 17) + t, 0); }
      ecrire("Square Saint-Louis", X(carre.x), Y(carre.y + 30) + t, 0); }
  }

  const etat = () => ({ D, bat, arbres, feux, velos, pietons, bus, autos, convois, skieurs, patineurs, marches, sapins, decors, carre, cadeaux, metros, kiosqueGodin, godin, places, pistesSki });
  return { preparer, avancer, fond, vivant, noms, ouvrir, fermer, etat, sur, ligne, T, emprise: () => boite(D.contour) };
})();
