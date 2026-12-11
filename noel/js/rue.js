import * as THREE from "./three.module.min.js";

const TAU = Math.PI * 2;
const MULTI = ["#ff3b3b", "#35e06a", "#3f8dff", "#ffd23f", "#ff8a2b", "#ff5fc4"];
const DORES = ["#ffc95c", "#ffe2a6", "#ffb53d"];
const CHAUD = "#ffc070", FROID = "#9ccbff", BLANC = "#fff0d2", LAMPE = "#ffd49a";
const BRIQUES = ["#8a4a3a", "#9a5f48", "#7a5246", "#a8745a", "#6e5856", "#8c6450", "#958373", "#b0684e", "#7d6a78"];
const TUILE = 200, LOIN = 640, RAYON = 230, OEIL = 1.7;
const hash = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const srgbs = new Map();
const srgb = (h) => { let c = srgbs.get(h); if (!c) { const n = parseInt(h.slice(1), 16); c = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; srgbs.set(h, c); } return c; };
const couleurs = new Map();
const coul = (h) => { let c = couleurs.get(h); if (!c) { c = new THREE.Color(h); couleurs.set(h, c); } return c; };

function alea(g) {
  return () => {
    g = (g + 0x6d2b79f5) | 0;
    let t = Math.imul(g ^ (g >>> 15), 1 | g);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lot = (uv) => ({ p: [], n: [], c: [], uv: uv ? [] : null });
function som(L, x, y, z, nx, ny, nz, c, a = 0, b = 0) { L.p.push(x, y, z); L.n.push(nx, ny, nz); L.c.push(c.r, c.g, c.b); if (L.uv) L.uv.push(a, b); }
function triSol(L, ax, az, bx, bz, cx, cz, y, c) {
  if ((bz - az) * (cx - ax) - (bx - ax) * (cz - az) < 0) { let t = bx; bx = cx; cx = t; t = bz; bz = cz; cz = t; }
  som(L, ax, y, az, 0, 1, 0, c); som(L, bx, y, bz, 0, 1, 0, c); som(L, cx, y, cz, 0, 1, 0, c);
}
function points2(p, d) {
  const pts = [];
  for (let i = d; i + 1 < p.length; i += 2) pts.push(new THREE.Vector2(p[i], p[i + 1]));
  if (pts.length > 2 && pts[0].distanceTo(pts.at(-1)) < 0.01) pts.pop();
  return pts;
}
function polySol(L, p, d, y, c) {
  const pts = points2(p, d);
  if (pts.length < 3) return;
  for (const [a, b, e] of THREE.ShapeUtils.triangulateShape(pts, [])) triSol(L, pts[a].x, pts[a].y, pts[b].x, pts[b].y, pts[e].x, pts[e].y, y, c);
}

const gabarit = (g) => { g = g.index ? g.toNonIndexed() : g; return { p: g.attributes.position.array, n: g.attributes.normal.array }; };
const G = {
  boite: gabarit(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)),
  cyl: gabarit(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true).translate(0, 0.5, 0)),
  tronc: gabarit(new THREE.CylinderGeometry(0.6, 1, 1, 5, 1, true).translate(0, 0.5, 0)),
  cone: gabarit(new THREE.ConeGeometry(1, 1, 8, 1, true).translate(0, 0.5, 0)),
  boule: gabarit(new THREE.IcosahedronGeometry(1, 1)),
  roue: gabarit(new THREE.CylinderGeometry(1, 1, 1, 12).rotateX(Math.PI / 2)),
};
const M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), EU = new THREE.Euler(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3();
let k0 = 1, k1 = 1, k2 = 1;
function poser(x, y, z, yaw, sx, sy, sz, rx = 0, rz = 0) {
  k0 = 1 / (sx * sx); k1 = 1 / (sy * sy); k2 = 1 / (sz * sz);
  return M4.compose(V1.set(x, y, z), QT.setFromEuler(EU.set(rx, yaw, rz, "YXZ")), V2.set(sx, sy, sz));
}
function ajouter(L, g, m, c) {
  const e = m.elements, p = g.p, n = g.n;
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i], y = p[i + 1], z = p[i + 2], a = n[i] * k0, b = n[i + 1] * k1, d = n[i + 2] * k2;
    L.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
    const nx = e[0] * a + e[4] * b + e[8] * d, ny = e[1] * a + e[5] * b + e[9] * d, nz = e[2] * a + e[6] * b + e[10] * d, l = Math.hypot(nx, ny, nz) || 1;
    L.n.push(nx / l, ny / l, nz / l); L.c.push(c.r, c.g, c.b);
    if (L.uv) L.uv.push(0, 0);
  }
}
function geo(L, nomCouleur = "color") {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(L.p, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(L.n, 3));
  g.setAttribute(nomCouleur, new THREE.Float32BufferAttribute(L.c, 3));
  if (L.uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(L.uv, 2));
  g.computeBoundingSphere();
  return g;
}

const BROUILLARD = `uniform float loin; varying float vF;`;
function matFeux(loin, scintille = 1) {
  return new THREE.ShaderMaterial({
    uniforms: { temps: { value: 0 }, echelle: { value: 600 }, loin: { value: loin }, scintille: { value: scintille } },
    vertexShader: `attribute vec3 teinte; attribute float taille; attribute float phase; uniform float temps, echelle, scintille; ${BROUILLARD} varying vec3 vC;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = max(0.1, -mv.z);
        float s = phase < 0.0 ? 1.0 : mix(1.0, 0.72 + 0.28 * sin(temps * (1.2 + fract(phase * 7.31) * 2.2) + phase * 6.2831), scintille);
        vC = teinte * s; vF = 1.0 - smoothstep(loin * 0.5, loin, d);
        gl_PointSize = clamp(taille * echelle / d, 1.6, 96.0); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `${BROUILLARD} varying vec3 vC;
      void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard;
        float c = exp(-r * 30.0), h = exp(-r * 4.5) * 0.42 * (1.0 - r);
        gl_FragColor = vec4((vC * (c * 1.3 + h) + vec3(c * 0.7)) * vF, 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
}
function nuageFeux(F, mat) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(F.p, 3));
  g.setAttribute("teinte", new THREE.Float32BufferAttribute(F.c, 3));
  g.setAttribute("taille", new THREE.Float32BufferAttribute(F.s, 1));
  g.setAttribute("phase", new THREE.Float32BufferAttribute(F.f, 1));
  g.computeBoundingSphere();
  return new THREE.Points(g, mat);
}

function textures(renderer) {
  const N = 8, C = 64, W = N * C, a = document.createElement("canvas"), b = document.createElement("canvas");
  a.width = a.height = b.width = b.height = W;
  const x = a.getContext("2d"), y = b.getContext("2d"), r = alea(7);
  x.fillStyle = "#d9d6d2"; x.fillRect(0, 0, W, W);
  for (let k = 0; k < W; k += 4) { x.fillStyle = k % 8 ? "rgba(0,0,0,.07)" : "rgba(255,255,255,.05)"; x.fillRect(0, k, W, 1); }
  y.fillStyle = "#000"; y.fillRect(0, 0, W, W);
  const tons = ["#ffc56e", "#ffb45c", "#ffd9a0", "#ffe4b8", "#ffa94d", "#fff0d0"];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const wx = i * C + 19, wy = j * C + 14, ww = 26, wh = 34;
    x.fillStyle = "#efe9df"; x.fillRect(wx - 3, wy - 3, ww + 6, wh + 7);
    x.fillStyle = "#283048"; x.fillRect(wx, wy, ww, wh);
    x.fillStyle = "#efe9df"; x.fillRect(wx + ww / 2 - 1, wy, 2, wh); x.fillRect(wx, wy + wh * 0.42, ww, 2);
    const q = r();
    if (q < 0.4) {
      const g = y.createLinearGradient(0, wy, 0, wy + wh), t = tons[Math.floor(r() * tons.length)];
      g.addColorStop(0, t); g.addColorStop(1, "#7a4a1c");
      y.fillStyle = g; y.fillRect(wx, wy, ww, wh);
      y.fillStyle = "#000"; y.fillRect(wx + ww / 2 - 1, wy, 2, wh); y.fillRect(wx, wy + wh * 0.42, ww, 2);
      if (r() < 0.4) { y.fillStyle = "rgba(0,0,0,.55)"; y.fillRect(wx, wy, ww, wh * (0.2 + r() * 0.5)); }
    }
    if (q < 0.09 || (q > 0.9 && q < 0.95)) for (let k = 0; k < 16; k++) {
      const p = k / 16, px = p < 0.5 ? wx - 2 + p * 2 * (ww + 4) : wx + ww + 2 - (p - 0.5) * 2 * (ww + 4), py = wy - 3 + Math.sin(p * TAU * 2) * 2.5;
      y.fillStyle = q > 0.9 ? "#fff0d2" : MULTI[k % 6]; y.beginPath(); y.arc(px, py, 2.2, 0, TAU); y.fill();
    }
  }
  const tex = (c) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t; };
  return [tex(a), tex(b)];
}

const matFlaque = () => new THREE.ShaderMaterial({
  uniforms: { loin: { value: LOIN * 0.7 } },
  vertexShader: `attribute vec3 teinte; ${BROUILLARD} varying vec2 vU; varying vec3 vC;
    void main() { vU = uv * 2.0 - 1.0; vC = teinte; vec4 mv = modelViewMatrix * vec4(position, 1.0); vF = 1.0 - smoothstep(loin * 0.4, loin, -mv.z); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `${BROUILLARD} varying vec2 vU; varying vec3 vC;
    void main() { float a = max(0.0, 1.0 - dot(vU, vU)); gl_FragColor = vec4(vC * a * a * 0.42 * vF, 1.0); }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2,
});

function construire(S, scene, renderer) {
  const E = S.etat(), D = E.D, sur = S.sur;
  const tuiles = new Map();
  const tuile = (x, z) => {
    const i = Math.floor(x / TUILE), j = Math.floor(z / TUILE), k = i * 1000 + j;
    let t = tuiles.get(k);
    if (!t) { t = { cx: (i + 0.5) * TUILE, cz: (j + 0.5) * TUILE, sol: lot(), murs: lot(true), lueur: lot(), flaques: lot(true), feux: { p: [], c: [], s: [], f: [] } }; tuiles.set(k, t); }
    return t;
  };
  const r = alea(11);
  const ampoule = (x, y, z, hex, s = 0.32, ph = r() * 9) => { const F = tuile(x, z).feux, c = srgb(hex); F.p.push(x, y, z); F.c.push(c[0], c[1], c[2]); F.s.push(s); F.f.push(ph); };
  const bloc = (x, y, z, yaw, sx, sy, sz, hex, quoi = "sol", g = G.boite, rx = 0, rz = 0) => ajouter(tuile(x, z)[quoi], g, poser(x, y, z, yaw, sx, sy, sz, rx, rz), coul(hex));
  const ruban = (p, d, w, y, hex, ronds = true) => {
    const c = coul(hex), h = w / 2;
    for (let i = d; i + 3 < p.length; i += 2) {
      const ax = p[i], az = p[i + 1], bx = p[i + 2], bz = p[i + 3], dx = bx - ax, dz = bz - az, n = Math.hypot(dx, dz);
      if (n < 0.01) continue;
      const ox = (-dz / n) * h, oz = (dx / n) * h, L = tuile((ax + bx) / 2, (az + bz) / 2).sol;
      triSol(L, ax + ox, az + oz, bx + ox, bz + oz, bx - ox, bz - oz, y, c); triSol(L, ax + ox, az + oz, bx - ox, bz - oz, ax - ox, az - oz, y, c);
    }
    if (ronds && w > 2.5) for (let i = d; i + 1 < p.length; i += 2) {
      const x = p[i], z = p[i + 1], L = tuile(x, z).sol;
      for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU, b = ((k + 1) / 8) * TAU; triSol(L, x, z, x + Math.cos(a) * h, z + Math.sin(a) * h, x + Math.cos(b) * h, z + Math.sin(b) * h, y, c); }
    }
  };
  const decale = (p, dec) => { const l = S.ligne(p), out = []; for (let i = 0; i < l.cum.length; i++) { const a = sur(l, l.cum[i], dec); out.push(a.x, a.y); } return out; };
  const flaque = (x, z, R, hex) => {
    const L = tuile(x, z).flaques, c = coul(hex), y = 0.34;
    som(L, x - R, y, z - R, 0, 1, 0, c, 0, 0); som(L, x - R, y, z + R, 0, 1, 0, c, 0, 1); som(L, x + R, y, z + R, 0, 1, 0, c, 1, 1);
    som(L, x - R, y, z - R, 0, 1, 0, c, 0, 0); som(L, x + R, y, z + R, 0, 1, 0, c, 1, 1); som(L, x + R, y, z - R, 0, 1, 0, c, 1, 0);
  };
  const guirlande = (ax, az, bx, bz, y, creux, n, teinte, s = 0.26) => {
    for (let k = 0; k <= n; k++) { const t = k / n; ampoule(ax + (bx - ax) * t, y - Math.sin(t * Math.PI) * creux, az + (bz - az) * t, typeof teinte === "function" ? teinte(k) : teinte, s); }
  };

  const larg = (c) => (c >= 6 ? 15 : c === 5 ? 12 : c === 0 ? 8.5 : 5);
  for (const q of D.parcs) polySol(tuile(q.p[0], q.p[1]).sol, q.p, 0, 0.05, coul("#c3cff0"));
  for (const q of D.sentiers) ruban(q, 0, 2.4, 0.09, "#97a6cf", false);
  for (const p of E.pistesSki) { ruban(p, 0, 4.4, 0.1, "#e4ecff", false); for (const d of [-1.1, 1.1]) ruban(decale(p, d), 0, 0.25, 0.13, "#9fb0dc", false); }
  const routes = [...D.rues].sort((a, b) => larg(a[0]) - larg(b[0]));
  for (const q of routes) ruban(q, 1, larg(q[0]), 0.15 + larg(q[0]) * 0.004, q[0] >= 5 ? "#3a4161" : "#454d70");
  for (const [nom, l, decs] of [["Saint-Denis", 2.4, [6.4, -6.4]], ["Rachel", 4, [0]], ["Laurier", 1.9, [3.4, -3.4]], ["Saint-Urbain", 2.4, [4]], ["Fullum", 2.2, [3.6, -3.6]], ["Cherrier", 4, [0]], ["Parc-La Fontaine", 4, [0]], ["Berri", 4, [0]], ["Papineau", 4, [0]], ["Pins", 2.4, [5, -5]], ["University", 4, [-5.5]], ["Bernard", 1.9, [3.2, -3.2]], ["Saint-Laurent nord", 4, [6]]]) {
    for (const q of D.pistes[nom] || []) for (const d of decs) ruban(decale(q.c, d), 0, l, 0.26, "#2f7680");
  }
  for (const e of D.eau) if (e.nom !== "fontaine") polySol(tuile(e.p[0], e.p[1]).sol, e.p, 0, 0.12, coul(e.nom === "patinoire" ? "#bcdcf8" : "#7895c8"));
  for (const q of E.places) polySol(tuile(q.poly[0], q.poly[1]).sol, q.poly, 0, 0.3, coul(q.sol));
  {
    const c = E.carre, L = tuile(c.x, c.y).sol, gl = coul("#bcdcf8");
    for (let k = 0; k < 32; k++) { const a = (k / 32) * TAU, b = ((k + 1) / 32) * TAU; triSol(L, c.x, c.y, c.x + Math.cos(a) * c.a, c.y + Math.sin(a) * c.b, c.x + Math.cos(b) * c.a, c.y + Math.sin(b) * c.b, 0.14, gl); }
    bloc(c.x, 0, c.y, 0, 9, 0.9, 6.5, "#8d97b5", "sol", G.cyl); bloc(c.x, 0.9, c.y, 0, 1, 5, 1, "#dfe8fb", "sol", G.cyl); bloc(c.x, 5.9, c.y, 0, 2.4, 0.5, 2.4, "#dfe8fb", "sol", G.cyl);
    ampoule(c.x, 7, c.y, CHAUD, 6, -1);
  }

  const grille = new Map(), CEL = 25;
  const cle = (i, j) => i * 10000 + j;
  for (const b of E.bat) {
    const pts = points2(b.p, 1);
    if (pts.length < 3) continue;
    let aire = 0;
    for (let i = 0; i < pts.length; i++) { const a = pts[i], c = pts[(i + 1) % pts.length]; aire += a.x * c.y - c.x * a.y; }
    if (aire > 0) pts.reverse();
    const h = b.h, t = tuile((b.bb[0] + b.bb[2]) / 2, (b.bb[1] + b.bb[3]) / 2), W = t.murs, base = coul(BRIQUES[Math.floor(hash(b.i + 3) * BRIQUES.length)]);
    const brique = new THREE.Color().copy(base).multiplyScalar(0.85 + hash(b.i * 1.7) * 0.3);
    let u = Math.floor(hash(b.i * 5.3) * 8) * 4;
    const vh = h / 25.6;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], c = pts[(i + 1) % pts.length], dx = c.x - a.x, dz = c.y - a.y, n = Math.hypot(dx, dz);
      if (n < 0.05) continue;
      const nx = -dz / n, nz = dx / n, u0 = u / 32, u1 = (u + n) / 32;
      som(W, a.x, 0, a.y, nx, 0, nz, brique, u0, 0); som(W, c.x, 0, c.y, nx, 0, nz, brique, u1, 0); som(W, c.x, h, c.y, nx, 0, nz, brique, u1, vh);
      som(W, a.x, 0, a.y, nx, 0, nz, brique, u0, 0); som(W, c.x, h, c.y, nx, 0, nz, brique, u1, vh); som(W, a.x, h, a.y, nx, 0, nz, brique, u0, vh);
      u += n;
    }
    const toit = coul(b.i % 3 ? "#c9d4ef" : "#d6dff5");
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(pts, [])) triSol(t.sol, pts[i].x, pts[i].y, pts[j].x, pts[j].y, pts[k].x, pts[k].y, h, toit);
    if (h > 4) {
      for (let i = Math.floor(b.bb[0] / CEL); i <= Math.floor(b.bb[2] / CEL); i++) for (let j = Math.floor(b.bb[1] / CEL); j <= Math.floor(b.bb[3] / CEL); j++) {
        const k = cle(i, j); if (!grille.has(k)) grille.set(k, []); grille.get(k).push(b);
      }
    }
  }

  for (const q of D.rues) {
    const w = larg(q[0]), l = S.ligne(q.slice(1)), pas = w >= 12 ? 34 : 42;
    for (let d = pas / 2, k = Math.floor(hash(q[1]) * 2); d < l.n; d += pas, k++) {
      const cote = k % 2 ? 1 : -1, a = sur(l, d, cote * (w / 2 + 1.4)), yaw = Math.atan2(-a.uy, a.ux) + (cote > 0 ? Math.PI / 2 : -Math.PI / 2);
      bloc(a.x, 0, a.y, 0, 0.1, 7.2, 0.1, "#262a3a", "sol", G.cyl);
      const bx = a.x + a.uy * cote * 1.3, bz = a.y - a.ux * cote * 1.3;
      bloc((a.x + bx) / 2, 7.1, (a.y + bz) / 2, yaw, 1.4, 0.08, 0.08, "#262a3a");
      ampoule(bx, 6.95, bz, LAMPE, 1.5, -1);
      flaque(bx, bz, 9, "#ffb766");
    }
  }

  for (const a of E.arbres) {
    if (a.c) {
      bloc(a.x, 0, a.y, 0, 0.22, 1.2, 0.22, "#3a2a24", "sol", G.cyl);
      for (const [y, s, h, c] of [[1, 2.4, 3.6, "#1a3d3c"], [2.6, 1.9, 3.2, "#21504c"], [4.2, 1.3, 2.8, "#2b5f59"]]) bloc(a.x, y * a.h / 9, a.y, a.i, s * a.h / 9, h * a.h / 9, s * a.h / 9, c, "sol", G.cone);
      bloc(a.x, 6.3 * a.h / 9, a.y, a.i, 0.5 * a.h / 9, 1.2 * a.h / 9, 0.5 * a.h / 9, "#e6eefc", "sol", G.cone);
    } else {
      const h = a.h * 0.85;
      bloc(a.x, 0, a.y, 0, 0.22, h * 0.72, 0.22, "#2b2733", "sol", G.tronc);
      for (let k = 0; k < 4; k++) bloc(a.x, h * (0.38 + k * 0.08), a.y, a.i + k * 1.7, 0.09, h * 0.42, 0.09, "#2b2733", "sol", G.tronc, 0.55 + hash(a.i + k) * 0.3);
    }
  }

  const fils = E.feux.filter((f) => f.t === "fils");
  for (const f of E.feux) {
    if (f.t === "fils") continue;
    bloc(f.x, 0, f.y, 0, 0.18, 6.6, 0.18, "#2a2430", "sol", G.tronc);
    for (let k = 0; k < 4; k++) bloc(f.x, 3.4 + k * 0.5, f.y, f.i * 0.9 + k * 1.57, 0.07, 3.3, 0.07, "#2a2430", "sol", G.tronc, 0.6 + k * 0.08);
    const n = f.t === "boules" ? 6 : 16;
    for (let k = 0; k < n; k++) {
      const a = r() * TAU, rr = Math.sqrt(r()), y = 4.4 + r() * 3.4, R = (2.6 - (y - 4.4) * 0.35) * rr;
      const c = f.t === "multi" ? MULTI[(k + f.i) % 6] : f.t === "dore" ? DORES[k % 3] : f.i % 4 < 2 ? CHAUD : FROID;
      ampoule(f.x + Math.cos(a) * R, y, f.y + Math.sin(a) * R, c, f.t === "boules" ? 0.75 : 0.28);
    }
    if (f.t === "boules") ampoule(f.x, 5.5, f.y, f.i % 4 < 2 ? CHAUD : FROID, 3.2, -1);
  }
  for (let i = 0; i < fils.length; i++) {
    const f = fils[i];
    bloc(f.x, 0, f.y, 0, 0.09, 7, 0.09, "#2a2430", "sol", G.cyl);
    for (const j of [i + 1, i + 2]) {
      const g = fils[j];
      if (!g) continue;
      const d = Math.hypot(g.x - f.x, g.y - f.y);
      if (d < 26) guirlande(f.x, f.y, g.x, g.y, 6.9, 0.5 + d * 0.04, Math.round(d / 0.9), BLANC, 0.22);
    }
  }

  const sapin = (x, z, h, lum, i) => {
    bloc(x, 0, z, 0, 0.06 * h, 0.1 * h, 0.06 * h, "#3a2419", "sol", G.cyl);
    for (let k = 0; k < 5; k++) bloc(x, h * (0.06 + k * 0.17), z, k, h * 0.34 * (1 - k * 0.17), h * 0.36, h * 0.34 * (1 - k * 0.17), k % 2 ? "#1c5a41" : "#174b38", "sol", G.cone);
    for (let k = 0; k < lum; k++) { const b = (k + 0.5) / lum, a = k * 2.4, R = h * 0.34 * (1 - b) + 0.15; ampoule(x + Math.cos(a) * R, h * (0.1 + b * 0.82), z + Math.sin(a) * R, MULTI[(k + i) % 6], h > 12 ? 0.42 : 0.3); }
    if (lum > 20) ampoule(x, h * 1.02, z, "#ffd23f", 2.2, -1);
  };
  for (const m of E.marches) {
    for (const k of m.kiosques) {
      const yaw = 0, x = k.x, z = k.y;
      bloc(x, 0, z, yaw, 3.6, 2.5, 5, "#7c4e2e");
      for (const s of [-1, 1]) bloc(x + s * 1.05, 2.5, z, yaw, 2.5, 0.12, 5.6, k.c, "sol", G.boite, 0, -s * 0.55);
      bloc(x - k.cote * 1.81, 1, z, yaw, 0.05, 1.05, 4.2, "#ffd488", "lueur");
      bloc(x - k.cote * 1.9, 0.95, z, yaw, 0.5, 0.1, 4.4, "#5b3a27");
      guirlande(x - k.cote * 1.85, z - 2.6, x - k.cote * 1.85, z + 2.6, 2.75, 0.25, 10, (j) => (j % 2 ? CHAUD : MULTI[(j + k.i) % 6]), 0.22);
    }
    for (let k = 0; k + 1 < m.kiosques.length; k += 2) { const a = m.kiosques[k], b = m.kiosques[k + 1]; guirlande(a.x, a.y, b.x, b.y, 5.6, 1.4, 40, CHAUD, 0.26); }
    sapin(m.x, m.sapin, m.h * 0.55, 180, 1);
  }
  for (const q of E.sapins) sapin(q.x, q.y, 5.6, q.i % 2 ? 18 : 0, q.i);
  for (const q of E.decors) {
    const c = q.i % 2 ? CHAUD : MULTI[q.i % 6], x = q.x, z = q.y;
    if (q.t === "arche") for (let k = 0; k <= 16; k++) { const a = (k / 16) * Math.PI; ampoule(x, Math.sin(a) * 3.2, z + Math.cos(a) * 2.4, c, 0.3); }
    else if (q.t === "cadeau") { bloc(x, 0, z, q.i, 1.3, 1.1, 1.3, "#c4202c"); bloc(x, 0, z, q.i, 1.36, 1.14, 0.25, "#ffd23f"); bloc(x, 0, z, q.i, 0.25, 1.14, 1.36, "#ffd23f"); for (let k = 0; k < 6; k++) ampoule(x + Math.cos(k) * 0.8, 1.3, z + Math.sin(k) * 0.8, c, 0.25); }
    else if (q.t === "renne") { for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; ampoule(x + Math.cos(a) * 0.9, 1.2 + Math.sin(a) * 0.4, z, BLANC, 0.22); } for (const [dx, dy] of [[0.9, 1.6], [1.1, 2], [1.3, 2.3], [1, 2.4], [1.5, 2.5], [-0.6, 0.6], [-0.6, 0.2], [0.6, 0.6], [0.6, 0.2]]) ampoule(x + dx, dy, z, BLANC, 0.22); }
    else if (q.t === "boule") { bloc(x, 0, z, 0, 0.05, 1.2, 0.05, "#2a2430", "sol", G.cyl); for (let k = 0; k < 18; k++) { const a = k * 2.4, y = (k / 17) * 2 - 1, R = Math.sqrt(1 - y * y); ampoule(x + Math.cos(a) * R * 0.8, 2 + y * 0.8, z + Math.sin(a) * R * 0.8, c, 0.26); } }
    else { bloc(x, 0, z, 0, 0.05, 2.6, 0.05, "#2a2430", "sol", G.cyl); for (let k = 0; k < 20; k++) { const a = (k / 20) * TAU, R = k % 4 < 2 ? 1.1 : 0.45; ampoule(x + Math.cos(a - Math.PI / 2) * R, 3.4 - Math.sin(a - Math.PI / 2) * R, z, "#ffd23f", 0.26); } }
  }
  E.cadeaux.forEach((c, i) => {
    const teinte = ["#c4202c", "#1f7a4d", "#2c5cb4"][i % 3];
    bloc(c.x, 0, c.y, 0, c.L, c.H * 0.86, c.W, teinte); bloc(c.x, c.H * 0.86, c.y, 0, c.L * 1.06, c.H * 0.16, c.W * 1.06, teinte);
    bloc(c.x, 0, c.y, 0, c.L * 1.08, c.H * 1.03, Math.min(2.4, c.W * 0.14), "#ffd23f"); bloc(c.x, 0, c.y, 0, Math.min(2.4, c.L * 0.14), c.H * 1.03, c.W * 1.08, "#ffd23f");
    for (const s of [-1, 1]) bloc(c.x + s * c.L * 0.12, c.H * 1.02, c.y, s * 0.6, c.L * 0.22, c.H * 0.25, 0.6, "#ffd23f", "sol", G.boule);
    ampoule(c.x, c.H * 1.4, c.y, "#ffd23f", 5, -1);
  });
  for (const m of E.metros) { bloc(m.x, 0, m.y, 0, 0.12, 3.4, 0.12, "#262a3a", "sol", G.cyl); bloc(m.x, 3.2, m.y, 0, 1.2, 1.2, 0.18, "#2d6fdd", "lueur"); ampoule(m.x, 3.8, m.y, "#5c9bff", 3, -1); }
  {
    const k = E.kiosqueGodin;
    bloc(k.x, 0, k.y, 0, 3.6, 2.5, 5, "#7c4e2e"); for (const s of [-1, 1]) bloc(k.x + s * 1.05, 2.5, k.y, 0, 2.5, 0.12, 5.6, k.c, "sol", G.boite, 0, -s * 0.55);
    bloc(k.x + 1.81, 1, k.y, 0, 0.05, 1.05, 4.2, "#ffd488", "lueur"); ampoule(k.x, 3.5, k.y, CHAUD, 4, -1);
    const [mx, mz] = D.places.macadam;
    bloc(mx, 0, mz, 0, 0.12, 4.4, 0.12, "#262a3a", "sol", G.cyl); bloc(mx, 4.6, mz, 0, 0.9, 0.9, 0.9, "#ffd23f", "lueur", G.boule);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; for (const R of [1.4, 2, 2.6]) ampoule(mx + Math.cos(a) * R, 4.6 + Math.sin(a) * R, mz, MULTI[i % 6], 0.3); }
    ampoule(mx, 4.6, mz, "#ffd23f", 5, -1);
  }
  for (const q of E.places) for (const o of q.objets) {
    if (o.t === "fort") { bloc(o.x, 0, o.y, 0, 5, 1.3, 2.4, "#eef3ff"); for (let k = -2; k <= 2; k++) bloc(o.x + k * 1.05, 1.3, o.y, 0, 0.6, 0.5, 2.4, "#eef3ff"); }
    else if (o.t === "champignon") { bloc(o.x, 0, o.y, 0, 0.35, o.h * 0.4, 0.35, "#efe6d6", "sol", G.cyl); bloc(o.x, o.h * 0.4, o.y, o.k, o.r * 0.55, o.h * 0.25, o.r * 0.55, "#4f8dff", "lueur", G.boule); ampoule(o.x, o.h * 0.5, o.y, "#4f8dff", 3, -1); }
    else if (o.t === "bonhomme") { for (const [y, s] of [[0.45, 0.5], [1.15, 0.36], [1.65, 0.25]]) bloc(o.x, y, o.y, 0, s, s, s, "#f4f8ff", "sol", G.boule); bloc(o.x, 1.85, o.y, 0, 0.2, 0.3, 0.2, "#1a1c2a", "sol", G.cyl); bloc(o.x + 0.25, 1.65, o.y, Math.PI / 2, 0.06, 0.3, 0.06, "#ff8a2b", "sol", G.cone, Math.PI / 2); }
  }

  const statique = new THREE.Group();
  const [tFen, tLum] = textures(renderer);
  const mSol = new THREE.MeshLambertMaterial({ vertexColors: true });
  const mMurs = new THREE.MeshLambertMaterial({ vertexColors: true, map: tFen, emissiveMap: tLum, emissive: 0xffffff });
  const mLueur = new THREE.MeshBasicMaterial({ vertexColors: true });
  const mFlaque = matFlaque(), mFeux = matFeux(LOIN), horloges = [mFeux];
  const groupes = [];
  for (const t of tuiles.values()) {
    const g = new THREE.Group();
    g.userData = { cx: t.cx, cz: t.cz };
    if (t.sol.p.length) g.add(new THREE.Mesh(geo(t.sol), mSol));
    if (t.murs.p.length) g.add(new THREE.Mesh(geo(t.murs), mMurs));
    if (t.lueur.p.length) g.add(new THREE.Mesh(geo(t.lueur), mLueur));
    if (t.flaques.p.length) { const m = new THREE.Mesh(geo(t.flaques, "teinte"), mFlaque); m.renderOrder = 1; g.add(m); }
    if (t.feux.p.length) { const p = nuageFeux(t.feux, mFeux); p.renderOrder = 2; g.add(p); }
    statique.add(g); groupes.push(g);
  }
  scene.add(statique);

  const sol = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#8796c2" }));
  scene.add(sol);

  const haut = (x, z) => { const e = Math.min(1, Math.max(0, (-1450 - x) / 320)); return e * e * (3 - 2 * e) * (170 * Math.exp(-(((x + 2350) / 640) ** 2) - (((z - 250) / 1000) ** 2)) + 120 * Math.exp(-(((x + 2800) / 520) ** 2) - (((z + 750) / 560) ** 2))); };
  {
    const L = lot(), N = 64, x0 = -3800, x1 = -1440, z0 = -1500, z1 = 2000, sombre = new THREE.Color("#1b2341"), neige = new THREE.Color("#4a5a8c");
    const P = (i, j) => { const x = x0 + ((x1 - x0) * i) / N, z = z0 + ((z1 - z0) * j) / N; return [x, haut(x, z) + (hash(i * 31 + j) - 0.5) * 4, z]; };
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
      for (const [p, q, s] of [[a, d, c], [a, c, b]]) {
        V1.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); V2.set(s[0] - p[0], s[1] - p[1], s[2] - p[2]); V1.cross(V2).normalize();
        if (V1.y < 0) V1.negate();
        const t = new THREE.Color().copy(sombre).lerp(neige, hash(i * 7 + j * 13) * 0.5 + Math.min(1, p[1] / 200) * 0.3);
        for (const v of [p, q, s]) som(L, v[0], v[1], v[2], V1.x, V1.y, V1.z, t);
      }
    }
    const g = geo(L), m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }));
    scene.add(m);
    const cx = -2120, cz = 140, cy = haut(cx, cz) - 2, cr = lot();
    ajouter(cr, G.boite, poser(cx, cy, cz, 0.3, 2, 33, 2), coul("#f3eeff")); ajouter(cr, G.boite, poser(cx, cy + 22, cz, 0.3, 2, 2, 12), coul("#f3eeff"));
    scene.add(new THREE.Mesh(geo(cr), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })));
    const F = { p: [], c: [], s: [], f: [] };
    for (let k = 0; k < 12; k++) { F.p.push(cx, cy + 3 + k * 2.6, cz); F.c.push(0.9, 0.88, 1); F.s.push(14); F.f.push(-1); }
    for (let k = -2; k <= 2; k++) { F.p.push(cx - Math.sin(0.3) * k * 2.4, cy + 23, cz - Math.cos(0.3) * k * 2.4); F.c.push(0.9, 0.88, 1); F.s.push(14); F.f.push(-1); }
    for (let k = 0; k < 160; k++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), y = haut(x, z); if (y > 25) { F.p.push(x, y + 2, z); const c = srgb(k % 3 ? LAMPE : "#cfe0ff"); F.c.push(...c); F.s.push(3.5); F.f.push(r() * 9); } }
    const mm = matFeux(1e5, 0.4);
    scene.add(nuageFeux(F, mm));
    horloges.push(mm);
  }

  return { groupes, grille, CEL, horloges };
}

function ciel(scene, lent) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(5000, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vD; void main() { vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `varying vec3 vD; void main() { float h = max(vD.y, 0.0); vec3 c = mix(vec3(0.12, 0.135, 0.27), vec3(0.016, 0.024, 0.07), pow(h, 0.55)); c += vec3(0.045, 0.04, 0.045) * exp(-h * 14.0); gl_FragColor = vec4(c, 1.0); }`,
  }));
  m.renderOrder = -1; m.frustumCulled = false;
  scene.add(m);
  const r = alea(3), F = { p: [], c: [], s: [], f: [] };
  for (let k = 0; k < 1400; k++) {
    const a = r() * TAU, y = 0.08 + r() * 0.92, R = Math.sqrt(1 - y * y), b = 0.5 + r() * 0.5;
    F.p.push(Math.cos(a) * R * 4500, y * 4500, Math.sin(a) * R * 4500); F.c.push(b * 0.8, b * 0.85, b); F.s.push(9 + r() * 14); F.f.push(r() * 9);
  }
  const etoiles = nuageFeux(F, matFeux(1e6, lent ? 0 : 1));
  etoiles.frustumCulled = false;
  scene.add(etoiles);
  return etoiles.material;
}

function neige(scene) {
  const n = 2600, r = alea(5), g = new THREE.BufferGeometry(), p = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) p[i] = r();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const m = new THREE.ShaderMaterial({
    uniforms: { temps: { value: 0 }, cam: { value: new THREE.Vector3() }, echelle: { value: 600 } },
    vertexShader: `uniform float temps, echelle; uniform vec3 cam; varying float vA;
      void main() { vec3 q = position * 50.0; q.y -= temps * (0.8 + position.x * 0.7); q.x += sin(temps * 0.6 + position.z * 30.0) * 1.2; q.z += cos(temps * 0.5 + position.y * 20.0) * 0.8;
        vec3 w = mod(q - cam + 25.0, 50.0) - 25.0 + cam; vec4 mv = modelViewMatrix * vec4(w, 1.0); float d = max(0.1, -mv.z);
        vA = 1.0 - smoothstep(12.0, 25.0, length(w - cam)); gl_PointSize = clamp(0.07 * echelle / d, 1.0, 9.0); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard; gl_FragColor = vec4(vec3(0.95, 0.97, 1.0) * (1.0 - r) * vA * 0.85, 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const o = new THREE.Points(g, m);
  o.frustumCulled = false;
  scene.add(o);
  return m;
}

function acteurs(scene) {
  const mL = new THREE.MeshLambertMaterial({ vertexColors: true }), mB = new THREE.MeshBasicMaterial({ vertexColors: true });
  const modele = (f) => { const L = lot(); f((g, x, y, z, sx, sy, sz, h, rx = 0, rz = 0, yaw = 0) => ajouter(L, g, poser(x, y, z, yaw, sx, sy, sz, rx, rz), coul(h))); return geo(L); };
  const inst = (g, m, n, teinte) => {
    const o = new THREE.InstancedMesh(g, m, n);
    o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (teinte) { o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); o.instanceColor.setUsage(THREE.DynamicDrawUsage); }
    o.frustumCulled = false; o.count = 0; scene.add(o);
    return o;
  };
  const corps = inst(modele((a) => {
    a(G.boite, 0, 0, -0.09, 0.22, 0.82, 0.16, "#1d1f2e"); a(G.boite, 0, 0, 0.09, 0.22, 0.82, 0.16, "#1d1f2e");
    a(G.boite, 0, 0.78, 0, 0.32, 0.66, 0.46, "#ffffff"); a(G.boite, 0, 0.84, -0.29, 0.13, 0.56, 0.12, "#e8e8e8"); a(G.boite, 0, 0.84, 0.29, 0.13, 0.56, 0.12, "#e8e8e8");
  }), mL, 3000, true);
  const tete = inst(modele((a) => { a(G.boule, 0, 1.58, 0, 0.14, 0.15, 0.14, "#f0c3a0"); a(G.boite, 0, 1.36, 0, 0.18, 0.1, 0.3, "#d7dbe6"); }), mL, 3000);
  const tuque = inst(modele((a) => { a(G.cone, 0, 1.62, 0, 0.15, 0.26, 0.15, "#ffffff"); a(G.boule, 0, 1.9, 0, 0.06, 0.06, 0.06, "#ffffff"); }), mL, 3000, true);
  const velo = inst(modele((a) => {
    for (const x of [-0.52, 0.52]) a(G.roue, x, 0.34, 0, 0.34, 0.34, 0.05, "#16171f");
    a(G.boite, 0, 0.5, 0, 0.95, 0.05, 0.05, "#c7ccd8", 0, -0.35); a(G.boite, 0.05, 0.78, 0, 0.75, 0.05, 0.05, "#c7ccd8"); a(G.boite, 0.42, 0.86, 0, 0.06, 0.1, 0.5, "#c7ccd8");
  }), mL, 900);
  const auto = inst(modele((a) => {
    a(G.boite, 0, 0.28, 0, 4.3, 0.74, 1.8, "#ffffff"); a(G.boite, -0.25, 1.02, 0, 2.3, 0.6, 1.66, "#1c2438"); a(G.boite, -0.25, 1.6, 0, 2.1, 0.06, 1.6, "#ffffff");
    for (const x of [-1.35, 1.35]) for (const z of [-0.82, 0.82]) a(G.roue, x, 0.34, z, 0.34, 0.34, 0.24, "#111218");
  }), mL, 500, true);
  const autobus = inst(modele((a) => {
    a(G.boite, 0, 0.35, 0, 12, 1.35, 2.55, "#0b6bbf"); a(G.boite, 0, 2.75, 0, 12, 0.5, 2.55, "#f1f5ff");
    for (const x of [-3.6, 3.8]) for (const z of [-1.2, 1.2]) a(G.roue, x, 0.5, z, 0.5, 0.5, 0.3, "#111218");
  }), mL, 120);
  const vitres = inst(modele((a) => { a(G.boite, 0, 1.7, 0, 11.6, 1.05, 2.58, "#ffe2a0"); a(G.boite, 6.01, 1.6, 0, 0.02, 1.4, 2.2, "#bfe0ff"); }), mB, 120);
  const souffleuse = inst(modele((a) => {
    a(G.boite, 2.6, 0.6, 0, 2.4, 2, 2.4, "#ffa21f"); a(G.boite, 2.9, 1.6, 0, 1.4, 0.9, 2.2, "#24304a"); a(G.boite, -1.4, 0.6, 0, 5.4, 2.2, 2.5, "#eaf1ff");
    a(G.boite, 4.4, 0.1, 0, 0.3, 1.1, 3.6, "#ffcf33", 0, 0.3); for (const x of [-2.8, -0.6, 2.6]) for (const z of [-1.1, 1.1]) a(G.roue, x, 0.55, z, 0.55, 0.55, 0.35, "#111218");
  }), mL, 200);
  const g = new THREE.BufferGeometry(), N = 4000;
  const P = new Float32Array(N * 3), C = new Float32Array(N * 3), T = new Float32Array(N), F = new Float32Array(N).fill(-1);
  g.setAttribute("position", new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("teinte", new THREE.BufferAttribute(C, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("taille", new THREE.BufferAttribute(T, 1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("phase", new THREE.BufferAttribute(F, 1));
  const mat = matFeux(LOIN);
  const feux = new THREE.Points(g, mat);
  feux.frustumCulled = false; feux.renderOrder = 3; scene.add(feux);
  return { corps, tete, tuque, velo, auto, autobus, vitres, souffleuse, feux, mat, P, C, T, N };
}

export function creer(S, { canvas, pause, lent, sortir }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: (devicePixelRatio || 1) < 2, powerPreference: "high-performance" });
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#2a2d50", 25, LOIN);
  const camera = new THREE.PerspectiveCamera(70, 1, 0.4, 9000);
  camera.rotation.order = "YXZ";
  scene.add(new THREE.HemisphereLight("#8494d6", "#3a2f45", 2.1));
  const lune = new THREE.DirectionalLight("#b3c3ff", 0.7);
  lune.position.set(-0.4, 1, 0.6); scene.add(lune);
  const M = construire(S, scene, renderer);
  const mEtoiles = ciel(scene, lent);
  const flocons = lent ? null : neige(scene);
  const A = acteurs(scene);
  const horloges = [...M.horloges, mEtoiles, A.mat], echelles = flocons ? [...horloges, flocons] : horloges;
  const E = S.etat(), sur = S.sur;

  let actif = false, raf = 0, avant = 0, temps = 0, yaw = 0, pitch = 0, pas = 0, ratio = Math.min(1.5, devicePixelRatio || 1), lentes = 0, rapides = 0;
  const pos = new THREE.Vector3(), touches = new Set(), manette = { x: 0, y: 0, id: null }, regard = { id: null, x: 0, y: 0 };
  const ui = document.getElementById("rue-ui"), aide = document.getElementById("rue-aide"), pad = document.getElementById("manette"), bouton = pad.firstElementChild;

  function dedansBat(x, z) {
    const l = M.grille.get(Math.floor(x / M.CEL) * 10000 + Math.floor(z / M.CEL));
    if (!l) return false;
    for (const b of l) {
      if (x < b.bb[0] || x > b.bb[2] || z < b.bb[1] || z > b.bb[3]) continue;
      const p = b.p;
      let r = false;
      for (let i = 1, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < ((p[j] - p[i]) * (z - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) r = !r;
      if (r) return true;
    }
    return false;
  }
  const libre = (x, z) => !dedansBat(x, z) && !dedansBat(x + 0.35, z) && !dedansBat(x - 0.35, z) && !dedansBat(x, z + 0.35) && !dedansBat(x, z - 0.35);

  function taille() {
    const w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const e = (h * ratio) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    for (const m of echelles) m.uniforms.echelle.value = e;
  }

  const MO = new THREE.Object3D();
  function placer(o, i, x, y, z, a, s = 1, rz = 0) { MO.position.set(x, y, z); MO.rotation.set(0, a, rz); MO.scale.setScalar(s); MO.updateMatrix(); o.setMatrixAt(i, MO.matrix); }
  function remplir() {
    const R2 = RAYON * RAYON, cx = pos.x, cz = pos.z;
    let np = 0, nv = 0, na = 0, nb = 0, ns = 0, nf = 0;
    const proche = (x, z) => (x - cx) ** 2 + (z - cz) ** 2 < R2;
    const lum = (x, y, z, h, s) => { if (nf >= A.N) return; const c = srgb(h), k = nf * 3; A.P[k] = x; A.P[k + 1] = y; A.P[k + 2] = z; A.C[k] = c[0]; A.C[k + 1] = c[1]; A.C[k + 2] = c[2]; A.T[nf++] = s; };
    const gens = (x, y, z, a, m, t, s = 1, rz = 0) => {
      if (np >= 3000) return;
      placer(A.corps, np, x, y, z, a, s, rz); A.tete.setMatrixAt(np, MO.matrix); A.tuque.setMatrixAt(np, MO.matrix);
      A.corps.setColorAt(np, coul(m)); A.tuque.setColorAt(np, coul(t)); np++;
    };
    const cap = (ux, uz) => Math.atan2(-uz, ux);
    for (const p of E.pietons) { const b = sur(p.l, p.d, p.dec); if (proche(b.x, b.y)) gens(b.x, Math.abs(Math.sin(p.f)) * 0.05, b.y, cap(b.ux * p.s, b.uy * p.s), p.m, p.t); }
    for (const p of E.skieurs) { const b = sur(p.l, p.d, p.dec); if (proche(b.x, b.y)) gens(b.x, 0.05, b.y, cap(b.ux * p.s, b.uy * p.s), p.m, p.t, 1, -0.2); }
    for (const p of E.patineurs) if (proche(p.x, p.y)) gens(p.x, 0.12, p.y, -p.a, p.m, p.t, 1, Math.sin(p.f) * 0.12);
    for (const m of E.marches) for (const p of m.gens) { const x = p.x + Math.cos(p.f) * p.r, z = p.y + Math.sin(p.f) * p.r * 3; if (proche(x, z)) gens(x, 0, z, p.f * 3, p.m, p.t); }
    for (const p of E.godin) if (proche(p.x, p.y)) gens(p.x + Math.cos(p.f) * p.r, 0, p.y + Math.sin(p.f) * p.r, p.f * 2, p.m, p.t);
    for (const q of E.places) for (const p of q.enfants) if (proche(p.x, p.y)) gens(p.x, p.pelle ? Math.abs(Math.sin(p.f)) * 0.05 : 0, p.y, p.f, p.m, p.t, 0.7);
    for (const p of E.velos) {
      const b = sur(p.l, p.d, p.dec);
      if (!proche(b.x, b.y) || nv >= 900) continue;
      const ux = b.ux * p.s, uz = b.uy * p.s, a = cap(ux, uz);
      placer(A.velo, nv++, b.x, 0, b.y, a); gens(b.x - ux * 0.1, 0.42, b.y - uz * 0.1, a, p.m, p.t, 1, -0.25);
      lum(b.x + ux * 0.9, 0.9, b.y + uz * 0.9, "#eaffff", 0.5); lum(b.x - ux * 0.85, 0.8, b.y - uz * 0.85, "#ff3b3b", 0.35);
    }
    const vehicule = (o, i, b, s, long, hauteur, x0 = 0) => {
      const ux = b.ux * s, uz = b.uy * s;
      placer(o, i, b.x, 0, b.y, cap(ux, uz));
      for (const e of [-0.7, 0.7]) { lum(b.x + ux * long - uz * e, hauteur, b.y + uz * long + ux * e, "#fff2cf", 0.9); lum(b.x - ux * long - uz * e, hauteur + x0, b.y - uz * long + ux * e, "#ff3b3b", 0.5); }
    };
    for (const v of E.autos) { const b = sur(v.l, v.d, v.dec * v.s); if (proche(b.x, b.y) && na < 500) { A.auto.setColorAt(na, coul(v.c)); vehicule(A.auto, na++, b, v.s, 2.2, 0.7); } }
    for (const v of E.bus) { const b = sur(v.l, v.d, v.dec * v.s); if (proche(b.x, b.y) && nb < 120) { placer(A.vitres, nb, b.x, 0, b.y, cap(b.ux * v.s, b.uy * v.s)); vehicule(A.autobus, nb++, b, v.s, 6.05, 0.9, 0.4); } }
    for (const v of E.convois) {
      const b = sur(v.l, v.d, v.dec * v.s);
      if (!proche(b.x, b.y) || ns >= 200) continue;
      vehicule(A.souffleuse, ns++, b, v.s, 3.9, 1);
      const ux = b.ux * v.s, uz = b.uy * v.s, f = Math.max(0, Math.sin(temps * 7 + v.v * 9));
      lum(b.x + ux * 2.6, 2.8, b.y + uz * 2.6, "#ffab2e", 0.6 + f * 1.8);
    }
    A.corps.count = A.tete.count = A.tuque.count = np; A.velo.count = nv; A.auto.count = na; A.autobus.count = A.vitres.count = nb; A.souffleuse.count = ns;
    for (const o of [A.corps, A.tete, A.tuque, A.velo, A.auto, A.autobus, A.vitres, A.souffleuse]) { o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
    const g = A.feux.geometry;
    g.setDrawRange(0, nf);
    for (const n of ["position", "teinte", "taille"]) { const at = g.attributes[n]; at.clearUpdateRanges(); at.addUpdateRange(0, nf * at.itemSize); at.needsUpdate = true; }
  }

  function bouger(dt) {
    let av = 0, la = 0;
    if (touches.has("KeyW") || touches.has("ArrowUp")) av++;
    if (touches.has("KeyS") || touches.has("ArrowDown")) av--;
    if (touches.has("KeyD") || touches.has("ArrowRight")) la++;
    if (touches.has("KeyA") || touches.has("ArrowLeft")) la--;
    av -= manette.y; la += manette.x;
    const n = Math.hypot(av, la);
    if (n > 1) { av /= n; la /= n; }
    if (touches.has("KeyQ")) yaw += dt * 1.8;
    if (touches.has("KeyE")) yaw -= dt * 1.8;
    const v = (touches.has("ShiftLeft") || touches.has("ShiftRight") ? 13 : 4.6) * dt, sy = Math.sin(yaw), cy = Math.cos(yaw);
    const dx = (-sy * av + cy * la) * v, dz = (-cy * av - sy * la) * v;
    if (dx || dz) {
      if (libre(pos.x + dx, pos.z + dz)) { pos.x += dx; pos.z += dz; }
      else if (libre(pos.x + dx, pos.z)) pos.x += dx;
      else if (libre(pos.x, pos.z + dz)) pos.z += dz;
      pas += Math.hypot(dx, dz) * 1.9;
    }
    camera.position.set(pos.x, OEIL + (lent ? 0 : Math.sin(pas) * 0.045), pos.z);
    camera.rotation.set(pitch, yaw, 0);
  }

  function image(now) {
    if (!actif) return;
    raf = requestAnimationFrame(image);
    if (document.hidden) { avant = now; return; }
    const brut = (now - avant) / 1000, dt = Math.min(0.05, brut);
    avant = now;
    if (!pause()) { S.avancer(dt); temps += dt; }
    bouger(dt);
    remplir();
    for (const m of horloges) m.uniforms.temps.value = temps;
    if (flocons) { flocons.uniforms.temps.value += dt; flocons.uniforms.cam.value.copy(camera.position); }
    const L2 = (LOIN + TUILE) ** 2;
    for (const g of M.groupes) g.visible = (g.userData.cx - pos.x) ** 2 + (g.userData.cz - pos.z) ** 2 < L2;
    renderer.render(scene, camera);
    if (brut > 0 && brut < 0.4) {
      if (brut > 0.028) { lentes++; rapides = 0; } else if (brut < 0.0175) { rapides++; lentes = 0; }
      if (lentes > 40 && ratio > 0.6) { ratio = Math.max(0.6, ratio - 0.25); lentes = 0; taille(); }
      if (rapides > 240 && ratio < Math.min(1.5, devicePixelRatio || 1)) { ratio = Math.min(1.5, ratio + 0.25); rapides = 0; taille(); }
    }
  }

  const clavier = (e) => {
    if (!actif) return;
    if (e.key === "Escape") { e.preventDefault(); quitter(); return; }
    if (["KeyW", "KeyA", "KeyS", "KeyD", "KeyQ", "KeyE", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "ShiftLeft", "ShiftRight"].includes(e.code)) {
      e.preventDefault();
      if (e.type === "keydown") { touches.add(e.code); cacherAide(); } else touches.delete(e.code);
    }
  };
  addEventListener("keydown", clavier);
  addEventListener("keyup", clavier);
  addEventListener("blur", () => touches.clear());
  canvas.addEventListener("pointerdown", (e) => { if (regard.id !== null) return; regard.id = e.pointerId; regard.x = e.clientX; regard.y = e.clientY; canvas.setPointerCapture(e.pointerId); canvas.classList.add("tire"); cacherAide(); });
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerId !== regard.id) return;
    const k = e.pointerType === "touch" ? 0.0065 : 0.0042;
    yaw += (e.clientX - regard.x) * k; pitch = Math.max(-1.35, Math.min(1.35, pitch + (e.clientY - regard.y) * k));
    regard.x = e.clientX; regard.y = e.clientY;
  });
  const lacher = (e) => { if (e.pointerId === regard.id) { regard.id = null; canvas.classList.remove("tire"); } };
  canvas.addEventListener("pointerup", lacher); canvas.addEventListener("pointercancel", lacher);
  const tirer = (e) => {
    const r = pad.getBoundingClientRect(), R = r.width / 2;
    let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R;
    const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; }
    manette.x = x; manette.y = y; bouton.style.transform = `translate(${x * R * 0.6}px, ${y * R * 0.6}px)`;
  };
  pad.addEventListener("pointerdown", (e) => { manette.id = e.pointerId; pad.setPointerCapture(e.pointerId); tirer(e); cacherAide(); });
  pad.addEventListener("pointermove", (e) => { if (e.pointerId === manette.id) tirer(e); });
  const relacher = (e) => { if (e.pointerId !== manette.id) return; manette.id = null; manette.x = manette.y = 0; bouton.style.transform = ""; };
  pad.addEventListener("pointerup", relacher); pad.addEventListener("pointercancel", relacher);
  addEventListener("resize", () => { if (actif) taille(); });
  document.getElementById("remonter").addEventListener("click", () => quitter());

  let minuterie = 0;
  function cacherAide() { clearTimeout(minuterie); aide.classList.add("cache"); }

  function quitter() {
    if (!actif) return;
    actif = false; cancelAnimationFrame(raf); touches.clear();
    canvas.hidden = true; ui.hidden = true;
    sortir({ x: pos.x, y: pos.z });
  }

  return {
    entrer(x, z) {
      let bx = x, bz = z;
      if (!libre(bx, bz)) {
        trouve: for (let r = 2; r < 120; r += 2) for (let k = 0; k < 24; k++) {
          const a = (k / 24) * TAU, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
          if (libre(px, pz)) { bx = px; bz = pz; break trouve; }
        }
      }
      pos.set(bx, 0, bz); yaw = 0; pitch = -0.04;
      canvas.hidden = false; ui.hidden = false; taille();
      aide.classList.remove("cache"); clearTimeout(minuterie); minuterie = setTimeout(cacherAide, 7000);
      actif = true; avant = performance.now(); raf = requestAnimationFrame(image);
      canvas.focus({ preventScroll: true });
    },
    quitter,
  };
}
