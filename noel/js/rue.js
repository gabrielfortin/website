import * as THREE from "./three.module.min.js";

const TAU = Math.PI * 2;
const ADDITIF = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
const MULTI = ["#ff3b3b", "#35e06a", "#3f8dff", "#ffd23f", "#ff8a2b", "#ff5fc4"];
const DORES = ["#ffc95c", "#ffe2a6", "#ffb53d"];
const CHAUD = "#ffc070", FROID = "#9ccbff", BLANC = "#fff0d2", LAMPE = "#ffd49a";
const BRIQUES = ["#8a4a3a", "#9a5f48", "#7a5246", "#a8745a", "#6e5856", "#8c6450", "#958373", "#b0684e", "#7d6a78"];
const MANTEAUX_RUE = ["#e4572e", "#29b6f6", "#ffd23f", "#9c6ade", "#3bb273", "#ff6fae", "#f4f1e8"];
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
  roue: gabarit(new THREE.CylinderGeometry(1, 1, 1, 14).rotateX(Math.PI / 2)),
  cone12: gabarit(new THREE.ConeGeometry(1, 1, 12, 1, true).translate(0, 0.5, 0)),
  sphere: gabarit(new THREE.SphereGeometry(1, 12, 8)),
  coneLum: gabarit(new THREE.ConeGeometry(1, 1, 20, 1, true).translate(0, -0.5, 0)),
  capsule: gabarit(new THREE.CapsuleGeometry(0.5, 1, 2, 8).translate(0, 1, 0).scale(1, 0.5, 1)),
};
const arrondi = (L, W, R) => { const s = new THREE.Shape(), x = L / 2, y = W / 2; s.moveTo(-x + R, -y); s.lineTo(x - R, -y); s.quadraticCurveTo(x, -y, x, -y + R); s.lineTo(x, y - R); s.quadraticCurveTo(x, y, x - R, y); s.lineTo(-x + R, y); s.quadraticCurveTo(-x, y, -x, y - R); s.lineTo(-x, -y + R); s.quadraticCurveTo(-x, -y, -x + R, -y); return s; };
const caisse = (L, W, R, h, y0, b = 0.06) => gabarit(new THREE.ExtrudeGeometry(arrondi(L, W, R), { depth: h, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 4 }).rotateX(-Math.PI / 2).translate(0, y0, 0));
const profilAuto = () => {
  const s = new THREE.Shape();
  s.moveTo(-2.12, 0.32); s.lineTo(-2.12, 0.8); s.quadraticCurveTo(-2.08, 0.98, -1.6, 1.0); s.lineTo(-1.12, 1.03); s.quadraticCurveTo(-0.85, 1.5, -0.35, 1.52);
  s.lineTo(0.5, 1.52); s.quadraticCurveTo(0.95, 1.48, 1.3, 1.04); s.lineTo(1.85, 0.98); s.quadraticCurveTo(2.15, 0.92, 2.15, 0.7); s.lineTo(2.15, 0.32); s.lineTo(-2.12, 0.32);
  const v = new THREE.Shape();
  v.moveTo(-1.0, 1.06); v.lineTo(-0.76, 1.44); v.lineTo(0.48, 1.46); v.lineTo(1.16, 1.07); v.lineTo(-1.0, 1.06);
  return [gabarit(new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.08, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, -0.8)), gabarit(new THREE.ExtrudeGeometry(v, { depth: 1.8, bevelEnabled: false }).translate(0, 0, -0.9))];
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
        gl_FragColor = vec4(pow((vC * (c * 1.3 + h) + vec3(c * 0.7)) * vF, vec3(2.2)) * 1.6, 1.0); }`,
    transparent: true, depthWrite: false, ...ADDITIF,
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

function viaduc(D) {
  const R = D.rues, od = D.odonymes || [], ids = [];
  R.forEach((q, i) => {
    if (!D.odo || od[D.odo[i]] !== "Avenue Van Horne" || q[0] < 5) return;
    for (let k = 1; k < q.length; k += 2) if (q[k] <= -1100 || q[k + 1] <= -1960) return;
    ids.push(i);
  });
  if (ids.length < 2) return null;
  const segs = ids.map((i) => { const q = R[i], a = []; for (let k = 1; k < q.length; k += 2) a.push([q[k], q[k + 1]]); return a; });
  const K = (p) => Math.round(p[0]) + "," + Math.round(p[1]), compte = new Map();
  for (const s of segs) for (const p of [s[0], s.at(-1)]) compte.set(K(p), (compte.get(K(p)) || 0) + 1);
  let n0 = null;
  for (const s of segs) for (const p of [s[0], s.at(-1)]) if (compte.get(K(p)) === 2 && (!n0 || p[0] < n0[0])) n0 = p;
  const pris = new Set(), chaines = [];
  segs.forEach((s0, i) => {
    let s = s0;
    if (K(s.at(-1)) === K(n0)) s = [...s].reverse();
    if (K(s[0]) !== K(n0) || pris.has(i)) return;
    pris.add(i);
    const ch = [...s];
    for (;;) {
      const j = segs.findIndex((t, k) => !pris.has(k) && (K(t[0]) === K(ch.at(-1)) || K(t.at(-1)) === K(ch.at(-1))));
      if (j < 0) break;
      pris.add(j);
      ch.push(...(K(segs[j][0]) === K(ch.at(-1)) ? segs[j] : [...segs[j]].reverse()).slice(1));
    }
    chaines.push(ch);
  });
  if (chaines.length < 2) return null;
  const cum = (P) => { const c = [0]; for (let i = 1; i < P.length; i++) c.push(c[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return c; };
  const at = (P, c, d) => { let i = 1; while (i < c.length - 1 && c[i] < d) i++; const t = Math.max(0, Math.min(1, (d - c[i - 1]) / (c[i] - c[i - 1] || 1))); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; };
  const [A, B] = chaines, ca = cum(A), cb = cum(B), N = 80, C = [], W = [];
  for (let k = 0; k <= N; k++) { const a = at(A, ca, (ca.at(-1) * k) / N), b = at(B, cb, (cb.at(-1) * k) / N); C.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); W.push(Math.hypot(a[0] - b[0], a[1] - b[1]) / 2 + 6.5); }
  const cc = cum(C), L = cc.at(-1), P0 = 268, P1 = 325, QP = 2.6, QR = 3.2;
  const H = (s) => { const t = Math.max(0, Math.min(1, s / 110)); return 7.5 * t * t * (3 - 2 * t); };
  const seg = (s) => { let i = 1; while (i < N && cc[i] < s) i++; return [i, Math.max(0, Math.min(1, (s - cc[i - 1]) / (cc[i] - cc[i - 1] || 1)))]; };
  const largeur = (s) => { const [i, u] = seg(s); return W[i - 1] + (W[i] - W[i - 1]) * u; };
  const point = (s, t) => { const [i, u] = seg(s), [ax, az] = C[i - 1], [bx, bz] = C[i], k = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / k, uz = (bz - az) / k; return [ax + (bx - ax) * u - uz * t, az + (bz - az) * u + ux * t, ux, uz]; };
  const proj = (x, z) => {
    let m = null;
    for (let i = 0; i < N; i++) {
      const [ax, az] = C[i], [bx, bz] = C[i + 1], dx = bx - ax, dz = bz - az, n = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / n));
      const d = Math.hypot(x - ax - u * dx, z - az - u * dz);
      if (!m || d < m.d) { const k = Math.sqrt(n); m = { d, s: cc[i] + u * k, t: ((x - ax) * -dz + (z - az) * dx) / k, w: W[i] + (W[i + 1] - W[i]) * u }; }
    }
    return m;
  };
  const WP = largeur((P0 + P1) / 2) - 1.5, FB = (P0 + P1) / 2;
  const quart = (u) => (u <= 0 ? 0 : QR - Math.sqrt(QR * QR - Math.min(u, QP) ** 2));
  const hs = (s, t) => {
    if (s < P0 || s > P1 || Math.abs(t) > WP) return 0;
    let h = Math.max(quart(P0 + 1 + QP - s), quart(s - (P1 - 1 - QP)));
    if (Math.abs(t) < 3) { const a = Math.abs(s - FB); h = Math.max(h, a < 5 ? 0.6 : a < 7 ? (0.6 * (7 - a)) / 2 : 0); }
    return h;
  };
  const dans = (m) => m.s > 0.05 && m.s < L - 0.05 && Math.abs(m.t) < m.w;
  return { ids, C, W, cc, L, N, H, P0, P1, QP, QR, WP, FB, hs, proj, point, largeur, dans, piles: [] };
}
function quadL(L, a, b, c, d, n, col, uv) {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  let P = [a, b, c, d], U = uv || [[0, 0], [0, 0], [0, 0], [0, 0]];
  if ((uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2] < 0) { P = [a, d, c, b]; U = [U[0], U[3], U[2], U[1]]; }
  for (const k of [0, 1, 2, 0, 2, 3]) som(L, P[k][0], P[k][1], P[k][2], n[0], n[1], n[2], col, U[k][0], U[k][1]);
}
function pierres(renderer) {
  const T = HQ ? 512 : 256, k = T / 256, [cv, x] = toile(T), [hc, h] = toile(T), r = alea(67), teintes = [143, 157, 133, 167, 150, 138];
  x.fillStyle = "#62656c"; x.fillRect(0, 0, T, T); h.fillStyle = "#3c3c3c"; h.fillRect(0, 0, T, T);
  for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) {
    const px = (i * 64 + (j % 2 ? 32 : 0)) * k, py = j * 32 * k, w = 60 * k, hh = 28 * k, v = teintes[Math.floor(r() * teintes.length)];
    x.fillStyle = `rgb(${v},${v + 2},${v + 7})`; x.fillRect(px + 2 * k, py + 2 * k, w, hh);
    const g = h.createRadialGradient(px + w / 2, py + hh / 2, 2, px + w / 2, py + hh / 2, w * 0.7); g.addColorStop(0, "#e0e0e0"); g.addColorStop(1, "#9a9a9a");
    h.fillStyle = g; h.fillRect(px + 2 * k, py + 2 * k, w, hh);
    for (let m = 0; m < 30; m++) { const sx = px + 2 * k + r() * w, sy = py + 2 * k + r() * hh, sz = (1 + r() * 3) * k, c = Math.round(v * (0.85 + r() * 0.3)); x.fillStyle = `rgba(${c},${c},${c + 6},0.6)`; x.fillRect(sx, sy, sz, sz); }
    for (let m = 0; m < 6; m++) { const sx = px + 2 * k + r() * w, sy = py + 2 * k + r() * hh; h.fillStyle = `rgba(80,80,80,0.5)`; h.fillRect(sx, sy, (3 + r() * 8) * k, (1 + r() * 2) * k); }
  }
  x.fillStyle = "rgba(255,255,255,0.55)"; for (let j = 0; j < 8; j++) x.fillRect(0, j * 32 * k + 1, T, 1.5 * k);
  return { map: texture(cv, renderer), normal: texture(relief(h, T, 3), renderer, false) };
}
function paves(renderer) {
  const T = HQ ? 512 : 256, k = T / 256, [cv, x] = toile(T), [hc, h] = toile(T), r = alea(61), teintes = ["#8a4b3a", "#7a3f30", "#94553f", "#6e3a2e", "#85483a", "#9a5a45"];
  x.fillStyle = "#4a3934"; x.fillRect(0, 0, T, T); h.fillStyle = "#303030"; h.fillRect(0, 0, T, T);
  const lw = 32 * k, lh = 16 * k;
  for (let j = 0; j < T / lh; j++) for (let i = -1; i < T / lw; i++) {
    const px = i * lw + (j % 2 ? lw / 2 : 0);
    x.fillStyle = teintes[Math.floor(r() * teintes.length)]; x.fillRect(px + 1.5 * k, j * lh + 1.5 * k, lw - 3 * k, lh - 3 * k);
    x.fillStyle = `rgba(255,255,255,${r() * 0.08})`; x.fillRect(px + 1.5 * k, j * lh + 1.5 * k, lw - 3 * k, 3 * k);
    const g = h.createRadialGradient(px + lw / 2, j * lh + lh / 2, 1, px + lw / 2, j * lh + lh / 2, lw * 0.6); g.addColorStop(0, "#e8e8e8"); g.addColorStop(1, "#a0a0a0");
    h.fillStyle = g; h.fillRect(px + 1.5 * k, j * lh + 1.5 * k, lw - 3 * k, lh - 3 * k);
  }
  for (let m = 0; m < 140 * k; m++) { const px = r() * T, py = r() * T; x.fillStyle = `rgba(235,240,255,${0.12 + r() * 0.22})`; x.fillRect(px, py, (1 + r()) * k, (1 + r()) * k); }
  return { map: texture(cv, renderer), normal: texture(relief(h, T, 3), renderer, false) };
}
function enseignes(noms, renderer) {
  const C = 4, w = 256, h = 64, H = 2 ** Math.ceil(Math.log2(Math.ceil(noms.length / C) * h)), cv = document.createElement("canvas"), x = cv.getContext("2d");
  cv.width = C * w; cv.height = H;
  const fonds = ["#1d1b26", "#2a1f1b", "#14232a", "#2b1a24", "#1b2a1e"], textes = ["#ffd98a", "#ff8fb1", "#8fe3ff", "#c6ff8f", "#fff1d6", "#ffb36b"];
  x.textAlign = "center"; x.textBaseline = "middle";
  noms.forEach((nom, i) => {
    const X0 = (i % C) * w, Y0 = Math.floor(i / C) * h, tc = textes[i % textes.length];
    x.fillStyle = fonds[i % fonds.length]; x.fillRect(X0, Y0, w, h);
    x.strokeStyle = tc; x.lineWidth = 3; x.strokeRect(X0 + 5, Y0 + 5, w - 10, h - 10);
    let t = 34; do { x.font = `600 ${t}px Poppins, sans-serif`; t--; } while (x.measureText(nom).width > w - 34 && t > 12);
    x.shadowColor = tc; x.shadowBlur = 10; x.fillStyle = tc; x.fillText(nom, X0 + w / 2, Y0 + h / 2 + 2); x.shadowBlur = 0;
  });
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return { tex, uv: (i) => { const c = i % C, r = Math.floor(i / C); return [c / C, 1 - ((r + 1) * h) / H, (c + 1) / C, 1 - (r * h) / H]; } };
}
function panneaux(noms, renderer) {
  const C = 8, w = 256, h = 48, H = 2 ** Math.ceil(Math.log2(Math.max(64, Math.ceil(noms.length / C) * h))), cv = document.createElement("canvas");
  cv.width = C * w; cv.height = H;
  const x = cv.getContext("2d");
  x.fillStyle = "#f7f7f4"; x.fillRect(0, 0, cv.width, H);
  x.textAlign = "center"; x.textBaseline = "middle";
  noms.forEach((nom, i) => {
    const X0 = (i % C) * w, Y0 = Math.floor(i / C) * h;
    x.strokeStyle = "#c8102e"; x.lineWidth = 5; x.beginPath(); x.roundRect(X0 + 5, Y0 + 5, w - 10, h - 10, 5); x.stroke();
    let t = 25;
    do { x.font = `600 ${t}px Poppins, sans-serif`; t--; } while (x.measureText(nom).width > w - 30 && t > 10);
    x.fillStyle = "#111111"; x.fillText(nom, X0 + w / 2, Y0 + h / 2 + 1);
  });
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return { tex, uv: (i) => { const c = i % C, r = Math.floor(i / C); return [c / C, 1 - ((r + 1) * h) / H, (c + 1) / C, 1 - (r * h) / H]; } };
}
const HQ = !(typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches);
function relief(h, T, k) {
  const src = h.getImageData(0, 0, T, T).data, cv = document.createElement("canvas"), x = cv.getContext("2d"), out = x.createImageData(T, T), d = out.data;
  cv.width = cv.height = T;
  const H = (i, j) => src[((((j % T) + T) % T) * T + (((i % T) + T) % T)) * 4] / 255;
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
    const dx = (H(i + 1, j) - H(i - 1, j)) * k, dy = (H(i, j + 1) - H(i, j - 1)) * k, n = Math.hypot(dx, dy, 1), o = (j * T + i) * 4;
    d[o] = (-dx / n * 0.5 + 0.5) * 255; d[o + 1] = (dy / n * 0.5 + 0.5) * 255; d[o + 2] = (1 / n * 0.5 + 0.5) * 255; d[o + 3] = 255;
  }
  x.putImageData(out, 0, 0);
  return cv;
}
function texture(cv, renderer, couleur = true) {
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  if (couleur) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function interieurs(mat) {
  mat.customProgramCacheKey = () => "rue-murs";
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMondeM; varying vec3 vNM2;").replace("#include <project_vertex>", "#include <project_vertex>\nvMondeM = (modelMatrix * vec4(transformed, 1.0)).xyz; vNM2 = normalize(mat3(modelMatrix) * objectNormal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vMondeM; varying vec3 vNM2;
float hI(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
{
  vec2 cellule = fract(vEmissiveMapUv * 8.0), idc = floor(vEmissiveMapUv * 8.0) + floor(vMondeM.xz * 0.11) * 13.0;
  float lumiere = dot(totalEmissiveRadiance, vec3(0.333));
  if (cellule.x > 0.297 && cellule.x < 0.703 && cellule.y > 0.25 && cellule.y < 0.78 && lumiere > 0.04) {
    vec2 f = vec2((cellule.x - 0.297) / 0.406, (cellule.y - 0.25) / 0.53);
    vec3 n = normalize(vNM2), tg = vec3(n.z, 0.0, -n.x), V = normalize(vMondeM - cameraPosition);
    vec3 rd = vec3(dot(V, tg), V.y, -dot(V, n)) / vec3(1.6, 1.7, 2.8), ro = vec3(f, 0.0);
    float tx = rd.x > 0.0 ? (1.0 - ro.x) / rd.x : -ro.x / min(rd.x, -1e-4), ty = rd.y > 0.0 ? (1.0 - ro.y) / rd.y : -ro.y / min(rd.y, -1e-4), tz = (1.0 - ro.z) / max(rd.z, 1e-4);
    float tm = min(min(tx, ty), tz);
    vec3 h = ro + rd * tm, col;
    float graine = hI(idc);
    vec3 mur = mix(vec3(1.0, 0.78, 0.5), vec3(0.85, 0.9, 1.0), step(0.8, graine)) * (0.75 + 0.25 * hI(idc + 7.0));
    if (tm == tz) {
      col = mur * (0.8 + 0.2 * h.y);
      if (graine < 0.35) { float larg = (0.88 - h.y) * 0.32; if (h.y > 0.08 && h.y < 0.88 && abs(h.x - 0.5) < larg) { col = vec3(0.08, 0.3, 0.16); if (hI(floor(h.xy * 22.0) + idc) > 0.86) col = vec3(1.4, 0.9, 0.4) * (0.6 + 0.6 * hI(floor(h.xy * 22.0))); } if (h.y > 0.88 && h.y < 0.95 && abs(h.x - 0.5) < 0.03) col = vec3(2.0, 1.6, 0.5); }
      else if (graine < 0.6) { float d = length((h.xy - vec2(0.75, 0.62)) * vec2(1.0, 1.4)); col += vec3(1.6, 1.1, 0.6) * smoothstep(0.12, 0.0, d); if (h.x > 0.12 && h.x < 0.42 && h.y > 0.45 && h.y < 0.7) col = vec3(0.25, 0.32, 0.45); }
    } else if (tm == ty) col = rd.y < 0.0 ? vec3(0.45, 0.28, 0.16) * (0.7 + 0.3 * fract(h.z * 8.0)) : mur * 1.1;
    else col = mur * 0.7;
    col *= 1.0 - h.z * 0.35;
    totalEmissiveRadiance = col * lumiere * 1.25;
  }
}`);
  };
  return mat;
}
function enrichir(mat, neige) {
  const ecorces = ["#2b2733", "#2a2430", "#3a2a24", "#3a2419"].map((h) => new THREE.Color(h));
  mat.customProgramCacheKey = () => "rue-sol-" + (neige ? 1 : 0) + (HQ ? 1 : 0);
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.ecorces = { value: ecorces };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMonde;\nvarying vec3 vNM;").replace("#include <project_vertex>", "#include <project_vertex>\nvMonde = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvNM = normalize(mat3(modelMatrix) * objectNormal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vMonde;
varying vec3 vNM;
uniform vec3 ecorces[4];
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float bruit(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + 1.0), f.x), f.y); }
float masqueNeige; float masqueAsph; float masqueMouille;`).replace("#include <color_fragment>", `#include <color_fragment>
{
  vec2 p = vMonde.xz;
  float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)), haut = step(0.9, vNM.y);
  masqueNeige = ${neige ? "1.0" : "smoothstep(0.22, 0.42, lum) * step(0.5, vNM.y)"};
  masqueAsph = ${neige ? "0.0" : "(1.0 - smoothstep(0.05, 0.11, lum)) * haut * step(vMonde.y, 9.0)"};
  masqueMouille = 0.0;
  float n1 = bruit(p * 0.35), n2 = bruit(p * 2.3), n3 = bruit(p * 11.0);
  diffuseColor.rgb *= mix(1.0, 0.9 + 0.1 * n2 + 0.06 * n3, masqueNeige);
  if (masqueAsph > 0.0) {
    float grain = 0.8 + 0.28 * n3 + 0.14 * (bruit(p * 37.0) - 0.5) + 0.12 * (n2 - 0.5);
    ${HQ ? "float f = abs(bruit(p * 0.8 + 13.0) - 0.5); grain *= mix(0.55, 1.0, smoothstep(0.004, 0.018, f + 0.03 * n2));" : ""}
    masqueMouille = smoothstep(0.68, 0.74, n1 + 0.08 * n2) * masqueAsph;
    diffuseColor.rgb *= mix(1.0, grain * mix(1.0, 0.62, masqueMouille), masqueAsph);
  }
  float ec = 0.0;
#ifdef USE_COLOR
  for (int i = 0; i < 4; i++) ec = max(ec, 1.0 - step(0.004, distance(vColor.rgb, ecorces[i])));
#endif
  if (ec > 0.0) {
    float st = bruit(vec2((vMonde.x + vMonde.z) * 9.0, vMonde.y * 1.4)) * 0.6 + bruit(vec2((vMonde.x - vMonde.z) * 23.0, vMonde.y * 4.0)) * 0.4;
    diffuseColor.rgb *= 0.55 + 0.9 * st;
  }
}`).replace("#include <dithering_fragment>", "#include <dithering_fragment>\ngl_FragColor.a = 1.0 - 0.5 * masqueMouille;").replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
{
  vec3 vue = cameraPosition - vMonde; float dist = length(vue); vue /= dist;
  if (masqueNeige > 0.0) {
    vec2 g = vMonde.xz * 11.0, c = floor(g); float h = h21(c), pt = 1.0 - smoothstep(0.04, 0.12, length(fract(g) - 0.25 - 0.5 * vec2(h21(c + 17.3), h21(c + 41.9))));
    float tw = step(0.62, fract(h * 91.7 + dot(cameraPosition.xz, vec2(0.37, 0.29)) + cameraPosition.y * 0.5));
    totalEmissiveRadiance += vec3(0.85, 0.92, 1.0) * step(0.985, h) * pt * tw * (1.0 - smoothstep(4.0, 26.0, dist)) * masqueNeige * 2.4;
  }
  ${HQ ? `if (masqueMouille > 0.0) {
    float fres = pow(1.0 - max(vue.y, 0.0), 5.0);
    float onde = 0.8 + 0.2 * bruit(vMonde.xz * 6.0 + vec2(0.0, dist * 0.1));
    totalEmissiveRadiance += (vec3(1.0, 0.72, 0.42) * 0.06 + vec3(0.5, 0.6, 1.0) * 0.025) * fres * onde * masqueMouille;
  }` : ""}
}`);
  };
  return mat;
}
function wagon(scene) {
  const g = new THREE.Group(), MY = -60, LX = 8.6, LZ = 1.35, HZ = 2.3, portes = [-5.6, 0, 5.6], PW = 0.7;
  const salir = (m) => {
    m.customProgramCacheKey = () => "rue-wagon";
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW; varying vec3 vNw;").replace("#include <project_vertex>", "#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz; vNw = normalize(mat3(modelMatrix) * objectNormal);");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vW; varying vec3 vNw;
float hW(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float nW(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hW(i), hW(i + vec2(1.0, 0.0)), f.x), mix(hW(i + vec2(0.0, 1.0)), hW(i + 1.0), f.x), f.y); }`).replace("#include <color_fragment>", `#include <color_fragment>
{
  float y = vW.y + 60.0;
  vec2 p = abs(vNw.y) > 0.5 ? vW.xz : (abs(vNw.x) > 0.5 ? vW.zy : vW.xy);
  float grain = 0.96 + 0.04 * nW(p * 40.0) + 0.03 * (nW(p * 6.0) - 0.5);
  float joint = abs(vNw.y) < 0.5 ? 1.0 - 0.18 * (1.0 - smoothstep(0.0, 0.012, abs(fract(vW.x / 1.48) - 0.5) - 0.49)) : 1.0;
  float bas = (1.0 - smoothstep(0.0, 0.7, y)) * (0.5 + 0.5 * nW(p * 3.0));
  float taches = smoothstep(0.82, 0.9, nW(p * 9.0 + 3.7)) * 0.08 + step(0.993, hW(floor(p * 60.0))) * 0.07;
  float traces = abs(vNw.y) < 0.5 ? smoothstep(0.6, 0.9, nW(vec2(p.x * 14.0, p.y * 1.5))) * smoothstep(1.2, 0.2, y) * 0.05 : 0.0;
  diffuseColor.rgb *= grain * joint * (1.0 - 0.1 * bas) * (1.0 - taches - traces);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.32, 0.29, 0.25) * diffuseColor.rgb * 2.0, bas * 0.05);
}`);
    };
    return m;
  };
  const mats = new Map(), eclat = { "#ffd400": 0.75, "#86ccff": 0.45, "#5fb6f7": 0.45 }, mat = (hex) => { if (!mats.has(hex)) { const c = new THREE.Color(hex); mats.set(hex, salir(new THREE.MeshLambertMaterial({ color: c, emissive: c.clone().multiplyScalar(eclat[hex] || 0.28) }))); } return mats.get(hex); };
  const boite = (x, y, z, sx, sy, sz, hex) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat(hex)); m.position.set(x, MY + y, z); g.add(m); return m; };
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(2 * LX, 2 * LZ).rotateX(-Math.PI / 2), mat("#6f747d"));
  sol.position.set(0, MY, 0); g.add(sol);
  boite(0, 0.004, 0, 2 * LX, 0.004, 0.5, "#7d828b");
  boite(0, HZ + 0.05, 0, 2 * LX, 0.1, 2 * LZ, "#b9c3cf");
  for (const z of [-0.55, 0.55]) { const l = new THREE.Mesh(new THREE.BoxGeometry(2 * LX - 0.6, 0.04, 0.24), new THREE.MeshBasicMaterial({ color: "#ffffff" })); l.position.set(0, MY + HZ - 0.02, z); g.add(l); }
  for (const x of [-LX, LX]) boite(x, HZ / 2, 0, 0.1, HZ, 2 * LZ, "#223c60");
  for (const s of [-1, 1]) {
    const z = s * LZ;
    const libres = []; let x0 = -LX;
    for (const p of portes) { libres.push([x0, p - PW]); x0 = p + PW; }
    libres.push([x0, LX]);
    for (const [a, b] of libres) {
      const m = (a + b) / 2, l = b - a;
      boite(m, 0.47, z, l, 0.94, 0.08, "#2c4a73");
      boite(m, 2.13, z, l, 0.34, 0.08, "#2c4a73");
      const n = Math.max(1, Math.round(l / 1.5)), pas = l / n;
      for (let k = 0; k <= n; k++) boite(a + k * pas, 1.45, z, 0.16, 1.05, 0.09, "#223c60");
      boite(m, 0.22, z - s * 0.24, l - 0.1, 0.44, 0.44, "#5fb6f7");
      boite(m, 0.46, z - s * 0.24, l - 0.1, 0.06, 0.46, "#86ccff");
      boite(m, 0.72, z - s * 0.06, l - 0.1, 0.5, 0.07, "#86ccff");
    }
    for (const p of portes) {
      for (const d of [-1, 1]) {
        boite(p + d * PW / 2, 1.0, z, PW - 0.04, 2.0, 0.05, "#86ccff");
        boite(p + d * PW / 2, 1.45, z - s * 0.03, PW - 0.22, 0.8, 0.01, "#1a1f2b");
      }
      boite(p, 2.08, z - s * 0.04, 2 * PW, 0.12, 0.04, "#e4572e");
      boite(p, 2.2, z - s * 0.06, 0.5, 0.08, 0.02, "#ffffff");
    }
    for (const p of portes) for (const d of [-1, 1]) boite(p + d * (PW + 0.15), HZ / 2, z - s * 0.55, 0.05, HZ, 0.05, "#ffd400");
  }
  for (const z of [-0.6, 0.6]) boite(0, 1.95, z, 2 * LX - 0.4, 0.04, 0.04, "#ffd400");
  const tunnel = new THREE.Group(), feux = [];
  for (const s of [-1, 1]) {
    const mur = new THREE.Mesh(new THREE.PlaneGeometry(400, 7), new THREE.MeshBasicMaterial({ color: "#1d212b" }));
    mur.position.set(0, MY + 1.2, s * 2.6); mur.rotation.y = s > 0 ? Math.PI : 0; tunnel.add(mur);
    for (const y of [0.4, 2.6]) { const c = new THREE.Mesh(new THREE.BoxGeometry(400, 0.05, 0.05), mat("#2a2e38")); c.position.set(0, MY + y, s * 2.5); tunnel.add(c); }
    for (let k = 0; k < 52; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.04), new THREE.MeshBasicMaterial({ color: k % 5 ? "#ffd9a0" : "#9fd6ff" })); l.position.set(-120 + k * 4.65, MY + 1.35 + (k % 3) * 0.2, s * 2.5); tunnel.add(l); feux.push(l); }
  }
  for (const y of [-0.9, 3.5]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(400, 6).rotateX(y < 0 ? -Math.PI / 2 : Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#101219" })); p.position.set(0, MY + y, 0); tunnel.add(p); }
  g.add(tunnel); g.visible = false; scene.add(g);
  let t = 0;
  return {
    g, MY, LX, LZ, portes, PW,
    animer(dt) { t += dt; for (const l of feux) { l.position.x -= dt * 16; if (l.position.x < -122) l.position.x += 52 * 4.65; } return Math.sin(t * 2.3) * 0.012 + Math.sin(t * 5.1) * 0.006; },
  };
}
function environnement(renderer) {
  const sc = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  sc.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: "varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 vD; void main() { vec3 d = normalize(vD); float h = d.y;
      vec3 c = mix(vec3(0.05, 0.06, 0.12), vec3(0.008, 0.01, 0.03), smoothstep(0.0, 0.7, h));
      c = mix(c, vec3(0.16, 0.13, 0.12), smoothstep(0.02, -0.25, h));
      c += vec3(0.5, 0.3, 0.12) * exp(-abs(h - 0.04) * 22.0) * (0.6 + 0.4 * sin(atan(d.z, d.x) * 9.0));
      c += vec3(0.9, 0.95, 1.2) * pow(max(dot(d, normalize(vec3(-0.88, 0.4, 0.25))), 0.0), 300.0) * 6.0;
      for (int i = 0; i < 10; i++) { float a = float(i) * 0.63; vec3 l = normalize(vec3(cos(a), 0.12 + 0.05 * sin(a * 3.0), sin(a))); c += vec3(1.0, 0.7, 0.4) * pow(max(dot(d, l), 0.0), 900.0) * 8.0; }
      gl_FragColor = vec4(c, 1.0); }`,
  })));
  const t = pm.fromScene(sc, 0.02).texture;
  pm.dispose();
  return t;
}
function matVehicule(rugueux, metal) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rugueux, metalness: metal, envMapIntensity: 1.3 });
  m.customProgramCacheKey = () => "rue-vehicule";
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vLoc; varying float vNy;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLoc = position; vNy = normal.y;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vLoc; varying float vNy;
float hv(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float nv(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hv(i), hv(i + vec2(1.0, 0.0)), f.x), mix(hv(i + vec2(0.0, 1.0)), hv(i + 1.0), f.x), f.y); }`).replace("#include <color_fragment>", `#include <color_fragment>
{
  float n = nv(vLoc.xz * 3.0 + vLoc.y * 2.0), sel = (1.0 - smoothstep(0.3, 0.95, vLoc.y + n * 0.25)) * step(0.15, vLoc.y);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.55, 0.53, 0.5), sel * 0.6);
  float toitN = step(0.82, vNy) * smoothstep(1.1, 1.4, vLoc.y) * smoothstep(0.35, 0.55, nv(vLoc.xz * 2.2));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.95, 1.0), toitN);
  float verre = (1.0 - step(0.03, dot(diffuseColor.rgb, vec3(0.333)))) * step(0.95, vLoc.y);
  float givre = smoothstep(0.55, 0.95, nv(vLoc.zy * 3.0 + vLoc.x * 0.7) * 0.75 + nv(vLoc.zy * 14.0) * 0.3);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.38, 0.43, 0.52), verre * givre * 0.35);
}`).replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.9, step(0.82, vNy) * smoothstep(1.1, 1.4, vLoc.y));");
  };
  return m;
}
function interieurBus(scene) {
  const g = new THREE.Group(), mats = new Map(), mat = (hex, lum) => { const k = hex + (lum ? 1 : 0); if (!mats.has(k)) { const c = new THREE.Color(hex); mats.set(k, lum ? new THREE.MeshBasicMaterial({ color: c }) : new THREE.MeshLambertMaterial({ color: c, emissive: c.clone().multiplyScalar(0.3) })); } return mats.get(k); };
  const B = (x, y, z, sx, sy, sz, hex, lum) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat(hex, lum)); m.position.set(x, y + sy / 2, z); g.add(m); };
  B(0, 0.33, 0, 11.6, 0.04, 2.3, "#5d6470");
  B(0, 2.96, 0, 11.6, 0.06, 2.3, "#cfd6df");
  for (const z of [-0.45, 0.45]) B(0, 2.9, z, 10.5, 0.04, 0.22, "#ffffff", true);
  for (const s of [-1, 1]) {
    B(0, 0.35, s * 1.18, 11.6, 1.13, 0.05, "#c9d0da"); B(0, 2.6, s * 1.18, 11.6, 0.36, 0.05, "#c9d0da");
    for (let x = -5.6; x <= 5.7; x += 1.45) B(x, 1.48, s * 1.17, 0.14, 1.12, 0.07, "#2a2f3a");
    for (let x = -4.8; x <= 3.6; x += 1.15) { if (s > 0 && (Math.abs(x - 0.6) < 0.8 || x > 4.2)) continue; B(x, 0.37, s * 0.72, 0.5, 0.42, 0.85, "#2c63a8"); B(x - 0.24, 0.79, s * 0.72, 0.08, 0.55, 0.85, "#2c63a8"); }
    B(0, 2.05, s * 0.42, 10.5, 0.035, 0.035, "#ffcf33");
  }
  for (const x of [-3.5, -0.5, 2.5]) B(x, 0.35, 0.36, 0.04, 2.6, 0.04, "#ffcf33");
  g.visible = false; scene.add(g);
  return g;
}
function son() {
  let ctx = null, maitre = null, actif = true, ambiance = null, sous = null, blanc = null;
  const tampon = (s, brun) => { const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * s), ctx.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brun) { l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w; } return b; };
  const boucle = (freq, gain) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = tampon(4, true); s.loop = true; f.type = "lowpass"; f.frequency.value = freq; g.gain.value = gain; s.connect(f).connect(g).connect(maitre); s.start(); return g; };
  const salve = (filtre, freq, q, vol, duree) => {
    if (!ctx || !actif) return;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
    s.buffer = blanc; f.type = filtre; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    s.connect(f).connect(g).connect(maitre); s.start(t, Math.random() * 0.5, duree + 0.05);
  };
  return {
    demarrer() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC(); maitre = ctx.createGain(); maitre.gain.value = actif ? 0.8 : 0; maitre.connect(ctx.destination);
        blanc = tampon(1, false); ambiance = boucle(420, 0.16); sous = boucle(130, 0);
      }
      ctx.resume();
    },
    arreter() { if (ctx) ctx.suspend(); },
    basculer() { actif = !actif; if (maitre) maitre.gain.setTargetAtTime(actif ? 0.8 : 0, ctx.currentTime, 0.05); return actif; },
    pas() { salve("bandpass", 900 + Math.random() * 800, 0.8, 0.3, 0.15); },
    clac() { salve("lowpass", 260, 0.7, 0.9, 0.12); },
    metro(on) { if (!ctx) return; sous.gain.setTargetAtTime(on ? 0.75 : 0, ctx.currentTime, 0.3); ambiance.gain.setTargetAtTime(on ? 0.03 : 0.16, ctx.currentTime, 0.3); },
    carillon() {
      if (!ctx || !actif) return;
      const q = 0.32, t0 = ctx.currentTime + 0.05;
      for (const [f, d, t] of [[174.61, q * 1.5, 0], [233.08, q * 1.5, q * 1.5], [349.23, q * 4, q * 3]]) {
        {
          const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), s = t0 + t;
          o.type = "square"; o.frequency.value = f; fl.type = "lowpass"; fl.frequency.value = 1600;
          g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(0.035, s + 0.01); g.gain.setTargetAtTime(0.022, s + 0.01, d * 0.4); g.gain.setTargetAtTime(0.0001, s + d * 0.92, 0.05);
          o.connect(fl).connect(g).connect(maitre); o.start(s); o.stop(s + d + 0.4);
        }
        for (const [k, a] of [[1, 1], [2, 0.18], [3, 0.06]]) {
          const o = ctx.createOscillator(), g = ctx.createGain(), s = t0 + t;
          o.type = "sine"; o.frequency.value = f * k;
          g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(0.16 * a, s + 0.015); g.gain.setTargetAtTime(0.11 * a, s + 0.015, d * 0.4); g.gain.setTargetAtTime(0.0001, s + d * 0.92, 0.06);
          o.connect(g).connect(maitre); o.start(s); o.stop(s + d + 0.5);
        }
      }
    },
    cloche(vol) {
      if (!ctx || !actif || vol <= 0.01) return;
      for (let c = 0; c < 3; c++) {
        const t = ctx.currentTime + c * 2.1, base = c === 1 ? 196 : 220;
        for (const [k, a] of [[0.5, 0.5], [1, 1], [1.183, 0.6], [1.506, 0.4], [2, 0.5], [2.514, 0.25], [3.011, 0.15]]) {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.frequency.value = base * k; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * a * 0.12, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 5.5 / k);
          o.connect(g).connect(maitre); o.start(t); o.stop(t + 6);
        }
      }
    },
  };
}
function post(renderer) {
  const ext = (n) => renderer.extensions.has(n), hdr = ext("EXT_color_buffer_float") || ext("EXT_color_buffer_half_float"), type = hdr ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const rt = new THREE.WebGLRenderTarget(1, 1, { type, samples: HQ && ext("EXT_color_buffer_float") ? 4 : 0 }), SSR = HQ && hdr;
  if (SSR) rt.depthTexture = new THREE.DepthTexture(1, 1);
  const rt2 = SSR ? new THREE.WebGLRenderTarget(1, 1, { type, depthBuffer: false }) : null;
  const NIV = HQ ? 5 : 4, mips = [], tmp = [];
  for (let i = 0; i < NIV; i++) for (const L of [mips, tmp]) L.push(new THREE.WebGLRenderTarget(1, 1, { type, depthBuffer: false }));
  const camO = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), geo = new THREE.BufferGeometry(), tri = new THREE.Mesh(geo), sc = new THREE.Scene();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.frustumCulled = false; sc.add(tri);
  const vs = "varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }";
  const mat = (u, fs) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, depthTest: false, depthWrite: false });
  const mClair = mat({ t: { value: null } }, "uniform sampler2D t; varying vec2 vUv; void main() { vec3 c = texture2D(t, vUv).rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); gl_FragColor = vec4(c * smoothstep(0.85, 1.9, l), 1.0); }");
  const mFlou = mat({ t: { value: null }, dir: { value: new THREE.Vector2() } }, "uniform sampler2D t; uniform vec2 dir; varying vec2 vUv; void main() { vec3 c = texture2D(t, vUv).rgb * 0.227; c += (texture2D(t, vUv + dir * 1.385).rgb + texture2D(t, vUv - dir * 1.385).rgb) * 0.316; c += (texture2D(t, vUv + dir * 3.231).rgb + texture2D(t, vUv - dir * 3.231).rgb) * 0.07; gl_FragColor = vec4(c, 1.0); }");
  const mSSR = SSR ? mat({ tCol: { value: rt.texture }, tDep: { value: rt.depthTexture }, proj: { value: new THREE.Matrix4() }, projInv: { value: new THREE.Matrix4() }, vue: { value: new THREE.Matrix4() }, temps: { value: 0 } }, `uniform sampler2D tCol; uniform sampler2D tDep; uniform mat4 proj; uniform mat4 projInv; uniform mat4 vue; uniform float temps; varying vec2 vUv;
vec3 posVue(vec2 uv) { float d = texture2D(tDep, uv).x; vec4 p = projInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
void main() {
  vec4 c = texture2D(tCol, vUv);
  float mouille = clamp((1.0 - c.a) * 2.0, 0.0, 1.0);
  if (mouille < 0.02) { gl_FragColor = vec4(c.rgb, 1.0); return; }
  vec3 p = posVue(vUv), v = normalize(p);
  vec3 n = normalize((vue * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  n = normalize(n + 0.012 * vec3(sin(p.x * 9.0 + temps * 1.7), 0.0, cos(p.z * 8.0 - temps * 1.3)));
  vec3 r = reflect(v, n), q = p, refl = vec3(0.0);
  float pas = 0.12, touche = 0.0;
  for (int i = 0; i < 44; i++) {
    q += r * pas; pas *= 1.11;
    vec4 s = proj * vec4(q, 1.0); vec2 uv = s.xy / s.w * 0.5 + 0.5;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0 || s.w < 0.0) break;
    float dz = posVue(uv).z - q.z;
    if (dz > 0.0 && dz < pas * 2.5 + 0.25) { refl = texture2D(tCol, uv).rgb; touche = 1.0 - smoothstep(0.75, 1.0, max(abs(uv.x - 0.5), abs(uv.y - 0.5)) * 2.0); break; }
  }
  float fres = 0.3 + 0.7 * pow(1.0 - max(dot(-v, n), 0.0), 3.0);
  gl_FragColor = vec4(c.rgb + refl * touche * mouille * fres * 0.9, 1.0);
}`) : null;
  const src = SSR ? rt2 : rt;
  const uF = { t: { value: src.texture }, temps: { value: 0 }, asp: { value: 1 } };
  for (let i = 0; i < NIV; i++) uF["m" + i] = { value: mips[i].texture };
  const somme = Array.from({ length: NIV }, (_, i) => `texture2D(m${i}, vUv).rgb * ${[1.0, 0.85, 0.7, 0.6, 0.5][i].toFixed(2)}`).join(" + ");
  const mFinal = mat(uF, `uniform sampler2D t; ${Array.from({ length: NIV }, (_, i) => `uniform sampler2D m${i};`).join(" ")} uniform float temps; uniform float asp; varying vec2 vUv;
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 srgb(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
void main() {
  vec3 c = texture2D(t, vUv).rgb + (${somme}) * 0.55;
  c = aces(c * 1.1);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, 0.86);
  c *= mix(vec3(0.94, 0.98, 1.06), vec3(1.05, 1.0, 0.93), smoothstep(0.25, 0.85, l));
  vec2 v = (vUv - 0.5) * vec2(asp, 1.0);
  c *= mix(0.7, 1.0, smoothstep(1.05, 0.35, length(v)));
  c = srgb(c);
  c += (fract(sin(dot(gl_FragCoord.xy + temps, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0;
  gl_FragColor = vec4(c, 1.0);
}`);
  const passe = (m, cible) => { tri.material = m; renderer.setRenderTarget(cible); renderer.render(sc, camO); };
  return {
    taille(w, h) {
      rt.setSize(w, h); if (rt2) rt2.setSize(w, h); uF.asp.value = w / h;
      for (let i = 0; i < NIV; i++) { const a = Math.max(1, Math.round(w / 2 ** (i + 1))), b = Math.max(1, Math.round(h / 2 ** (i + 1))); mips[i].setSize(a, b); tmp[i].setSize(a, b); }
    },
    rendre(scene, camera, temps) {
      renderer.setRenderTarget(rt); renderer.render(scene, camera);
      if (mSSR) { const u = mSSR.uniforms; u.proj.value.copy(camera.projectionMatrix); u.projInv.value.copy(camera.projectionMatrixInverse); u.vue.value.copy(camera.matrixWorldInverse); u.temps.value = temps % 100; passe(mSSR, rt2); }
      mClair.uniforms.t.value = src.texture; passe(mClair, mips[0]);
      for (let i = 0; i < NIV; i++) {
        mFlou.uniforms.t.value = (i ? mips[i - 1] : mips[0]).texture; mFlou.uniforms.dir.value.set(1 / mips[i].width, 0); passe(mFlou, tmp[i]);
        mFlou.uniforms.t.value = tmp[i].texture; mFlou.uniforms.dir.value.set(0, 1 / mips[i].height); passe(mFlou, mips[i]);
      }
      uF.temps.value = temps % 100; passe(mFinal, null);
    },
  };
}
function toile(T) { const c = document.createElement("canvas"); c.width = c.height = T; return [c, c.getContext("2d", { willReadFrequently: true })]; }
function textures(renderer) {
  const N = 8, C = HQ ? 128 : 64, W = N * C, k = C / 64, r = alea(7);
  const [a, x] = toile(W), [b, y] = toile(W), [hc, h] = toile(W);
  const gris = (v) => `rgb(${v},${v},${v})`;
  x.fillStyle = "#e9e5df"; x.fillRect(0, 0, W, W);
  h.fillStyle = gris(95); h.fillRect(0, 0, W, W);
  const bh = 2 * k, bw = 4.5 * k;
  for (let j = 0, py = 0; py < W; j++, py += bh) for (let px = j % 2 ? -bw / 2 : 0; px < W; px += bw) {
    const v = 0.74 + r() * 0.2 - (r() < 0.06 ? 0.14 : 0), c = Math.round(v * 255);
    x.fillStyle = `rgb(${c},${Math.round(c * 0.98)},${Math.round(c * 0.97)})`; x.fillRect(px + 0.5, py + 0.5, bw - 1, bh - 1);
    h.fillStyle = gris(150 + Math.round(r() * 40)); h.fillRect(px + 0.5, py + 0.5, bw - 1, bh - 1);
  }
  const suie = x.createLinearGradient(0, 0, 0, W);
  for (let j = 0; j < N; j++) { suie.addColorStop(j / N, "rgba(30,25,30,0.10)"); suie.addColorStop((j + 0.12) / N, "rgba(30,25,30,0)"); }
  x.fillStyle = suie; x.fillRect(0, 0, W, W);
  y.fillStyle = "#000"; y.fillRect(0, 0, W, W);
  const tons = ["#ffc56e", "#ffb45c", "#ffd9a0", "#ffe4b8", "#ffa94d", "#fff0d0"];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const wx = i * C + 19 * k, wy = j * C + 14 * k, ww = 26 * k, wh = 34 * k;
    x.fillStyle = "#f1ede6"; x.fillRect(wx - 4 * k, wy - 8 * k, ww + 8 * k, 5 * k); h.fillStyle = gris(215); h.fillRect(wx - 4 * k, wy - 8 * k, ww + 8 * k, 5 * k);
    x.fillStyle = "#efe9df"; x.fillRect(wx - 2 * k, wy - 2 * k, ww + 4 * k, wh + 4 * k); h.fillStyle = gris(200); h.fillRect(wx - 2 * k, wy - 2 * k, ww + 4 * k, wh + 4 * k);
    const g = x.createLinearGradient(wx, wy, wx + ww, wy + wh); g.addColorStop(0, "#3a4566"); g.addColorStop(0.5, "#222a40"); g.addColorStop(1, "#1a2032");
    x.fillStyle = g; x.fillRect(wx, wy, ww, wh); h.fillStyle = gris(45); h.fillRect(wx, wy, ww, wh);
    x.fillStyle = "#efe9df"; h.fillStyle = gris(190);
    for (const [px, py, pw, ph] of [[wx + ww / 2 - k, wy, 2 * k, wh], [wx, wy + wh * 0.42, ww, 2 * k]]) { x.fillRect(px, py, pw, ph); h.fillRect(px, py, pw, ph); }
    x.fillStyle = "#e3ddd2"; x.fillRect(wx - 5 * k, wy + wh + 2 * k, ww + 10 * k, 3 * k); h.fillStyle = gris(240); h.fillRect(wx - 5 * k, wy + wh + 2 * k, ww + 10 * k, 3 * k);
    x.fillStyle = "#ffffff"; x.fillRect(wx - 5 * k, wy + wh + 1.2 * k, ww + 10 * k, 1.4 * k);
    x.fillStyle = "rgba(40,30,30,0.08)"; x.fillRect(wx - 3 * k, wy + wh + 5 * k, 2 * k, 14 * k); x.fillRect(wx + ww + k, wy + wh + 5 * k, 2 * k, 10 * k);
    const q = r();
    if (q < 0.4) {
      const gg = y.createLinearGradient(0, wy, 0, wy + wh), t = tons[Math.floor(r() * tons.length)];
      gg.addColorStop(0, t); gg.addColorStop(1, "#7a4a1c");
      y.fillStyle = gg; y.fillRect(wx, wy, ww, wh);
      y.fillStyle = "#000"; y.fillRect(wx + ww / 2 - k, wy, 2 * k, wh); y.fillRect(wx, wy + wh * 0.42, ww, 2 * k);
      if (r() < 0.4) { y.fillStyle = "rgba(0,0,0,.55)"; y.fillRect(wx, wy, ww, wh * (0.2 + r() * 0.5)); }
    }
    if (q < 0.09 || (q > 0.9 && q < 0.95)) for (let m = 0; m < 16; m++) {
      const p = m / 16, px = p < 0.5 ? wx - 2 * k + p * 2 * (ww + 4 * k) : wx + ww + 2 * k - (p - 0.5) * 2 * (ww + 4 * k), py = wy - 3 * k + Math.sin(p * TAU * 2) * 2.5 * k;
      y.fillStyle = q > 0.9 ? "#fff0d2" : MULTI[m % 6]; y.beginPath(); y.arc(px, py, 2.2 * k, 0, TAU); y.fill();
    }
  }
  return [texture(a, renderer), texture(b, renderer), texture(relief(h, W, 2.2), renderer, false)];
}

const matFlaque = () => new THREE.ShaderMaterial({
  uniforms: { loin: { value: LOIN * 0.7 } },
  vertexShader: `attribute vec3 teinte; ${BROUILLARD} varying vec2 vU; varying vec3 vC;
    void main() { vU = uv * 2.0 - 1.0; vC = teinte; vec4 mv = modelViewMatrix * vec4(position, 1.0); vF = 1.0 - smoothstep(loin * 0.4, loin, -mv.z); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `${BROUILLARD} varying vec2 vU; varying vec3 vC;
    void main() { float a = max(0.0, 1.0 - dot(vU, vU)); gl_FragColor = vec4(vC * a * a * 0.27 * vF, 1.0); }`,
  transparent: true, depthWrite: false, ...ADDITIF, polygonOffset: true, polygonOffsetFactor: -2,
});

function construire(S, scene, renderer) {
  const E = S.etat(), D = E.D, sur = S.sur, V = viaduc(D), surViaduc = new Set(V ? V.ids.map((i) => D.rues[i]) : []);
  const lampes = [], signaux = [];
  const sousV = (x, z) => { if (!V) return false; const m = V.proj(x, z); return m.s > 0.05 && m.s < V.L - 0.05 && Math.abs(m.t) < m.w + 0.6; };
  const tuiles = new Map();
  const tuile = (x, z) => {
    const i = Math.floor(x / TUILE), j = Math.floor(z / TUILE), k = i * 1000 + j;
    let t = tuiles.get(k);
    if (!t) { t = { cx: (i + 0.5) * TUILE, cz: (j + 0.5) * TUILE, sol: lot(), murs: lot(true), lueur: lot(), marques: lot(), panneaux: lot(true), pave: lot(true), pierre: lot(true), facades: [], bordures: [], cones: [], signaux: [], arbres: [], flaques: lot(true), feux: { p: [], c: [], s: [], f: [] } }; tuiles.set(k, t); }
    return t;
  };
  const r = alea(11);
  const ampoule = (x, y, z, hex, s = 0.32, ph = r() * 9) => { const F = tuile(x, z).feux, c = srgb(hex); F.p.push(x, y, z); F.c.push(c[0], c[1], c[2]); F.s.push(s); F.f.push(ph); };
  const bloc = (x, y, z, yaw, sx, sy, sz, hex, quoi = "sol", g = G.boite, rx = 0, rz = 0) => ajouter(tuile(x, z)[quoi], g, poser(x, y, z, yaw, sx, sy, sz, rx, rz), coul(hex));
  const ruban = (p, d, w, y, hex, ronds = true, quoi = "sol") => {
    const c = coul(hex), h = w / 2;
    for (let i = d; i + 3 < p.length; i += 2) {
      const ax = p[i], az = p[i + 1], bx = p[i + 2], bz = p[i + 3], dx = bx - ax, dz = bz - az, n = Math.hypot(dx, dz);
      if (n < 0.01) continue;
      const ox = (-dz / n) * h, oz = (dx / n) * h, L = tuile((ax + bx) / 2, (az + bz) / 2)[quoi];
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
  const pietonne = new Set(D.odo ? D.rues.filter((q, i) => /Duluth/.test(D.odonymes[D.odo[i]]) && q.every((v, k) => k % 2 === 0 || (v > -953 && v < -215))) : []);
  {
    const blancP = coul("#ffffff");
    for (const q of pietonne) {
      const h = larg(q[0]) / 2 + 0.3;
      let cum = 0;
      for (let i = 1; i + 3 < q.length; i += 2) {
        const ax = q[i], az = q[i + 1], bx = q[i + 2], bz = q[i + 3], n = Math.hypot(bx - ax, bz - az);
        if (n < 0.01) continue;
        const ox = (-(bz - az) / n) * h, oz = ((bx - ax) / n) * h, L = tuile((ax + bx) / 2, (az + bz) / 2).pave, u0 = cum / 1.6, u1 = (cum + n + 0.6) / 1.6, v0 = 0, v1 = (2 * h) / 1.6;
        const ex = ((bx - ax) / n) * 0.3, ez = ((bz - az) / n) * 0.3;
        const A = [ax - ex + ox, az - ez + oz], B = [bx + ex + ox, bz + ez + oz], C = [bx + ex - ox, bz + ez - oz], Dd = [ax - ex - ox, az - ez - oz];
        const tri = (p, a, q2, b, r2, c) => { const cr = (q2[1] - p[1]) * (r2[0] - p[0]) - (q2[0] - p[0]) * (r2[1] - p[1]); const L2 = cr < 0 ? [[p, a], [r2, c], [q2, b]] : [[p, a], [q2, b], [r2, c]]; for (const [P, U] of L2) som(L, P[0], 0.2, P[1], 0, 1, 0, blancP, U[0], U[1]); };
        tri(A, [u0, v1], B, [u1, v1], C, [u1, v0]); tri(A, [u0, v1], C, [u1, v0], Dd, [u0, v0]);
        cum += n;
      }
    }
  }
  for (const q of routes) if (!surViaduc.has(q) && !pietonne.has(q)) ruban(q, 1, larg(q[0]), 0.15 + larg(q[0]) * 0.004, q[0] >= 5 ? "#3a4161" : "#454d70");
  for (const [nom, l, decs] of [["Saint-Denis", 2.4, [6.4, -6.4]], ["Rachel", 4, [0]], ["Laurier", 1.9, [3.4, -3.4]], ["Cherrier", 4, [0]], ["Parc-La Fontaine", 4, [0]], ["Berri", 4, [0]], ["Papineau", 4, [0]], ["University", 4, [-5.5]], ["Bernard", 1.9, [3.2, -3.2]], ["Saint-Laurent nord", 4, [6]]]) {
    for (const q of D.pistes[nom] || []) for (const d of decs) {
      const p = decale(q.c, d);
      const bords = [decale(q.c, d - l / 2), decale(q.c, d + l / 2)];
      for (const pb of bords) for (let k = 0; k + 3 < pb.length; k += 2) { const mx = (pb[k] + pb[k + 2]) / 2; if (nom !== "Laurier" || mx < -952 || mx > 266) ruban(pb.slice(k, k + 4), 0, 0.12, 0.27, "#dfe5f4", false, "marques"); }
    }
  }
  {
    const cle = (x, z) => Math.round(x) + "," + Math.round(z), fins = new Map();
    for (const q of D.rues) for (const k of [cle(q[1], q[2]), cle(q.at(-2), q.at(-1))]) { if (!fins.has(k)) fins.set(k, []); fins.get(k).push(larg(q[0])); }
    const ecart = (k, w) => { const a = [...fins.get(k)]; a.splice(a.indexOf(w), 1); return a.length ? Math.max(...a) / 2 : -1; };
    const blanc = "#dfe5f4", jaune = "#d9b45c", V = 3.4;
    const proche = (P, x, z) => {
      let m = { d: Infinity };
      for (let i = 0; i + 3 < P.length; i += 2) {
        const ax = P[i], az = P[i + 1], dx = P[i + 2] - ax, dz = P[i + 3] - az, nn = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / nn));
        const px = ax + t * dx, pz = az + t * dz, d = Math.hypot(x - px, z - pz);
        if (d < m.d) { const k = Math.sqrt(nn); m = { d, x: px, z: pz, ux: dx / k, uz: dz / k }; }
      }
      return m;
    };
    const long = (P, q) => {
      for (let i = 1; i + 1 < q.length; i += 2) if (proche(P, q[i], q[i + 1]).d > 4) return false;
      const dx = q.at(-2) - q[1], dz = q.at(-1) - q[2], k = Math.hypot(dx, dz) || 1, m = proche(P, (q[1] + q.at(-2)) / 2, (q[2] + q.at(-1)) / 2);
      return Math.abs((dx * m.ux + dz * m.uz) / k) > 0.9;
    };
    const PJ = D.parcours["Saint-Joseph"], rv2 = alea(77);
    let io = 0;
    for (let i = 0; i < PJ.length; i += 2) if (PJ[i] < PJ[io]) io = i;
    const JN = PJ.slice(0, io + 2), JS = PJ.slice(io), SL = D.axes.saintlaurent[0], SD = D.axes.saintdenis[0], SU = D.axes.sainturbain[0], stu = [];
    const laurierEst = new Set(D.odo ? D.rues.filter((q, i) => D.odonymes[D.odo[i]] === "Avenue Laurier Est" && q.every((v, k) => k % 2 === 0 || (v > -956 && v < 268))) : []);
    const pins = new Set(D.odo ? D.rues.filter((q, i) => /^Avenue des Pins/.test(D.odonymes[D.odo[i]]) && q.every((v, k) => k % 2 === 0 || (v > -1406 && v < -443))) : []), arbresPins = [];
    const mroyal = new Set(D.odo ? D.rues.filter((q, i) => /^Avenue du Mont-Royal/.test(D.odonymes[D.odo[i]]) && q.every((v, k) => k % 2 === 0 || (v > -953 && v < 1046))) : []);
    const fullum = new Set(D.odo ? D.rues.filter((q, i) => D.odonymes[D.odo[i]] === "Rue Fullum" && q.every((v, k) => k === 0 || k % 2 === 1 || (v > -162 && v < 608))) : []);
    const pictoVelo = (l, y0, d, dec, sens) => {
      const seg = (p, r, k) => ruban([p.x, p.y, r.x, r.y], 0, k, Math.max(y0, 0.28), blanc, false, "marques"), P = (al, u) => sur(l, d + al * sens, dec + u);
      for (const h of [-0.55, 0.55]) for (let k = 0; k < 10; k++) { const t0 = (k / 10) * TAU, t1 = ((k + 1) / 10) * TAU; seg(P(h + Math.cos(t0) * 0.3, Math.sin(t0) * 0.3), P(h + Math.cos(t1) * 0.3, Math.sin(t1) * 0.3), 0.07); }
      for (const [p, r] of [[[-0.55, 0], [-0.15, 0.5]], [[-0.15, 0.5], [0, 0]], [[0, 0], [-0.55, 0]], [[0, 0], [0.4, 0.5]], [[0.4, 0.55], [0.55, 0]], [[-0.15, 0.5], [0.4, 0.5]]]) seg(P(...p), P(...r), 0.07);
      seg(P(1.4, 0), P(2.6, 0), 0.12); seg(P(2.6, 0), P(2.0, 0.4), 0.12); seg(P(2.6, 0), P(2.0, -0.4), 0.12);
    };
    const fleche = (l, y, d, dec, sens) => {
      const seg = (p, r, k) => ruban([p.x, p.y, r.x, r.y], 0, k, y, blanc, false, "marques"), P = (al, u) => sur(l, d + al * sens, dec + u);
      seg(P(0, 0), P(3.2, 0), 0.16); seg(P(3.4, 0), P(2.3, 0.6), 0.16); seg(P(3.4, 0), P(2.3, -0.6), 0.16);
    };
    for (const q of D.rues) {
      const c = q[0];
      if ((c !== 0 && c < 5) || surViaduc.has(q) || pietonne.has(q)) continue;
      const w = larg(c), y = 0.162 + w * 0.004, l = S.ligne(q.slice(1)), n = l.n;
      const trait = (d0, d1, dec, e, hex, yy = y, quoi = "marques") => {
        if (d1 - d0 < 0.05) return;
        const p = [], pt = (d) => { const a = sur(l, d, dec); p.push(a.x, a.y); };
        pt(d0); for (const k of l.cum) if (k > d0 + 0.01 && k < d1 - 0.01) pt(k); pt(d1);
        ruban(p, 0, e, yy, hex, false, quoi);
      };
      const ea = ecart(cle(q[1], q[2]), w), eb = ecart(cle(q.at(-2), q.at(-1)), w);
      const a = ea < 0 ? 1 : ea + 0.8, b = eb < 0 ? 1 : eb + 0.8;
      if (n - a - b < 8) continue;
      for (let i = 1; i + 3 < q.length; i += 2) tuile((q[i] + q[i + 2]) / 2, (q[i + 1] + q[i + 3]) / 2).bordures.push([q[i], q[i + 1], q[i + 2], q[i + 3], w / 2, l.cum[(i - 1) / 2], n, a + 3.6, b + 3.6, i, c]);
      if (c >= 5) for (const [e, debut] of [[ea, true], [eb, false]]) {
        if (e < 6) continue;
        const d = debut ? a - 0.6 : n - b + 0.6, sens = debut ? -1 : 1, p = sur(l, d, sens * (w / 2 + 0.9)), ux = p.ux * sens, uz = p.uy * sens;
        signaux.push({ x: p.x, z: p.y, ux, uz, w, ph: Math.abs(ux) > Math.abs(uz) ? 0 : 15 });
        tuile(p.x, p.y).signaux.push(signaux.at(-1));
      }
      const pointilles = (dec, d0, d1) => { for (let d = d0 + 2; d < d1; d += 12) trait(d, Math.min(d + 3, d1), dec, 0.13, blanc); };
      let J = null, nord = 0, su = 0, slp = false, le = laurierEst.has(q) ? (q.at(-2) > q[1] ? 1 : -1) : fullum.has(q) ? (q.at(-1) > q[2] ? 1 : -1) : 0;
      if (c >= 5 && long(PJ, q)) {
        const o = sur(l, n / 2, 0), mN = proche(JN, o.x, o.y), mS = proche(JS, o.x, o.y), m = mN.d < mS.d ? mS : mN;
        const vx = m.x - o.x, vz = m.z - o.y, s = Math.sign(vx * -o.uy + vz * o.ux) || 1, c0 = (s * Math.hypot(vx, vz)) / 2;
        J = { s, c0, m0: c0 - s * 1.5, bord: c0 - s * (1.5 + 3 * V), nord: mN.d < mS.d };
      } else if (c >= 5 && long(SL, q)) { nord = q.at(-1) < q[2] ? 1 : -1; slp = q.every((v, k) => k === 0 || k % 2 === 1 || v > -1640); }
      else if (c >= 5 && long(SU, q)) su = q.at(-1) > q[2] ? -1 : 1;
      const lo = J ? Math.min(J.m0, J.bord) : -w / 2, hi = J ? Math.max(J.m0, J.bord) : w / 2;
      let a2 = a, b2 = b;
      for (const [e, debut] of [[ea, true], [eb, false]]) {
        if (e < 0) continue;
        const d = debut ? a : n - b - 3, cote = debut ? -1 : 1;
        for (let x = lo + 0.9; x <= hi - 0.9; x += 1.15) trait(d, d + 3, x, 0.5, blanc);
        const s = debut ? a + 3.6 : n - b - 4.05, m = w / 2 - 0.4;
        if (J) { if (debut === J.s > 0) trait(s, s + 0.45, (lo + hi) / 2, hi - lo, blanc); }
        else if (nord) { if (debut === nord < 0) trait(s, s + 0.45, 0, slp ? 2 * V : 2 * m, blanc); }
        else if (su) { if (debut === su > 0) trait(s, s + 0.45, su * -1.85, 10.9, blanc); }
        else if (le) { if (debut === le < 0) trait(s, s + 0.45, le * 0.975, 6.75, blanc); else trait(s, s + 0.45, le * -3.4, 1.9, blanc); }
        else trait(s, s + 0.45, (cote * m) / 2, m, blanc);
        if (debut) a2 = a + 5; else b2 = b + 5;
      }
      if (pins.has(q) && n - a2 - b2 > 4) {
        for (const dec of [-0.17, 0.17]) trait(a2, n - b2, dec, 0.12, jaune);
        for (const sg of [-1, 1]) {
          trait(a2, n - b2, sg * 3.3, 0.12, blanc);
          trait(a + 4, n - b - 4, sg * 3.95, 1.1, "#dfe6f5", 0.3, "sol");
          for (let d = a2 + 10; d + 5 < n - b2; d += 45) pictoVelo(l, y, sg > 0 ? d : n - d, sg * 6, sg);
          for (let d = a + 8; d < n - b - 6; d += 10) { const p = sur(l, d, sg * 3.95); arbresPins.push(p); }
        }
        continue;
      }
      if (le && n - a2 - b2 > 4) {
        for (const e of [-2.4, 2.4]) trait(a2, n - b2, le * e, 0.12, blanc);
        for (let d = a2 + 8; d + 6 < n - b2; d += 45) { pictoVelo(l, y, le > 0 ? d : n - d, le * 3.4, le); pictoVelo(l, y, le > 0 ? n - d : d, le * -3.4, -le); }
        for (let d = a2 + 20; d + 6 < n - b2; d += 40) fleche(l, y, le > 0 ? d : n - d, 0, le);
        if (fullum.has(q)) for (let d = a2 + 1; d < n - b2; d += 3) for (const e of [-2.4, 2.4]) { const p = sur(l, d, le * e); bloc(p.x, y, p.y, 0, 0.06, 0.85, 0.06, "#f2f2f2", "sol", G.cyl); bloc(p.x, y + 0.55, p.y, 0, 0.066, 0.12, 0.066, "#ffe066", "lueur", G.cyl); }
        continue;
      }
      if (c < 5 || n - a2 - b2 < 4) continue;
      if (J) {
        for (const k of [1, 2]) pointilles(J.m0 - J.s * k * V, a2, n - b2);
        if (J.nord && n - a - b > 10) {
          const d0 = a + 3.6, d1 = n - b - 3.6;
          trait(d0, d1, J.c0, 3.2, "#9aa0ad", 0.3, "sol");
          trait(d0 + 0.2, d1 - 0.2, J.c0, 2.7, "#2f5a3f", 0.36, "sol");
          for (let d = d0 + 1.5; d < d1 - 1; d += 2.6 + rv2() * 2.4) {
            const p = sur(l, d, J.c0 + (rv2() - 0.5) * 1.2), t = rv2();
            if (t < 0.55) { const h = 1.3 + rv2() * 1.3; bloc(p.x, 0.36, p.y, rv2() * 6, 0.45, h, 0.45, ["#1d4a37", "#2a5f45", "#173d2d"][Math.floor(rv2() * 3)], "sol", G.cone); bloc(p.x, 0.36 + h * 0.6, p.y, 0, 0.2, h * 0.4, 0.2, "#eef3ff", "sol", G.cone); }
            else { const r0 = 0.4 + rv2() * 0.25; bloc(p.x, 0.36 + r0 * 0.6, p.y, rv2() * 6, r0, r0 * 0.8, r0, ["#3b5f47", "#4a6b4c", "#2f5a3f"][Math.floor(rv2() * 3)], "sol", G.boule); bloc(p.x, 0.36 + r0 * 1.1, p.y, 0, r0 * 0.7, r0 * 0.3, r0 * 0.7, "#f4f8ff", "sol", G.boule); }
          }
          for (let d = d0 + 10; d < d1 - 5; d += 36) {
            const p = sur(l, d, J.c0), yaw = Math.atan2(-p.uy, p.ux) + Math.PI / 2;
            bloc(p.x, 0.36, p.y, 0, 0.11, 8, 0.11, "#262a3a", "sol", G.cyl);
            bloc(p.x, 8.2, p.y, yaw, 3.6, 0.09, 0.09, "#262a3a");
            for (const s of [-1, 1]) { const q2 = sur(l, d, J.c0 + s * 1.75); ampoule(q2.x, 8.05, q2.y, LAMPE, 1.5, -1); const q3 = sur(l, d, J.c0 + s * 4.5); flaque(q3.x, q3.y, 9, "#ffb766"); }
          }
        }
        const cd = J.m0 - J.s * 2.5 * V, seg = (p, r) => ruban([p.x, p.y, r.x, r.y], 0, 0.14, y, blanc, false, "marques");
        for (let d = a2 + 12; d + 2 < n - b2; d += 40) {
          const av = sur(l, d + 1.8, cd), ar = sur(l, d - 1.8, cd), g = sur(l, d, cd - 0.65), dr = sur(l, d, cd + 0.65);
          seg(av, g); seg(g, ar); seg(ar, dr); seg(dr, av);
        }
      } else if (nord && slp) {
        for (const dec of [-V, V]) trait(a2, n - b2, dec, 0.12, blanc);
        pointilles(0, a2, n - b2);
        stu.push({ l, decs: [5.45, -5.45], a, b, n });
      } else if (nord) for (const dec of [-V, 0, V]) pointilles(dec, a2, n - b2);
      else if (su) {
        const e = (v) => su * v, seg = (p, r, k = 0.14) => ruban([p.x, p.y, r.x, r.y], 0, k, y, blanc, false, "marques"), sud = -su;
        stu.push({ l, decs: [su * 5.55], a, b, n });
        for (const v of [-4.9, -4.2]) trait(a2, n - b2, e(v), 0.12, blanc);
        for (let d = a2 + 1; d + 1.5 < n - b2; d += 3) seg(sur(l, d, e(-4.9)), sur(l, d + 1.2, e(-4.2)), 0.12);
        for (let d = a2 + 2; d < n - b2; d += 6) trait(d, Math.min(d + 3, n - b2), e(-0.3), 0.2, blanc);
        trait(a2, n - b2, e(3.6), 0.12, blanc);
        for (let d = a2 + 12; d + 2 < n - b2; d += 40) {
          const cd = e(-2.25), av = sur(l, d + 1.8, cd), ar = sur(l, d - 1.8, cd), g = sur(l, d, cd - 0.65), dr = sur(l, d, cd + 0.65);
          seg(av, g); seg(g, ar); seg(ar, dr); seg(dr, av);
        }
        for (let d = a2 + 25; d + 4 < n - b2; d += 50) pictoVelo(l, y, d, e(-6.25), sud);
      }
      else {
        for (const dec of [-0.17, 0.17]) trait(a2, n - b2, dec, 0.12, jaune);
        if (mroyal.has(q)) for (const dec of [-3.6, 3.6]) trait(a2, n - b2, dec, 0.12, blanc);
        else if (!long(SD, q)) for (const dec of [-w / 4, w / 4]) pointilles(dec, a2, n - b2);
      }
    }
    const carrefours = new Map();
    for (const [k, v] of fins) if (v.length > 1) {
      const [x, z] = k.split(",").map(Number), g = Math.floor(x / 20) + "," + Math.floor(z / 20);
      if (!carrefours.has(g)) carrefours.set(g, []);
      carrefours.get(g).push([x, z, Math.max(...v) / 2]);
    }
    const libre = (x, z) => {
      const i = Math.floor(x / 20), j = Math.floor(z / 20);
      for (let u = i - 1; u <= i + 1; u++) for (let v = j - 1; v <= j + 1; v++) for (const [cx, cz, e] of carrefours.get(u + "," + v) || []) if (Math.hypot(x - cx, z - cz) < e + 6.5) return false;
      return true;
    };
    const rap = alea(13);
    for (const p of arbresPins) {
      if (!libre(p.x, p.y)) continue;
      const h = 12 + rap() * 4, i0 = rap() * 6;
      bloc(p.x, 0.3, p.y, 0, 0.36, h * 0.62, 0.36, "#2b2733", "sol", G.tronc);
      for (let k = 0; k < 6; k++) {
        const a = i0 + k * 1.05, inc = 0.5 + rap() * 0.35, lb = h * (0.38 + rap() * 0.12), y0 = h * (0.34 + k * 0.05);
        bloc(p.x, y0, p.y, a, 0.12, lb, 0.12, "#2b2733", "sol", G.tronc, inc);
        const ex = p.x + Math.sin(inc) * lb * 0.6 * Math.sin(a), ez = p.y + Math.sin(inc) * lb * 0.6 * Math.cos(a);
        bloc(ex, y0 + Math.cos(inc) * lb * 0.55, ez, a + 0.8, 0.06, lb * 0.5, 0.06, "#2b2733", "sol", G.tronc, inc + 0.3);
        for (let q = 0; q < 3; q++) { const f = 0.4 + q * 0.25; ampoule(p.x + Math.sin(inc) * lb * f * Math.sin(a), y0 + Math.cos(inc) * lb * f + 0.2, p.y + Math.sin(inc) * lb * f * Math.cos(a), "#fff1c9", 0.26); }
      }
    }
    const CARRO = HQ ? profilAuto() : null;
    const rv = alea(9), teintes = ["#7a1f2b", "#2b3a55", "#d9d9de", "#1c1d22", "#58606e", "#8a6d3b", "#2f5d50"];
    for (const t of stu) for (const dec of t.decs) for (let d = t.a + 3; d + 3 < t.n - t.b; d += 6.4) {
      if (rv() < 0.2) continue;
      const p = sur(t.l, d, dec);
      if (!libre(p.x, p.y)) continue;
      const yaw = Math.atan2(-p.uy, p.ux) + (rv() - 0.5) * 0.04, ox = p.ux * 0.2, oz = p.uy * 0.2;
      const teinte = teintes[Math.floor(rv() * teintes.length)];
      if (CARRO) {
        const T = tuile(p.x, p.y).sol, m = poser(p.x, 0, p.y, yaw, 1, 1, 1);
        ajouter(T, CARRO[0], m, coul(teinte)); ajouter(T, CARRO[1], poser(p.x, 0, p.y, yaw, 1, 1, 1), coul("#1d2233"));
        bloc(p.x - ox, 1.52, p.y - oz, yaw, 1.5, 0.08, 1.5, "#eef3ff"); bloc(p.x + p.ux * 1.55, 1.0, p.y + p.uy * 1.55, yaw, 0.9, 0.05, 1.5, "#eef3ff");
      } else {
        bloc(p.x, 0.25, p.y, yaw, 4.3, 0.75, 1.8, teinte);
        bloc(p.x - ox, 1, p.y - oz, yaw, 2.3, 0.6, 1.62, "#1d2233");
        bloc(p.x - ox, 1.6, p.y - oz, yaw, 2.2, 0.1, 1.5, "#eef3ff");
        bloc(p.x + p.ux * 1.4, 1, p.y + p.uy * 1.4, yaw, 1.1, 0.06, 1.6, "#eef3ff");
      }
      for (const al of [-1.35, 1.35]) for (const la of [-0.82, 0.82]) bloc(p.x + p.ux * al - p.uy * la, 0.33, p.y + p.uy * al + p.ux * la, yaw, 0.33, 0.33, 0.2, "#111318", "sol", G.roue);
    }
    const rp = alea(5), feuillage = ["#24493d", "#2d5644", "#3b5f47"], arbuste = ["#3b5f47", "#4a6b4c", "#7a3a35"];
    for (const q of D.pistes["Saint-Denis"] || []) {
      const l = S.ligne(q.c);
      for (const cote of [-1, 1]) for (let d = 2; d + 2 < l.n; d += 3.1) {
        const a = sur(l, d, cote * 4.55);
        if (!libre(a.x, a.y)) continue;
        const yaw = Math.atan2(-a.uy, a.ux), ux = a.ux, uz = a.uy, t = rp(), pos = (k) => [a.x + ux * k, a.y + uz * k];
        bloc(a.x, 0, a.y, yaw, 2.6, 0.5, 0.9, "#8d93a8");
        bloc(a.x, 0.5, a.y, yaw, 2.5, 0.05, 0.8, "#eef3ff");
        if (t < 0.4) for (const k of [-0.8, 0, 0.8]) {
          const [x, z] = pos(k + (rp() - 0.5) * 0.2), h = 0.9 + rp() * 0.7;
          bloc(x, 0.5, z, rp() * 6, 0.34, h, 0.34, feuillage[Math.floor(rp() * 3)], "sol", G.cone);
          bloc(x, 0.5 + h * 0.62, z, 0, 0.15, h * 0.38, 0.15, "#eef3ff", "sol", G.cone);
        }
        else if (t < 0.75) for (const k of [-0.55, 0.55]) {
          const [x, z] = pos(k), r0 = 0.38 + rp() * 0.14;
          bloc(x, 0.5 + r0 * 0.7, z, rp() * 6, r0, r0 * 0.85, r0, arbuste[Math.floor(rp() * 3)], "sol", G.boule);
          bloc(x, 0.5 + r0 * 1.2, z, 0, r0 * 0.7, r0 * 0.35, r0 * 0.7, "#f4f8ff", "sol", G.boule);
        }
        else for (let k = 0; k < 7; k++) {
          const [x, z] = pos((rp() - 0.5) * 2), h = 0.7 + rp() * 0.5;
          bloc(x + (rp() - 0.5) * 0.4, 0.5, z + (rp() - 0.5) * 0.4, 0, 0.07, h, 0.07, "#b8a27a", "sol", G.cone);
        }
        if (rp() < 0.3) for (let k = 0; k < 5; k++) { const [x, z] = pos((k - 2) * 0.45); ampoule(x, 0.9 + rp() * 0.5, z, "#ffcf7a", 0.22); }
      }
    }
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
  let porteMetro = null;
  const dansPoly = (x, z, p) => { let r = false; for (let i = 1, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < ((p[j] - p[i]) * (z - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) r = !r; return r; };
  const trouver = (pt) => (pt ? E.bat.find((b) => pt[0] > b.bb[0] && pt[0] < b.bb[2] && pt[1] > b.bb[1] && pt[1] < b.bb[3] && dansPoly(pt[0], pt[1], b.p)) : null);
  const edicule = trouver(D.places.edicule), kiosqueB = trouver(D.places.kiosque), eglises = (D.places.eglises || []).map(trouver).filter(Boolean);
  const contour = (b) => { const pts = points2(b.p, 1); let aire = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], c = pts[(i + 1) % pts.length]; aire += a.x * c.y - c.x * a.y; } if (aire > 0) pts.reverse(); return pts; };
  const bandeMur = (L, a, c, y0, y1, col) => {
    const dx = c.x - a.x, dz = c.y - a.y, n = Math.hypot(dx, dz) || 1, nx = -dz / n, nz = dx / n;
    som(L, a.x, y0, a.y, nx, 0, nz, col); som(L, c.x, y0, c.y, nx, 0, nz, col); som(L, c.x, y1, c.y, nx, 0, nz, col);
    som(L, a.x, y0, a.y, nx, 0, nz, col); som(L, c.x, y1, c.y, nx, 0, nz, col); som(L, a.x, y1, a.y, nx, 0, nz, col);
  };
  const enGrille = (b) => { for (let i = Math.floor(b.bb[0] / CEL); i <= Math.floor(b.bb[2] / CEL); i++) for (let j = Math.floor(b.bb[1] / CEL); j <= Math.floor(b.bb[3] / CEL); j++) { const k = cle(i, j); if (!grille.has(k)) grille.set(k, []); grille.get(k).push(b); } };
  for (const b of E.bat) {
    if (b === edicule || b === kiosqueB || eglises.includes(b)) continue;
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
      if (n > 3.5 && h > 5) t.facades.push([a.x, a.y, c.x, c.y, h, b.i * 7 + i]);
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

  const troncons = new Map();
  for (const q of D.rues) {
    if (surViaduc.has(q)) continue;
    const h = larg(q[0]) / 2 + 0.4;
    for (let i = 1; i + 3 < q.length; i += 2) {
      const s = [q[i], q[i + 1], q[i + 2], q[i + 3], h];
      for (let u = Math.floor((Math.min(s[0], s[2]) - h) / 25); u <= Math.floor((Math.max(s[0], s[2]) + h) / 25); u++)
        for (let v = Math.floor((Math.min(s[1], s[3]) - h) / 25); v <= Math.floor((Math.max(s[1], s[3]) + h) / 25); v++) {
          const k = u * 10000 + v;
          if (!troncons.has(k)) troncons.set(k, []);
          troncons.get(k).push(s);
        }
    }
  }
  const chaussee = (x, z) => {
    for (const [ax, az, bx, bz, h] of troncons.get(Math.floor(x / 25) * 10000 + Math.floor(z / 25)) || []) {
      const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      if (Math.hypot(x - ax - t * dx, z - az - t * dz) < h) return true;
    }
    return false;
  };
  for (const q of D.rues) {
    if (surViaduc.has(q)) continue;
    const w = larg(q[0]), l = S.ligne(q.slice(1)), pas = w >= 12 ? 34 : 42;
    for (let d = pas / 2, k = Math.floor(hash(q[1]) * 2); d < l.n; d += pas, k++) {
      const cote = k % 2 ? 1 : -1, a = sur(l, d, cote * (w / 2 + 1.4)), yaw = Math.atan2(-a.uy, a.ux) + (cote > 0 ? Math.PI / 2 : -Math.PI / 2);
      if (chaussee(a.x, a.y) || sousV(a.x, a.y)) continue;
      bloc(a.x, 0, a.y, 0, 0.1, 7.2, 0.1, "#262a3a", "sol", G.cyl);
      const bx = a.x + a.uy * cote * 1.3, bz = a.y - a.ux * cote * 1.3;
      bloc((a.x + bx) / 2, 7.1, (a.y + bz) / 2, yaw, 1.4, 0.08, 0.08, "#262a3a");
      ampoule(bx, 6.95, bz, LAMPE, 1.5, -1);
      flaque(bx, bz, 9, "#ffb766");
      lampes.push([bx, 6.9, bz]); tuile(bx, bz).cones.push([bx, 6.9, bz]);
    }
  }
  const atlas = D.odo ? panneaux(D.odonymes, renderer) : null;
  if (atlas) {
    const noeuds = new Map(), blanc = coul("#ffffff");
    D.rues.forEach((q, i) => {
      const nom = D.odonymes[D.odo[i]], c = q[0], n = q.length;
      if (!nom || (c !== 0 && c < 5) || surViaduc.has(q)) return;
      for (const [x, z, x2, z2] of [[q[1], q[2], q[3], q[4]], [q[n - 2], q[n - 1], q[n - 4], q[n - 3]]]) {
        const k = Math.round(x) + "," + Math.round(z), d = Math.hypot(x2 - x, z2 - z) || 1;
        if (!noeuds.has(k)) noeuds.set(k, { x, z, r: [] });
        noeuds.get(k).r.push({ nom, i: D.odo[i], ux: (x2 - x) / d, uz: (z2 - z) / d, w: larg(c) });
      }
    });
    const plaque = (x, y, z, ux, uz, i) => {
      const L = tuile(x, z).panneaux, [u0, v0, u1, v1] = atlas.uv(i), hw = 0.8, hh = 0.15;
      for (const s of [1, -1]) {
        const nx = -uz * s, nz = ux * s, ox = nx * 0.012, oz = nz * 0.012;
        const lx = x - ux * hw * s + ox, lz = z - uz * hw * s + oz, rx = x + ux * hw * s + ox, rz = z + uz * hw * s + oz;
        som(L, lx, y - hh, lz, nx, 0, nz, blanc, u0, v0); som(L, rx, y - hh, rz, nx, 0, nz, blanc, u1, v0); som(L, rx, y + hh, rz, nx, 0, nz, blanc, u1, v1);
        som(L, lx, y - hh, lz, nx, 0, nz, blanc, u0, v0); som(L, rx, y + hh, rz, nx, 0, nz, blanc, u1, v1); som(L, lx, y + hh, lz, nx, 0, nz, blanc, u0, v1);
      }
    };
    for (const nd of noeuds.values()) {
      const a = nd.r[0], b = nd.r.find((e) => e.nom !== a.nom);
      if (!b) continue;
      for (const [sa, sb] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const px = nd.x + a.ux * sa * (b.w / 2 + 1.3) + b.ux * sb * (a.w / 2 + 1.3), pz = nd.z + a.uz * sa * (b.w / 2 + 1.3) + b.uz * sb * (a.w / 2 + 1.3);
        if (chaussee(px, pz) || sousV(px, pz)) continue;
        bloc(px, 0, pz, 0, 0.05, 2.71, 0.05, "#3a3f52", "sol", G.cyl);
        plaque(px, 3.16, pz, a.ux, a.uz, a.i); plaque(px, 2.86, pz, b.ux, b.uz, b.i);
        break;
      }
    }
  }

  for (const a of E.arbres) {
    if (sousV(a.x, a.y)) continue;
    if (!a.c) tuile(a.x, a.y).arbres.push(a);
    if (a.c) {
      bloc(a.x, 0, a.y, 0, 0.22, 1.2, 0.22, "#3a2a24", "sol", G.cyl);
      for (const [y, s, h, c] of [[1, 2.4, 3.6, "#1a3d3c"], [2.6, 1.9, 3.2, "#21504c"], [4.2, 1.3, 2.8, "#2b5f59"]]) bloc(a.x, y * a.h / 9, a.y, a.i, s * a.h / 9, h * a.h / 9, s * a.h / 9, c, "sol", HQ ? G.cone12 : G.cone);
      bloc(a.x, 6.3 * a.h / 9, a.y, a.i, 0.5 * a.h / 9, 1.2 * a.h / 9, 0.5 * a.h / 9, "#e6eefc", "sol", HQ ? G.cone12 : G.cone);
    } else {
      const h = a.h * 0.85;
      bloc(a.x, 0, a.y, 0, 0.22, h * 0.72, 0.22, "#2b2733", "sol", G.tronc);
      for (let k = 0; k < 4; k++) bloc(a.x, h * (0.38 + k * 0.08), a.y, a.i + k * 1.7, 0.09, h * 0.42, 0.09, "#2b2733", "sol", G.tronc, 0.55 + hash(a.i + k) * 0.3);
    }
  }

  const fils = E.feux.filter((f) => f.t === "fils");
  for (const f of E.feux) {
    if (f.t === "fils" || sousV(f.x, f.y)) continue;
    bloc(f.x, 0, f.y, 0, 0.18, 6.6, 0.18, "#2a2430", "sol", G.tronc);
    if (f.t === "multi") {
      const ph = f.i * 1.3;
      for (let k = 0; k < 44; k++) { const y = 0.45 + k * 0.068, a = ph + k * 0.62, R = 0.2 - (y / 6.6) * 0.07; ampoule(f.x + Math.cos(a) * R, y, f.y + Math.sin(a) * R, MULTI[(k + f.i) % 6], 0.55); }
      flaque(f.x, f.y, 4.5, MULTI[f.i % 6]);
    }
    for (let k = 0; k < 4; k++) bloc(f.x, 3.4 + k * 0.5, f.y, f.i * 0.9 + k * 1.57, 0.07, 3.3, 0.07, "#2a2430", "sol", G.tronc, 0.6 + k * 0.08);
    if (f.t === "boules") {
      const chaud = f.i % 4 < 2, base = chaud ? "#ffc56e" : "#a8d8ff", pointes = chaud ? ["#fff1c9", "#ffd23f", "#ff9a5c"] : ["#ffffff", "#c7b8ff", "#8fe3ff"];
      const eclat = (cx, cy, cz, R, nr, s0) => {
        for (let k = 0; k < nr; k++) {
          const yy = 1 - (2 * (k + 0.5)) / nr, rad = Math.sqrt(1 - yy * yy), th = k * 2.39996 + f.i, dx = Math.cos(th) * rad, dz = Math.sin(th) * rad, L = R * (0.82 + r() * 0.3);
          for (const [t, s, c] of [[0.3, 0.55, base], [0.55, 0.65, base], [0.78, 0.75, pointes[k % 3]], [1, 1.25, pointes[(k + 1) % 3]]]) ampoule(cx + dx * L * t, cy + yy * L * t, cz + dz * L * t, c, s0 * s);
        }
        ampoule(cx, cy, cz, base, s0 * 5, -1);
      };
      eclat(f.x, 5.5, f.y, 1.25, 46, 0.32);
      for (let k = 0; k < 4; k++) { const a = r() * TAU, R = 1.4 + r() * 0.8; eclat(f.x + Math.cos(a) * R, 4.6 + r() * 2.4, f.y + Math.sin(a) * R, 0.5, 18, 0.2); }
      continue;
    }
    const n = 16;
    for (let k = 0; k < n; k++) {
      const a = r() * TAU, rr = Math.sqrt(r()), y = 4.4 + r() * 3.4, R = (2.6 - (y - 4.4) * 0.35) * rr;
      const c = f.t === "multi" ? MULTI[(k + f.i) % 6] : f.t === "dore" ? DORES[k % 3] : f.i % 4 < 2 ? CHAUD : FROID;
      ampoule(f.x + Math.cos(a) * R, y, f.y + Math.sin(a) * R, c, f.t === "boules" ? 0.75 : f.t === "multi" ? 0.45 : 0.28);
    }
    if (f.t === "boules") ampoule(f.x, 5.5, f.y, f.i % 4 < 2 ? CHAUD : FROID, 3.2, -1);
  }
  for (const f of fils) {
    for (const e of [-9.8, 9.8]) bloc(f.x + e, 0, f.y, 0, 0.09, 7, 0.09, "#2a2430", "sol", G.cyl);
    guirlande(f.x - 9.8, f.y, f.x + 9.8, f.y, 6.9, 1.3, 22, BLANC, 0.22);
  }

  const sapin = (x, z, h, lum, i, y0 = 0) => {
    bloc(x, y0, z, 0, 0.06 * h, 0.1 * h, 0.06 * h, "#3a2419", "sol", G.cyl);
    for (let k = 0; k < 5; k++) bloc(x, y0 + h * (0.06 + k * 0.17), z, k, h * 0.34 * (1 - k * 0.17), h * 0.36, h * 0.34 * (1 - k * 0.17), k % 2 ? "#1c5a41" : "#174b38", "sol", HQ ? G.cone12 : G.cone);
    for (let k = 0; k < lum; k++) { const b = (k + 0.5) / lum, a = k * 2.4, R = h * 0.34 * (1 - b) + 0.15; ampoule(x + Math.cos(a) * R, y0 + h * (0.1 + b * 0.82), z + Math.sin(a) * R, MULTI[(k + i) % 6], h > 12 ? 0.42 : 0.3); }
    if (lum > 20) ampoule(x, y0 + h * 1.02, z, "#ffd23f", 2.2, -1);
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
  {
    const ld = S.ligne(D.parcours.Duluth), croise = D.rues.filter((q) => { let a = Infinity, b = -Infinity, c = Infinity, e = -Infinity; for (let k = 1; k < q.length; k += 2) { a = Math.min(a, q[k]); b = Math.max(b, q[k]); c = Math.min(c, q[k + 1]); e = Math.max(e, q[k + 1]); } return b - a < 25 && e - c > 25 && c < 492 && e > 484; }).map((q) => q[1]);
    let i = 0;
    for (let d = 8; d < ld.n; d += 13) for (const c of [-2.6, 2.6]) {
      const q = sur(ld, d, c);
      if (!(q.x > -938 && q.x < -226 && croise.every((x) => Math.abs(x - q.x) > 9))) continue;
      const yaw = Math.atan2(-q.uy, q.ux);
      bloc(q.x, 0, q.y, yaw, 1.9, 0.95, 1.9, "#8d93a8"); bloc(q.x, 0.95, q.y, yaw, 2, 0.08, 2, "#a3a9bb"); bloc(q.x, 0.97, q.y, yaw, 1.7, 0.06, 1.7, "#eef3ff");
      sapin(q.x, q.y, 5.2, i % 2 ? 18 : 10, i, 1); i++;
    }
  }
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
  if (edicule) {
    const pts = contour(edicule), b = edicule, cx = (b.bb[0] + b.bb[2]) / 2, cz = (b.bb[1] + b.bb[3]) / 2, t = tuile(cx, cz), h = 3.6;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], c = pts[(i + 1) % pts.length], n = Math.hypot(c.x - a.x, c.y - a.y);
      bandeMur(t.lueur, a, c, 0, h, coul("#86c3d6")); bandeMur(t.sol, a, c, h - 0.35, h + 0.05, coul("#2a3140"));
      for (let k = 0; k <= Math.floor(n / 2.2); k++) { const u = Math.min(1, (k * 2.2) / n), x = a.x + (c.x - a.x) * u, z = a.y + (c.y - a.y) * u; bloc(x, 0, z, 0, 0.12, h, 0.12, "#2a3140"); }
    }
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(pts, [])) triSol(t.sol, pts[i].x, pts[i].y, pts[j].x, pts[j].y, pts[k].x, pts[k].y, h + 0.05, coul("#3f7d4b"));
    bloc(cx, h, cz, 0, (b.bb[2] - b.bb[0]) * 0.3, 1.7, (b.bb[3] - b.bb[1]) * 0.3, "#4b8f55", "sol", G.boule);
    bloc(cx + 1.2, h + 1.2, cz - 0.8, 0, 1.6, 0.9, 1.4, "#5a9e5f", "sol", G.boule);
    flaque(cx, cz, 14, "#bfe6ff");
    enGrille(b);
    const cible = D.places.metros && D.places.metros[0];
    if (cible) {
      let best = null;
      for (let i = 0; i < pts.length; i++) { const a = pts[i], c = pts[(i + 1) % pts.length], n = Math.hypot(c.x - a.x, c.y - a.y); if (n < 3) continue; const mx = (a.x + c.x) / 2, mz = (a.y + c.y) / 2, d = Math.hypot(mx - cible[0], mz - cible[1]); if (!best || d < best.d) best = { d, mx, mz, ux: (c.x - a.x) / n, uz: (c.y - a.y) / n }; }
      const { mx, mz, ux, uz } = best, nx = -uz, nz = ux, yaw = Math.atan2(-uz, ux);
      bloc(mx + nx * 0.08, 0, mz + nz * 0.08, yaw, 2.6, 2.75, 0.12, "#2a3140");
      bloc(mx + nx * 0.15, 0, mz + nz * 0.15, yaw, 2.3, 2.55, 0.02, "#fff4dc", "lueur");
      bloc(mx + nx * 0.17, 0, mz + nz * 0.17, yaw, 0.06, 2.55, 0.03, "#2a3140");
      bloc(mx + nx * 0.2, 2.85, mz + nz * 0.2, yaw, 1.1, 0.6, 0.1, "#2d6fdd", "lueur");
      bloc(mx + nx * 0.26, 2.95, mz + nz * 0.26, yaw, 0.5, 0.4, 0.02, "#ffffff", "lueur");
      flaque(mx + nx * 2, mz + nz * 2, 6, "#fff4dc");
      porteMetro = { x: mx + nx * 0.9, z: mz + nz * 0.9, nx, nz };
    }
  }
  if (kiosqueB) {
    const pts = contour(kiosqueB), b = kiosqueB, cx = (b.bb[0] + b.bb[2]) / 2, cz = (b.bb[1] + b.bb[3]) / 2, t = tuile(cx, cz), rk = alea(55);
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], c = pts[(i + 1) % pts.length], dx = c.x - a.x, dz = c.y - a.y, n = Math.hypot(dx, dz);
      if (n < 0.3) continue;
      const ux = dx / n, uz = dz / n, nx = -uz, nz = ux, yaw = Math.atan2(-uz, ux);
      bandeMur(t.sol, a, c, 0, 0.9, coul("#7c4e2e")); bandeMur(t.lueur, a, c, 0.9, 2.5, coul("#ffcf7a")); bandeMur(t.sol, a, c, 2.5, 3.2, coul("#b3262e"));
      for (let d = 0.2; d < n; d += 0.42) ampoule(a.x + ux * d + nx * 0.1, 3.18, a.y + uz * d + nz * 0.1, MULTI[Math.floor(d / 0.42) % 6], 0.38);
      if (n < 3) continue;
      const mx = (a.x + c.x) / 2 + nx * 0.5, mz = (a.y + c.y) / 2 + nz * 0.5;
      bloc(mx, 0, mz, yaw, n - 1, 0.85, 0.6, "#5a3a22");
      for (let d = -n / 2 + 0.9; d < n / 2 - 0.8; d += 0.45) {
        const x = mx + ux * d + nx * (rk() - 0.5) * 0.3, z = mz + uz * d + nz * (rk() - 0.5) * 0.3, q = rk();
        if (q < 0.3) { bloc(x, 0.85, z, rk() * 6, 0.16, 0.5, 0.16, "#1f5038", "sol", G.cone); ampoule(x, 1.38, z, "#ffd23f", 0.3); }
        else if (q < 0.65) { const c2 = MULTI[Math.floor(rk() * 6)]; bloc(x, 0.97, z, 0, 0.1, 0.1, 0.1, c2, "lueur", G.boule); ampoule(x, 0.97, z, c2, 0.25); }
        else { const s2 = 0.18 + rk() * 0.12; bloc(x, 0.85, z, rk() * 6, s2, s2, s2, ["#c8323a", "#2d6fdd", "#3bb273", "#ffd23f"][Math.floor(rk() * 4)]); bloc(x, 0.85, z, 0, s2 * 1.02, s2 * 1.02, 0.04, "#f4f1e8"); }
      }
    }
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(pts, [])) triSol(t.sol, pts[i].x, pts[i].y, pts[j].x, pts[j].y, pts[k].x, pts[k].y, 3.2, coul("#eef3ff"));
    bloc(cx, 3.2, cz, 0, 0.5, 0.5, 0.5, "#ffd23f", "lueur", G.boule); ampoule(cx, 3.9, cz, "#ffd23f", 3, -1); ampoule(cx, 2.5, cz, CHAUD, 6, -1);
    flaque(cx, cz, 12, "#ffcf8a");
    enGrille(b);
  }
  if (!kiosqueB) {
    const k = E.kiosqueGodin;
    bloc(k.x, 0, k.y, 0, 3.6, 2.5, 5, "#7c4e2e"); for (const s of [-1, 1]) bloc(k.x + s * 1.05, 2.5, k.y, 0, 2.5, 0.12, 5.6, k.c, "sol", G.boite, 0, -s * 0.55);
    bloc(k.x + 1.81, 1, k.y, 0, 0.05, 1.05, 4.2, "#ffd488", "lueur"); ampoule(k.x, 3.5, k.y, CHAUD, 4, -1);
  }
  {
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

  const commerces = new Map();
  if (D.odo) D.rues.forEach((q, i) => {
    if (!/^(Boulevard Saint-Laurent|Avenue Laurier Ouest|Avenue du Mont-Royal|Avenue Duluth)/.test(D.odonymes[D.odo[i]])) return;
    for (let k = 1; k + 3 < q.length; k += 2) for (const [x, z] of [[q[k], q[k + 1]], [q[k + 2], q[k + 3]], [(q[k] + q[k + 2]) / 2, (q[k + 1] + q[k + 3]) / 2]]) { const c = Math.floor(x / 25) * 10000 + Math.floor(z / 25); if (!commerces.has(c)) commerces.set(c, []); commerces.get(c).push([q[k], q[k + 1], q[k + 2], q[k + 3], larg(q[0]) / 2]); }
  });
  const surCommerce = (x, z) => {
    for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (const [ax, az, bx, bz, h] of commerces.get((Math.floor(x / 25) + u) * 10000 + Math.floor(z / 25) + v) || []) {
      const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      if (Math.hypot(x - ax - t * dx, z - az - t * dz) - h < 6.5) return true;
    }
    return false;
  };
  const distRue = (x, z) => {
    let m = Infinity;
    for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (const [ax, az, bx, bz, h] of troncons.get((Math.floor(x / 25) + u) * 10000 + Math.floor(z / 25) + v) || []) {
      const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      m = Math.min(m, Math.hypot(x - ax - t * dx, z - az - t * dz) - h);
    }
    return m;
  };
  for (const b of eglises) {
    const pts = contour(b), cxB = (b.bb[0] + b.bb[2]) / 2, czB = (b.bb[1] + b.bb[3]) / 2, T = tuile(cxB, czB), pierre = coul("#ffffff");
    const plages = (ux, uz) => { let s0 = Infinity, s1 = -Infinity, t0 = Infinity, t1 = -Infinity; for (const p of pts) { const s = p.x * ux + p.y * uz, t = -p.x * uz + p.y * ux; s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); } return { ux, uz, s0, s1, t0, t1, a: (s1 - s0) * (t1 - t0) }; };
    let o = null;
    for (let i = 0; i < pts.length; i++) { const a = pts[i], c = pts[(i + 1) % pts.length], n = Math.hypot(c.x - a.x, c.y - a.y); if (n < 1) continue; const p = plages((c.x - a.x) / n, (c.y - a.y) / n); if (!o || p.a < o.a) o = p; }
    const cible = (D.places.eglises.find((e) => trouver(e) === b) || []).slice(2);
    if (cible.length === 2) {
      const vx = cible[0] - cxB, vz = cible[1] - czB;
      if (Math.abs(vx * o.ux + vz * o.uz) < Math.abs(-vx * o.uz + vz * o.ux)) o = plages(-o.uz, o.ux);
      if (vx * o.ux + vz * o.uz < 0) o = plages(-o.ux, -o.uz);
    } else if (o.s1 - o.s0 < o.t1 - o.t0) o = plages(-o.uz, o.ux);
    const { ux, uz, s0, s1, t0, t1 } = o, Lg = s1 - s0, Wg = t1 - t0, tc = (t0 + t1) / 2, Hc = 13, Hr = Hc + Wg * 0.42;
    const E = (s, t, y) => [s * ux - t * uz, y, s * uz + t * ux];
    const fa = E(s1, tc, 0), fb = E(s0, tc, 0), sg = cible.length === 2 ? 1 : distRue(fa[0], fa[2]) <= distRue(fb[0], fb[2]) ? 1 : -1, sF = sg > 0 ? s1 : s0, sB = sg > 0 ? s0 : s1;
    let cum = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], c = pts[(i + 1) % pts.length], n = Math.hypot(c.x - a.x, c.y - a.y);
      if (n < 0.05) continue;
      quadL(T.pierre, [a.x, 0, a.y], [c.x, 0, c.y], [c.x, Hc, c.y], [a.x, Hc, a.y], [-(c.y - a.y) / n, 0, (c.x - a.x) / n], pierre, [[cum / 2.4, 0], [(cum + n) / 2.4, 0], [(cum + n) / 2.4, Hc / 2.4], [cum / 2.4, Hc / 2.4]]);
      cum += n;
    }
    const toit = coul("#dfe6f5"), ard = coul("#4a5263"), m = 0.6;
    for (const side of [-1, 1]) {
      const a = E(s0 - m, tc + side * (Wg / 2 + m), Hc - 0.3), b2 = E(s1 + m, tc + side * (Wg / 2 + m), Hc - 0.3), c = E(s1 + m, tc, Hr), d = E(s0 - m, tc, Hr);
      const ln = Math.hypot(Wg / 2 + m, Hr - Hc + 0.3), ny = (Wg / 2 + m) / ln, nt = (Hr - Hc + 0.3) / ln;
      quadL(T.sol, a, b2, c, d, [-uz * side * nt, ny, ux * side * nt], toit);
      quadL(T.sol, E(s0 - m, tc + side * (Wg / 2 + m), Hc - 0.5), E(s1 + m, tc + side * (Wg / 2 + m), Hc - 0.5), b2, a, [-uz * side, 0, ux * side], ard);
    }
    for (const s of [s0, s1]) {
      const a = E(s, t0, Hc), c = E(s, t1, Hc), d = E(s, tc, Hr), nn = [ux * (s === s1 ? 1 : -1), 0, uz * (s === s1 ? 1 : -1)];
      quadL(T.pierre, a, c, d, d, nn, pierre, [[0, Hc / 2.4], [Wg / 2.4, Hc / 2.4], [Wg / 4.8, Hr / 2.4], [Wg / 4.8, Hr / 2.4]]);
    }
    const vitraux = ["#3b5bdb", "#c92a2a", "#f2b134", "#2b8a3e", "#7048e8", "#1c7ed6"], ts = Math.min(8, Wg * 0.45);
    let k = 0;
    for (let s = Math.min(s0, s1) + 4; s < Math.max(s0, s1) - 3; s += 4.5) {
      if (Math.abs(s - sF) < ts + 2) continue;
      for (const side of [-1, 1]) {
        const t = tc + side * (Wg / 2 + 0.08), col = coul(vitraux[k++ % vitraux.length]), nn = [-uz * side, 0, ux * side];
        quadL(T.lueur, E(s - 0.8, t, 3.5), E(s + 0.8, t, 3.5), E(s + 0.8, t, 8.2), E(s - 0.8, t, 8.2), nn, col);
        quadL(T.lueur, E(s - 0.8, t, 8.2), E(s + 0.8, t, 8.2), E(s, t, 9.3), E(s, t, 9.3), nn, col);
      }
    }
    const sT = sF - sg * ts / 2, Ht = 32, cT = E(sT, tc, 0);
    for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = ux * du - uz * dv, nz = uz * du + ux * dv, cxF = cT[0] + nx * ts / 2, czF = cT[2] + nz * ts / 2, px = -nz, pz = nx;
      quadL(T.pierre, [cxF - px * ts / 2, 0, czF - pz * ts / 2], [cxF + px * ts / 2, 0, czF + pz * ts / 2], [cxF + px * ts / 2, Ht, czF + pz * ts / 2], [cxF - px * ts / 2, Ht, czF - pz * ts / 2], [nx, 0, nz], pierre, [[0, 0], [ts / 2.4, 0], [ts / 2.4, Ht / 2.4], [0, Ht / 2.4]]);
      const ox = cxF + nx * 0.06, oz = czF + nz * 0.06, w2 = ts * 0.22;
      quadL(T.lueur, [ox - px * w2, Ht - 6.5, oz - pz * w2], [ox + px * w2, Ht - 6.5, oz + pz * w2], [ox + px * w2, Ht - 2, oz + pz * w2], [ox - px * w2, Ht - 2, oz - pz * w2], [nx, 0, nz], coul("#2a2233"));
      const L3 = T.lueur, ch = coul("#f4ecd2"), R = ts * 0.28, yC = Ht - 11;
      for (let q = 0; q < 16; q++) { const a1 = (q / 16) * TAU, a2 = ((q + 1) / 16) * TAU; const P = (a) => [ox + px * Math.cos(a) * R, yC + Math.sin(a) * R, oz + pz * Math.cos(a) * R]; quadL(L3, [ox, yC, oz], P(a1), P(a2), P(a2), [nx, 0, nz], ch); }
      if (du === sg && dv === 0) {
        quadL(T.lueur, [ox - px * 1.3, 0, oz - pz * 1.3], [ox + px * 1.3, 0, oz + pz * 1.3], [ox + px * 1.3, 4.2, oz + pz * 1.3], [ox - px * 1.3, 4.2, oz - pz * 1.3], [nx, 0, nz], coul("#6b3f22"));
        flaque(ox + nx * 4, oz + nz * 4, 16, "#ffcf8a"); ampoule(ox + nx * 2, 6, oz + nz * 2, "#ffe2b0", 7, -1);
      }
    }
    bloc(cT[0], Ht, cT[2], Math.atan2(-uz, ux) + Math.PI / 8, ts * 0.66, 18, ts * 0.66, "#4a5263", "sol", G.cone);
    for (const [du, dv] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = cT[0] + (ux * du - uz * dv) * ts * 0.45, z = cT[2] + (uz * du + ux * dv) * ts * 0.45; bloc(x, Ht, z, 0, 0.5, 4, 0.5, "#4a5263", "sol", G.cone); }
    bloc(cT[0], Ht + 18, cT[2], Math.atan2(-uz, ux), 0.14, 2.4, 0.14, "#ffd27a", "lueur");
    bloc(cT[0], Ht + 19.4, cT[2], Math.atan2(-uz, ux), 0.14, 0.14, 1.3, "#ffd27a", "lueur");
    enGrille(b);
  }
  if (V) {
    const quad = (L, a, b, c, d, n, col) => {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      if ((uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2] < 0) { const t = b; b = d; d = t; }
      for (const p of [a, b, c, a, c, d]) som(L, p[0], p[1], p[2], n[0], n[1], n[2], col);
    };
    const route = coul("#3a4161"), dessous = coul("#34364a"), dessousParc = coul("#5c5466"), flanc = coul("#7d8296"), muret = coul("#8a8fa3"), neigeC = coul("#eef3ff"), beton = coul("#a9afbd"), module = coul("#c3c8d4");
    const { C, W, cc, N, H, L: LV } = V;
    for (let k = 0; k < N; k++) {
      const [ax, az] = C[k], [bx, bz] = C[k + 1], l = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l, nz = (bx - ax) / l, T = tuile((ax + bx) / 2, (az + bz) / 2).sol;
      const ha = H(cc[k]) + 0.22, hb = H(cc[k + 1]) + 0.22, wa = W[k], wb = W[k + 1];
      const pa = (t, y) => [ax + nx * t, y, az + nz * t], pb = (t, y) => [bx + nx * t, y, bz + nz * t];
      quad(T, pa(-wa, ha), pb(-wb, hb), pb(wb, hb), pa(wa, ha), [0, 1, 0], route);
      const ba = ha - 1.32 < 2.1 ? 0 : ha - 1.32, bb = hb - 1.32 < 2.1 ? 0 : hb - 1.32;
      if (ba > 0 && bb > 0) quad(tuile((ax + bx) / 2, (az + bz) / 2).lueur, pa(-wa, ba), pb(-wb, bb), pb(wb, bb), pa(wa, ba), [0, -1, 0], cc[k] > V.P0 - 6 && cc[k] < V.P1 + 6 ? dessousParc : dessous);
      for (const s of [-1, 1]) {
        quad(T, pa(s * wa, ba), pb(s * wb, bb), pb(s * wb, hb + 1), pa(s * wa, ha + 1), [nx * s, 0, nz * s], flanc);
        quad(T, pa(s * (wa - 0.35), ha), pb(s * (wb - 0.35), hb), pb(s * (wb - 0.35), hb + 1), pa(s * (wa - 0.35), ha + 1), [-nx * s, 0, -nz * s], muret);
        quad(T, pa(s * (wa - 0.35), ha + 1), pb(s * (wb - 0.35), hb + 1), pb(s * wb, hb + 1), pa(s * wa, ha + 1), [0, 1, 0], neigeC);
      }
      if (k === N - 1) quad(T, pb(-wb, bb), pb(wb, bb), pb(wb, hb + 1), pb(-wb, hb + 1), [(bx - ax) / l, 0, (bz - az) / l], flanc);
    }
    const marque = (s0, s1, t, e, hex) => {
      const c = coul(hex), [ax, az] = V.point(s0, t), [bx, bz] = V.point(s1, t), l = Math.hypot(bx - ax, bz - az) || 1, ox = (-(bz - az) / l) * e / 2, oz = ((bx - ax) / l) * e / 2;
      const ya = H(s0) + 0.235, yb = H(s1) + 0.235, Lm = tuile(ax, az).marques;
      quad(Lm, [ax - ox, ya, az - oz], [bx - ox, yb, bz - oz], [bx + ox, yb, bz + oz], [ax + ox, ya, az + oz], [0, 1, 0], c);
    };
    for (let s = 2; s + 4 < LV; s += 4) for (const t of [-0.17, 0.17]) marque(s, s + 4, t, 0.12, "#d9b45c");
    for (let s = 4; s + 3 < LV; s += 12) for (const f of [-0.5, 0.5]) { const w = V.largeur(s + 1.5); marque(s, s + 3, f * w, 0.13, "#dfe5f4"); }
    for (let s = 20, k = 0; s < LV - 3; s += 34, k++) {
      const t = (k % 2 ? 1 : -1) * (V.largeur(s) - 0.2), [x, z] = V.point(s, t), y = H(s) + 1.22;
      bloc(x, y, z, 0, 0.09, 5.6, 0.09, "#262a3a", "sol", G.cyl);
      const [x2, z2] = V.point(s, t * 0.86);
      ampoule(x2, y + 5.45, z2, LAMPE, 1.5, -1);
    }
    const peint = ["#e4572e", "#29b6f6", "#ffd23f", "#9c6ade", "#3bb273", "#ff6fae"], rpv = alea(21);
    for (let s = 75; s < LV - 5; s += 26) {
      if (Math.abs(s - 257) < 14 || Math.abs(s - 333) < 8 || Math.abs(s - V.FB) < 10) continue;
      for (const f of [-1, 1]) {
        const t = f * (V.largeur(s) - 3), [x, z, ux, uz] = V.point(s, t), dansParc = s > V.P0 && s < V.P1;
        bloc(x, 0, z, Math.atan2(-uz, ux), 1.4, H(s) - 1.1, 1.4, dansParc ? peint[Math.floor(rpv() * peint.length)] : "#767b8f");
        if (dansParc) bloc(x, 0.6 + rpv() * 1.2, z, Math.atan2(-uz, ux), 1.46, 0.5 + rpv() * 0.6, 1.46, peint[Math.floor(rpv() * peint.length)]);
        V.piles.push({ s, t });
      }
    }
    const { P0, P1, QP, WP, FB, hs } = V, y0 = 0.33;
    for (let s = P0 - 2; s < P1 + 2; s += 2) {
      const w0 = V.largeur(s) - 1, w1 = V.largeur(s + 2) - 1, a = V.point(s, -w0), b = V.point(s + 2, -w1), c = V.point(s + 2, w1), d = V.point(s, w0);
      quad(tuile(a[0], a[1]).sol, [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y0, c[1]], [d[0], y0, d[1]], [0, 1, 0], beton);
    }
    const bande = (s0, s1, t0, t1, pas) => {
      for (let s = s0; s < s1 - 1e-6; s += pas) {
        const e = Math.min(s1, s + pas), h0 = hs(s, (t0 + t1) / 2), h1 = hs(e, (t0 + t1) / 2);
        if (h0 < 0.01 && h1 < 0.01) continue;
        const A0 = V.point(s, t0), A1 = V.point(e, t0), B1 = V.point(e, t1), B0 = V.point(s, t1), T = tuile(A0[0], A0[1]).sol;
        const ln = Math.hypot(pas, h1 - h0) || 1, nu = -(h1 - h0) / ln, ny = pas / ln, n = [A0[2] * nu, ny, A0[3] * nu];
        quad(T, [A0[0], y0 + h0, A0[1]], [A1[0], y0 + h1, A1[1]], [B1[0], y0 + h1, B1[1]], [B0[0], y0 + h0, B0[1]], n, module);
        for (const [P, Q, s2] of [[A0, A1, -1], [B0, B1, 1]]) quad(T, [P[0], y0, P[1]], [Q[0], y0, Q[1]], [Q[0], y0 + h1, Q[1]], [P[0], y0 + h0, P[1]], [-P[3] * s2, 0, P[2] * s2], flanc);
      }
    };
    bande(P0, P0 + 1 + QP, -WP, WP, 0.25); bande(P1 - 1 - QP, P1, -WP, WP, 0.25); bande(FB - 7, FB + 7, -3, 3, 0.5);
    const hq = V.QR - Math.sqrt(V.QR ** 2 - QP ** 2);
    for (const s of [P0 + 1, P1 - 1]) {
      const [x, z, ux, uz] = V.point(s, -WP);
      bloc(x, y0 + hq, z, Math.atan2(-uz, ux), 0.045, 2 * WP, 0.045, "#cfd4dd", "sol", G.cyl, Math.PI / 2);
      const [x2, z2] = V.point(s + (s < FB ? -0.5 : 0.5), 0);
      bloc(x2, y0, z2, Math.atan2(-uz, ux), 1, hq, 2 * WP, "#9aa0ad", "sol", G.boite);
    }
    {
      const tr = WP * 0.55, [x, z, ux, uz] = V.point(FB - 21, tr), yaw = Math.atan2(-uz, ux);
      bloc(x, y0 + 0.42, z, yaw, 0.035, 8, 0.035, "#ffd23f", "sol", G.cyl, 0, -Math.PI / 2);
      for (const s of [FB - 20.5, FB - 13.5]) { const [px, pz] = V.point(s, tr); bloc(px, y0, pz, 0, 0.04, 0.42, 0.04, "#2a2d3a", "sol", G.cyl); }
      const [lx, lz, lux, luz] = V.point(FB + 12, -tr);
      bloc(lx, y0, lz, Math.atan2(-luz, lux), 6, 0.45, 0.6, "#c9ced9");
    }
    for (let s = P0 + 4; s < P1 - 3; s += 10) for (const f of [-0.5, 0.5]) {
      const [x, z] = V.point(s, f * V.largeur(s));
      ampoule(x, H(s) - 1.25, z, "#ffd9a0", 2.2, -1); flaque(x, z, 8, "#ffcf8a");
    }
  }

  const statique = new THREE.Group();
  const [tFen, tLum, tRel] = textures(renderer);
  const mSol = enrichir(new THREE.MeshLambertMaterial({ vertexColors: true }), false);
  const mMurs = new THREE.MeshLambertMaterial({ vertexColors: true, map: tFen, emissiveMap: tLum, emissive: 0xffffff, emissiveIntensity: 1.7, normalMap: tRel });
  if (HQ) interieurs(mMurs);
  const mLueur = new THREE.MeshBasicMaterial({ vertexColors: true });
  const tPave = paves(renderer), tPierre = pierres(renderer);
  const mPave = new THREE.MeshLambertMaterial({ map: tPave.map, normalMap: tPave.normal, vertexColors: true });
  const mPierre = new THREE.MeshLambertMaterial({ map: tPierre.map, normalMap: tPierre.normal, vertexColors: true });
  const mPanneaux = new THREE.MeshBasicMaterial({ map: atlas ? atlas.tex : null, color: "#c9ccd6", side: THREE.DoubleSide });
  const mMarques = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  const mFlaque = matFlaque(), mFeux = matFeux(LOIN), horloges = [mFeux];
  const groupes = [];
  for (const t of tuiles.values()) {
    const g = new THREE.Group();
    g.userData = { cx: t.cx, cz: t.cz, t };
    if (t.sol.p.length) { const m = new THREE.Mesh(geo(t.sol), mSol); m.castShadow = m.receiveShadow = HQ; g.add(m); }
    if (t.murs.p.length) { const m = new THREE.Mesh(geo(t.murs), mMurs); m.castShadow = m.receiveShadow = HQ; g.add(m); }
    if (t.lueur.p.length) g.add(new THREE.Mesh(geo(t.lueur), mLueur));
    if (t.marques.p.length) g.add(new THREE.Mesh(geo(t.marques), mMarques));
    if (t.panneaux.p.length) g.add(new THREE.Mesh(geo(t.panneaux), mPanneaux));
    if (t.pave.p.length) { const m = new THREE.Mesh(geo(t.pave), mPave); m.receiveShadow = HQ; g.add(m); }
    if (t.pierre.p.length) { const m = new THREE.Mesh(geo(t.pierre), mPierre); m.castShadow = m.receiveShadow = HQ; g.add(m); }
    if (t.flaques.p.length) { const m = new THREE.Mesh(geo(t.flaques, "teinte"), mFlaque); m.renderOrder = 1; g.add(m); }
    if (t.feux.p.length) { const p = nuageFeux(t.feux, mFeux); p.renderOrder = 2; g.add(p); }
    statique.add(g); groupes.push(g);
  }
  scene.add(statique);

  const sol = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000).rotateX(-Math.PI / 2), enrichir(new THREE.MeshLambertMaterial({ color: "#8796c2" }), true));
  sol.receiveShadow = HQ; scene.add(sol);

  const haut = (x, z) => { const e = Math.min(1, Math.max(0, (-1450 - x) / 320)); return 1.5 * e * e * (3 - 2 * e) * (170 * Math.exp(-(((x + 2350) / 640) ** 2) - (((z - 250) / 1000) ** 2)) + 120 * Math.exp(-(((x + 2800) / 520) ** 2) - (((z + 750) / 560) ** 2))); };
  {
    const L = lot(), N = 96, x0 = -3800, x1 = -1440, z0 = -1500, z1 = 2000;
    const foret = [new THREE.Color("#143528"), new THREE.Color("#1f5038"), new THREE.Color("#2a6648")], blancN = new THREE.Color("#eef3ff"), bas = new THREE.Color("#2b3550");
    const neigeF = (y, n) => { const t = Math.min(1, Math.max(0, (y - 130 + (n - 0.5) * 40) / 55)); return t * t * (3 - 2 * t); };
    {
      const M2 = 160, pos = [], col = [], idx = [], t = new THREE.Color(), f1 = new THREE.Color();
      for (let j = 0; j <= M2; j++) for (let i = 0; i <= M2; i++) {
        const x = x0 + ((x1 - x0) * i) / M2, z = z0 + ((z1 - z0) * j) / M2, y = haut(x, z) + (Math.sin(x * 0.02) * Math.cos(z * 0.017) + Math.sin(x * 0.053 + z * 0.041)) * 2.2;
        pos.push(x, y, z);
        const v = 0.5 + 0.5 * Math.sin(x * 0.011 + Math.cos(z * 0.013) * 2.0);
        f1.copy(foret[0]).lerp(foret[2], v);
        t.copy(f1).lerp(bas, Math.max(0, 1 - y / 14)).lerp(blancN, neigeF(y, 0.5 + 0.5 * Math.sin(x * 0.03 + z * 0.021)));
        col.push(t.r, t.g, t.b);
      }
      for (let j = 0; j < M2; j++) for (let i = 0; i < M2; i++) { const a = j * (M2 + 1) + i, b = a + 1, c = a + M2 + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
      const gT = new THREE.BufferGeometry();
      gT.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); gT.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); gT.setIndex(idx); gT.computeVertexNormals();
      scene.add(new THREE.Mesh(gT, new THREE.MeshLambertMaterial({ vertexColors: true, fog: false })));
    }
    for (let k = 0; k < 4200; k++) {
      const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), y = haut(x, z);
      if (y < 9) continue;
      const sn = neigeF(y, r());
      if (sn > 0.8 && r() < 0.75) continue;
      const h = 11 + r() * 9, rad = 3 + r() * 2.2;
      ajouter(L, G.cone, poser(x, y - 1.5, z, r() * 6, rad, h, rad), foret[k % 3]);
      if (y > 70) ajouter(L, G.cone, poser(x, y - 1.5 + h * 0.5, z, 0, rad * 0.55, h * 0.5, rad * 0.55), blancN);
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

  if (D.places.stade) {
    const [sx, sz] = D.places.stade, mT = new THREE.MeshLambertMaterial({ color: "#e3e7f0", emissive: "#353b55", fog: false }), mS = new THREE.MeshLambertMaterial({ color: "#cfd5e2", emissive: "#252a40", fog: false });
    const tour = new THREE.Group(), N = 8, Ht = 190, Dz = 95, K = 4;
    const P = (t) => [0, Ht * t, Dz * t ** 1.6];
    for (let k = 0; k < N; k++) {
      const a = P(k / N), b = P((k + 1) / N), l = Math.hypot(b[1] - a[1], b[2] - a[2]), w = 24 - (k / N) * 13;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, l * 1.04, w * 0.8).translate(0, l / 2, 0), mT);
      m.position.set(a[0], a[1], a[2]); m.rotation.x = Math.atan2(b[2] - a[2], b[1] - a[1]); tour.add(m);
    }
    const top = P(1), obs = new THREE.Mesh(new THREE.BoxGeometry(13, 7, 11), new THREE.MeshBasicMaterial({ color: "#ffd98a", fog: false }));
    obs.position.set(top[0], top[1] - 6, top[2] - 2); tour.add(obs);
    const anneau = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.12, 1, 48, 1, true), mS);
    anneau.scale.set(170, 48, 140); anneau.position.set(0, 24, 150); tour.add(anneau);
    const toitS = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, TAU, 0, Math.PI / 2), mS);
    toitS.scale.set(170, 16, 140); toitS.position.set(0, 48, 150); tour.add(toitS);
    tour.position.set(sx, 0, sz); tour.scale.setScalar(K);
    tour.traverse((o) => { o.frustumCulled = false; });
    scene.add(tour);
    const F = { p: [], c: [], s: [], f: [] };
    for (const [y, dz] of [[top[1] + 1, top[2]], [top[1] - 40, P(0.78)[2]]]) { F.p.push(sx, y * K, sz + dz * K); F.c.push(...srgb("#ff3030")); F.s.push(40); F.f.push(r() * 9); }
    for (let k = 0; k < 40; k++) { const a = (k / 40) * TAU; F.p.push(sx + Math.cos(a) * 172 * K, 46 * K, sz + (150 + Math.sin(a) * 142) * K); F.c.push(...srgb("#fff1c9")); F.s.push(24); F.f.push(-1); }
    const mm = matFeux(1e5, 0.6); scene.add(nuageFeux(F, mm)); horloges.push(mm);
  }

  const mDetail = new THREE.MeshLambertMaterial({ vertexColors: true });
  const BOIS = ["#5b4a42", "#3f4a5a", "#6a3b36", "#2f4d45", "#54504a", "#4b3f55"], CORN = ["#2f2a33", "#4a3b33", "#3a3f4a", "#5a2f2c"], FER = "#1e1c22", NEIGE = "#eef3ff";
  const neigeBanc = coul("#e3eafa"), neigeOmbre = coul("#c9d3ec");
  const bancs = (t) => {
    const L = lot();
    for (const [ax, az, bx, bz, h, d0, n, a, b, gr] of t.bordures) {
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 0.5) continue;
      const ux = (bx - ax) / len, uz = (bz - az) / len, nx = -uz, nz = ux, s0 = Math.max(0, a - d0), s1 = Math.min(len, n - b - d0);
      if (s1 - s0 < 1) continue;
      for (const sg of [-1, 1]) {
        const rb = alea(gr * 13 + (sg > 0 ? 7 : 3)), prof = [[0.12, 0.02], [0.4, 0.42], [0.75, 0.55], [1.05, 0.38], [1.3, 0.02]];
        let prev = null;
        for (let s = s0; s <= s1 + 1e-6; s += 1.2) {
          const ss = Math.min(s, s1), amp = 0.7 + rb() * 0.6, tap = Math.min(1, (ss - s0) / 1.5, (s1 - ss) / 1.5);
          const sec = prof.map(([o, y]) => [ax + ux * ss + nx * sg * (h + o), y * amp * tap + 0.02, az + uz * ss + nz * sg * (h + o)]);
          if (prev) for (let k = 0; k + 1 < sec.length; k++) {
            const p0 = prev[k], p1 = sec[k], p2 = sec[k + 1], p3 = prev[k + 1], dy = prof[k + 1][1] - prof[k][1], dl = prof[k + 1][0] - prof[k][0], ln = Math.hypot(dy, dl);
            quadL(L, p0, p1, p2, p3, [nx * sg * (-dy / ln), dl / ln, nz * sg * (-dy / ln)], k === 0 ? neigeOmbre : neigeBanc);
          }
          prev = sec;
          if (ss >= s1) break;
        }
      }
    }
    return L.p.length ? new THREE.Mesh(geo(L), mSol) : null;
  };
  const mCone = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, ...ADDITIF, side: THREE.DoubleSide, fog: false,
    vertexShader: "varying vec3 vN; varying vec3 vW; void main() { vN = normal; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec3 vN; varying vec3 vW; void main() { float fr = abs(dot(normalize(vN), normalize(cameraPosition - vW))); float a = pow(clamp(vW.y / 6.9, 0.0, 1.0), 1.3) * fr * fr * 0.07; gl_FragColor = vec4(vec3(1.0, 0.62, 0.3) * a, 1.0); }",
  });
  const cones = (t) => {
    if (!t.cones.length) return null;
    const L = lot();
    for (const [x, y, z] of t.cones) ajouter(L, G.coneLum, poser(x, y, z, 0, 3.1, y, 3.1), coul("#ffffff"));
    const m = new THREE.Mesh(geo(L), mCone); m.renderOrder = 4; return m;
  };
  const NOMS_COMMERCES = ["Café", "Boulangerie", "Fleuriste", "Librairie", "Épicerie", "Fromagerie", "Pâtisserie", "Friperie", "Disquaire", "Bistro", "Quincaillerie", "Chocolaterie", "Brasserie", "Fruiterie", "Bijouterie", "Papeterie"];
  const atlasE = enseignes(NOMS_COMMERCES, renderer), mEnseigne = new THREE.MeshBasicMaterial({ map: atlasE.tex }), mVitrine = new THREE.MeshBasicMaterial({ vertexColors: true });
  const mLueurSol = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, ...ADDITIF });
  const AUVENTS = ["#b3262e", "#2f5d50", "#2b3a55", "#8a5a2b", "#5b3a6b"];
  const ligneL = (L, p, q, e, hex) => { const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], lh = Math.hypot(dx, dz), l = Math.hypot(lh, dy); ajouter(L, G.boite, poser((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - e / 2, (p[2] + q[2]) / 2, Math.atan2(-dz, dx), l, e, e, 0, Math.atan2(dy, lh)), coul(hex)); };
  const mobilier = (t) => {
    const L = lot(), LV = lot(), LS = lot(true), LH = lot(), F = { p: [], c: [], s: [], f: [] };
    const B = (x, y, z, yaw, sx, sy, sz, hex, g = G.boite, rx = 0, rz = 0) => ajouter(L, g, poser(x, y, z, yaw, sx, sy, sz, rx, rz), coul(hex));
    const lueur = (p0, p1, p2, p3, c0, c1) => { for (const [p, c] of [[p0, c0], [p1, c0], [p2, c1], [p0, c0], [p2, c1], [p3, c1]]) som(LH, p[0], 0.23, p[1], 0, 1, 0, c); };
    const noir = new THREE.Color(0, 0, 0);
    for (const [ax, az, cx, cz, h, graine] of t.facades) {
      const dx = cx - ax, dz = cz - az, n = Math.hypot(dx, dz), ux = dx / n, uz = dz / n, nx = -uz, nz = ux, mx = (ax + cx) / 2, mz = (az + cz) / 2;
      if (distRue(mx + nx * 1.5, mz + nz * 1.5) > 6.5) continue;
      const com = surCommerce(mx + nx * 1.5, mz + nz * 1.5), yaw = Math.atan2(-uz, ux), P = (al, d) => [mx + ux * al + nx * d, mz + uz * al + nz * d], rr = alea(graine + 99);
      const chaud = new THREE.Color("#ffb46a").multiplyScalar(com ? 0.16 : 0.06);
      lueur(P(-n / 2, 0.05), P(n / 2, 0.05), P(n / 2, 2.8), P(-n / 2, 2.8), chaud, noir);
      if (!com || n < 4.5) continue;
      const lv = n - 1.2;
      let [x, z] = P(0, 0.06);
      ajouter(LV, G.boite, poser(x, 0.45, z, yaw, lv, 2.25, 0.02, 0, 0), coul(["#ffd9a6", "#ffe8c4", "#ffcf8f"][Math.floor(rr() * 3)]));
      for (let al = -lv / 2; al <= lv / 2 + 0.01; al += Math.max(1.5, lv / Math.round(lv / 1.8))) { [x, z] = P(al, 0.1); B(x, 0.4, z, yaw, 0.08, 2.4, 0.06, "#2a2730"); }
      for (const y of [1.2, 1.9]) { [x, z] = P(0, 0.12); B(x, y, z, yaw, lv - 0.2, 0.05, 0.12, "#3a2f2a"); }
      [x, z] = P(0, 0.1); B(x, 0.4, z, yaw, lv + 0.1, 0.08, 0.1, "#2a2730"); B(x, 2.65, z, yaw, lv + 0.1, 0.1, 0.1, "#2a2730");
      const coulA = AUVENTS[Math.floor(rr() * AUVENTS.length)];
      for (let al = -lv / 2, k = 0; al < lv / 2 - 0.01; al += 0.5, k++) { [x, z] = P(al + 0.25, 0.62); B(x, 2.9, z, yaw, 0.5, 0.05, 1.25, k % 2 ? "#f1ede6" : coulA, G.boite, 0.38); }
      for (let al = -lv / 2 + 0.2; al < lv / 2; al += 0.33) { [x, z] = P(al, 1.18); F.p.push(x, 2.55 + Math.sin(al * 3) * 0.04, z); const c = srgb(MULTI[Math.floor((al + 50) / 0.33) % 6]); F.c.push(c[0], c[1], c[2]); F.s.push(0.28); F.f.push(rr() * 9); }
      const lw = Math.min(lv - 0.4, 3.4), [u0, v0, u1, v1] = atlasE.uv(Math.floor(rr() * NOMS_COMMERCES.length)), A0 = P(-lw / 2, 0.09), A1 = P(lw / 2, 0.09), blancE = coul("#ffffff");
      quadL(LS, [A0[0], 3.3, A0[1]], [A1[0], 3.3, A1[1]], [A1[0], 4.15, A1[1]], [A0[0], 4.15, A0[1]], [nx, 0, nz], blancE, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
      lueur(P(-n / 2, 0.05), P(n / 2, 0.05), P(n / 2, 4.5), P(-n / 2, 4.5), new THREE.Color("#ffc887").multiplyScalar(0.14), noir);
    }
    for (const [ax, az, bx, bz, h, d0, n, a, b, gr, c] of t.bordures) {
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 2) continue;
      const ux = (bx - ax) / len, uz = (bz - az) / len, nx = -uz, nz = ux, s0 = Math.max(0, a - d0), s1 = Math.min(len, n - b - d0), rb = alea(gr * 7 + 3), yaw = Math.atan2(-uz, ux);
      if (s1 - s0 < 2) continue;
      for (const sg of [-1, 1]) {
        const P = (s, o) => [ax + ux * s + nx * sg * (h + o), az + uz * s + nz * sg * (h + o)];
        if (s0 <= 0.5 && rb() < 0.35) {
          const [x, z] = P(s0 + 1.2, 1.75);
          B(x, 0, z, 0, 0.17, 0.55, 0.17, "#c8282d", G.cyl); B(x, 0.55, z, 0, 0.18, 0.13, 0.18, "#c8282d", G.boule); B(x, 0.32, z, yaw, 0.38, 0.09, 0.09, "#a8202a"); B(x, 0.32, z, yaw + Math.PI / 2, 0.38, 0.09, 0.09, "#a8202a"); B(x, 0.66, z, 0, 0.12, 0.05, 0.12, "#eef3ff", G.boule);
        }
        if (c >= 5) for (let s = s0 + 8 + rb() * 20; s < s1 - 3; s += 38 + rb() * 25) {
          const [x, z] = P(s, 1.8);
          if (rb() < 0.55) { B(x, 0, z, 0, 0.28, 0.95, 0.28, "#2f4038", G.cyl); B(x, 0.95, z, 0, 0.3, 0.06, 0.3, "#eef3ff", G.cyl); }
          else for (let k = 0; k < 3; k++) { const [px, pz] = P(s + k * 0.8, 1.8); for (const e of [-0.3, 0.3]) { const qx = px + nx * sg * e, qz = pz + nz * sg * e; B(qx, 0, qz, 0, 0.03, 0.8, 0.03, "#9aa0ab", G.cyl); } B(px, 0.78, pz, yaw + Math.PI / 2, 0.66, 0.06, 0.06, "#9aa0ab"); B(px, 0.84, pz, yaw + Math.PI / 2, 0.6, 0.03, 0.08, "#eef3ff"); }
        }
        if (c === 0 && sg > 0 && s1 - s0 > 20) {
          const poteaux = [];
          for (let s = s0 + 4; s < s1 - 2; s += 33) { const [x, z] = P(s, 2.5); poteaux.push([x, z]); B(x, 0, z, 0, 0.13, 10, 0.13, "#5a4635", G.cyl); B(x, 9.1, z, yaw + Math.PI / 2, 1.8, 0.12, 0.12, "#4a3a2c"); }
          for (let k = 0; k + 1 < poteaux.length; k++) for (const e of [-0.75, 0, 0.75]) {
            const [x0, z0] = poteaux[k], [x1, z1] = poteaux[k + 1], ox = nx * e, oz = nz * e, pts = [];
            for (let m = 0; m <= 5; m++) { const f = m / 5; pts.push([x0 + (x1 - x0) * f + ox, 9.28 - Math.sin(f * Math.PI) * 0.7, z0 + (z1 - z0) * f + oz]); }
            for (let m = 0; m < 5; m++) ligneL(L, pts[m], pts[m + 1], 0.025, "#15161b");
          }
        }
      }
    }
    for (const sgn of t.signaux) {
      const { x, z, ux, uz, w } = sgn, lx = uz, lz = -ux, bras = w / 4 + 1.6, hx = x + lx * bras, hz = z + lz * bras, yawU = Math.atan2(-uz, ux);
      B(x, 0, z, 0, 0.12, 5.7, 0.12, "#2a2c33", G.cyl);
      ligneL(L, [x, 5.55, z], [hx, 5.55, hz], 0.12, "#2a2c33");
      B(hx - ux * 0.05, 4.7, hz - uz * 0.05, yawU, 0.36, 1.05, 0.42, "#1c1d22");
      sgn.lentilles = [5.5, 5.18, 4.86].map((y) => [hx - ux * 0.28, y, hz - uz * 0.28]);
    }
    for (const a of t.arbres) {
      const hA = a.h * 0.85, ra = alea(a.i * 3 + 1);
      for (let k = 0; k < 14; k++) {
        const ang = ra() * TAU, inc = 0.8 + ra() * 0.6, y0 = hA * (0.5 + ra() * 0.32), r0 = 0.4 + ra() * 1.4, lg = hA * (0.14 + ra() * 0.14);
        ajouter(L, G.tronc, poser(a.x + Math.sin(ang) * r0, y0, a.y + Math.cos(ang) * r0, ang, 0.03, lg, 0.03, inc, 0), coul("#2b2733"));
        if (k % 3 === 0) ajouter(L, G.boite, poser(a.x + Math.sin(ang) * (r0 + 0.2), y0 + 0.05, a.y + Math.cos(ang) * (r0 + 0.2), ang, 0.08, 0.04, 0.5, 0, 0), coul("#eef3ff"));
      }
    }
    const grp = new THREE.Group();
    if (L.p.length) grp.add(new THREE.Mesh(geo(L), mDetail));
    if (LV.p.length) grp.add(new THREE.Mesh(geo(LV), mVitrine));
    if (LS.p.length) grp.add(new THREE.Mesh(geo(LS), mEnseigne));
    if (LH.p.length) { const m = new THREE.Mesh(geo(LH), mLueurSol); m.renderOrder = 2; grp.add(m); }
    if (F.p.length) { const p = nuageFeux(F, mFeux); p.renderOrder = 3; grp.add(p); }
    return grp.children.length ? grp : null;
  };
  const detailler = (t) => {
    const grp = new THREE.Group(), nb = HQ || t.bordures.length < 40 ? bancs(t) : null;
    const mo = mobilier(t);
    if (mo) grp.add(mo);
    if (nb) grp.add(nb);
    const nc = cones(t);
    if (nc) grp.add(nc);
    const mf = facadesDe(t);
    if (mf) grp.add(mf);
    if (HQ) grp.traverse((o) => { if (o.isMesh && o.material !== mCone && o.material !== mLueurSol) { o.castShadow = true; o.receiveShadow = true; } });
    return grp.children.length ? grp : null;
  };
  const mFumee = new THREE.ShaderMaterial({
    uniforms: { temps: { value: 0 }, echelle: { value: 600 } }, transparent: true, depthWrite: false, fog: false,
    vertexShader: `attribute float phase; uniform float temps, echelle; varying float vA;
      void main() { float t = fract(temps * 0.12 + phase), h = t * 9.0; vec3 p = position + vec3(h * 0.9 + sin(temps * 0.7 + phase * 9.0 + h) * 0.4, h, h * 0.35 + cos(temps * 0.5 + phase * 7.0) * 0.3);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); vA = smoothstep(0.0, 0.12, t) * (1.0 - t); gl_PointSize = clamp((0.6 + t * 2.6) * echelle / max(0.1, -mv.z), 1.0, 220.0); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard; gl_FragColor = vec4(pow(vec3(0.55, 0.58, 0.68), vec3(2.2)), (1.0 - r) * vA * 0.22); }`,
  });
  horloges.push(mFumee);
  let fumees = [];
  const nuageFumee = (liste) => {
    if (!liste.length) return null;
    const p = [], f = [];
    for (const [x, y, z] of liste) for (let k = 0; k < 30; k++) { p.push(x, y, z); f.push(k / 30 + hash(x + z) * 0.3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("phase", new THREE.Float32BufferAttribute(f, 1));
    const o = new THREE.Points(g, mFumee); o.frustumCulled = false; o.renderOrder = 6; return o;
  };
  const facadesDe = (t) => {
    if (!t.facades.length) return null;
    fumees = [];
    const L = lot(), B = (x, y, z, yaw, sx, sy, sz, hex, rz = 0) => ajouter(L, G.boite, poser(x, y, z, yaw, sx, sy, sz, 0, rz), coul(hex));
    for (const [ax, az, cx, cz, h, graine] of t.facades) {
      const dx = cx - ax, dz = cz - az, n = Math.hypot(dx, dz), ux = dx / n, uz = dz / n, nx = -uz, nz = ux, mx = (ax + cx) / 2, mz = (az + cz) / 2;
      if (distRue(mx + nx * 1.5, mz + nz * 1.5) > 6.5) continue;
      const rr = alea(graine), yaw = Math.atan2(-uz, ux), P = (al, d) => [mx + ux * al + nx * d, mz + uz * al + nz * d];
      const cc = CORN[Math.floor(rr() * CORN.length)];
      if (rr() < 0.35) { const al = (rr() - 0.5) * (n - 2), [qx, qz] = P(al, -2.5 - rr() * 3); B(qx, h - 0.3, qz, yaw, 0.65, 1.5, 0.65, "#5a3a32"); B(qx, h + 1.2, qz, yaw, 0.78, 0.12, 0.78, "#3a2a26"); B(qx, h + 1.32, qz, yaw, 0.6, 0.06, 0.6, NEIGE); if (rr() < 0.7) fumees.push([qx, h + 1.4, qz]); }
      let [x, z] = P(0, 0.2);
      B(x, h - 0.62, z, yaw, n + 0.3, 0.62, 0.45, cc); [x, z] = P(0, 0.22); B(x, h, z, yaw, n + 0.3, 0.07, 0.47, NEIGE);
      for (let al = -n / 2 + 0.5; al < n / 2 - 0.3; al += 1.3) { [x, z] = P(al, 0.15); B(x, h - 0.98, z, yaw, 0.14, 0.36, 0.3, cc); }
      const etages = Math.floor(h / 3.2);
      if (h > 14 || etages < 2 || n < 5 || rr() > 0.6 || surCommerce(mx + nx * 1.5, mz + nz * 1.5)) continue;
      const bois = BOIS[Math.floor(rr() * BOIS.length)], lb = n - 0.6;
      for (let f = 1; f < Math.min(3, etages); f++) {
        const y = f * 3.2;
        [x, z] = P(0, 0.55); B(x, y - 0.14, z, yaw, lb, 0.14, 1.1, bois); B(x, y, z, yaw, lb - 0.1, 0.04, 1.0, NEIGE);
        [x, z] = P(0, 1.08); for (const yy of [0.5, 0.95]) B(x, y + yy, z, yaw, lb, 0.05, 0.05, FER);
        for (const s of [-1, 1]) { [x, z] = P(s * lb / 2, 0.55); B(x, y + 0.95, z, yaw, 0.05, 0.05, 1.1, FER); }
        for (let al = -lb / 2; al <= lb / 2 + 0.01; al += 0.9) { [x, z] = P(al, 1.08); B(x, y, z, yaw, 0.04, 0.95, 0.04, FER); }
        for (let al = -lb / 2 + 0.1; al <= lb / 2; al += Math.max(2.5, lb / 3)) { [x, z] = P(al, 1.0); B(x, y - 3.2, z, yaw, 0.11, 3.06, 0.11, FER); }
      }
      if (n >= 6.5 && rr() < 0.75) {
        const sens = rr() < 0.5 ? 1 : -1, haut = lb / 2 - 0.4, run = 3.9, th = Math.atan2(3.2, run), lg = Math.hypot(3.2, run);
        for (let k = 0; k < 12; k++) { const al = sens * (haut - (k + 0.5) * run / 12), y = 3.2 - (k + 1) * 3.2 / 12; [x, z] = P(al, 1.55); B(x, y, z, yaw, 0.34, 0.05, 0.9, k % 2 ? FER : "#2a2730"); }
        for (const d of [1.1, 2.0]) { const al = sens * (haut - run / 2); [x, z] = P(al, d); B(x, 1.6 - 0.06, z, yaw, lg, 0.08, 0.05, FER, sens * th); B(x, 2.5, z, yaw, lg, 0.05, 0.05, FER, sens * th); }
        [x, z] = P(sens * (haut - run), 1.55); B(x, 0, z, yaw, 0.1, 0.9, 0.9, FER);
      }
    }
    if (!L.p.length) return null;
    const m = new THREE.Mesh(geo(L), mDetail), fu = nuageFumee(fumees);
    if (!fu) return m;
    const g = new THREE.Group(); g.add(m, fu); return g;
  };

  return { groupes, grille, CEL, horloges, viaduc: V, porteMetro, detailler, lampes, signaux };
}

function ciel(scene, lent) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(5000, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vD; void main() { vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `varying vec3 vD; void main() { float h = max(vD.y, 0.0); vec3 c = mix(vec3(0.12, 0.135, 0.27), vec3(0.016, 0.024, 0.07), pow(h, 0.55)); c += vec3(0.045, 0.04, 0.045) * exp(-h * 14.0) + vec3(0.09, 0.05, 0.035) * exp(-h * 9.0); gl_FragColor = vec4(pow(c, vec3(2.2)), 1.0); }`,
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
  const dir = new THREE.Vector3(-0.88, 0.4, 0.25).normalize(), disque = (taille, f) => {
    const c = document.createElement("canvas"); c.width = c.height = taille; f(c.getContext("2d"), taille);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const tLune = disque(256, (x, T) => {
    const g = x.createRadialGradient(T * 0.46, T * 0.44, 0, T / 2, T / 2, T * 0.46);
    g.addColorStop(0, "#fffdf2"); g.addColorStop(0.75, "#f1ecda"); g.addColorStop(1, "#d9d3c0");
    x.fillStyle = g; x.beginPath(); x.arc(T / 2, T / 2, T * 0.46, 0, TAU); x.fill();
    const rl = alea(41);
    for (let k = 0; k < 16; k++) { const a = rl() * TAU, d = Math.sqrt(rl()) * T * 0.33, rr = T * (0.03 + rl() * 0.09); x.fillStyle = `rgba(150,145,130,${0.12 + rl() * 0.18})`; x.beginPath(); x.arc(T / 2 + Math.cos(a) * d, T / 2 + Math.sin(a) * d, rr, 0, TAU); x.fill(); }
  });
  const tHalo = disque(256, (x, T) => { const g = x.createRadialGradient(T / 2, T / 2, 0, T / 2, T / 2, T / 2); g.addColorStop(0, "rgba(220,228,255,0.55)"); g.addColorStop(0.25, "rgba(170,185,255,0.22)"); g.addColorStop(1, "rgba(120,140,255,0)"); x.fillStyle = g; x.fillRect(0, 0, T, T); });
  const lune = new THREE.Group();
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500), new THREE.MeshBasicMaterial({ map: tHalo, transparent: true, depthWrite: false, ...ADDITIF, fog: false }));
  const astre = new THREE.Mesh(new THREE.PlaneGeometry(330, 330), new THREE.MeshBasicMaterial({ map: tLune, transparent: true, depthWrite: false, fog: false }));
  astre.position.z = 1; lune.add(halo, astre); lune.position.copy(dir).multiplyScalar(4300);
  for (const o of [halo, astre]) o.frustumCulled = false;
  scene.add(lune);
  const nuages = new THREE.ShaderMaterial({
    uniforms: { temps: { value: 0 }, echelle: { value: 1 }, lune: { value: dir } },
    transparent: true, depthWrite: false, fog: false, side: THREE.BackSide,
    vertexShader: `varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `varying vec3 vD; uniform float temps; uniform vec3 lune;
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float bruit(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + 1.0), f.x), f.y); }
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * bruit(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
void main() {
  vec3 d = normalize(vD);
  if (d.y < 0.01) discard;
  vec2 uv = d.xz / (d.y + 0.12) * 1.4 + vec2(temps * 0.006, temps * 0.0022);
  float f = fbm(uv), a = smoothstep(0.48, 0.78, f) * smoothstep(0.01, 0.22, d.y) * 0.8;
  float m = max(dot(d, lune), 0.0);
  vec3 c = mix(vec3(0.08, 0.09, 0.15), vec3(0.62, 0.66, 0.8), pow(m, 5.0) * 0.85 + 0.1) * (0.7 + 0.5 * f);
  gl_FragColor = vec4(pow(c, vec3(2.2)), a);
}`,
  });
  const voile = new THREE.Mesh(new THREE.SphereGeometry(4900, 32, 16), nuages);
  voile.renderOrder = 5; voile.frustumCulled = false; scene.add(voile);
  return { mat: etoiles.material, lune, dir, nuages };
}

function neige(scene) {
  const n = 2600, r = alea(5), g = new THREE.BufferGeometry(), p = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) p[i] = r();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const m = new THREE.ShaderMaterial({
    uniforms: { temps: { value: 0 }, cam: { value: new THREE.Vector3() }, echelle: { value: 600 }, lampes: { value: Array.from({ length: 8 }, () => new THREE.Vector3(0, -999, 0)) } },
    vertexShader: `uniform float temps, echelle; uniform vec3 cam; uniform vec3 lampes[8]; varying float vA; varying vec3 vL;
      void main() { vec3 q = position * 50.0; q.y -= temps * (0.8 + position.x * 0.7); q.x += sin(temps * 0.6 + position.z * 30.0) * 1.2 + temps * 1.4 + sin(temps * 0.13) * 9.0 + sin(temps * 0.37 + position.y * 4.0) * 2.5 * (0.5 + 0.5 * sin(temps * 0.21)); q.z += cos(temps * 0.5 + position.y * 20.0) * 0.8;
        vec3 w = mod(q - cam + 25.0, 50.0) - 25.0 + cam; vec4 mv = modelViewMatrix * vec4(w, 1.0); float d = max(0.1, -mv.z);
        vA = 1.0 - smoothstep(12.0, 25.0, length(w - cam)); gl_PointSize = clamp(0.07 * echelle / d, 1.0, 9.0); gl_Position = projectionMatrix * mv;
        vL = vec3(0.0);
        for (int i = 0; i < 8; i++) { vec3 e = w - lampes[i]; float h = -e.y; if (h > 0.0 && h < 7.5) { float rr = length(e.xz), c = 1.0 - smoothstep(h * 0.5, h * 0.62 + 0.4, rr); vL += vec3(1.0, 0.72, 0.42) * c * (1.0 - h / 8.5) * 2.4; } } }`,
    fragmentShader: `varying float vA; varying vec3 vL; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard; gl_FragColor = vec4(pow(vec3(0.95, 0.97, 1.0) * (1.0 - r) * vA * 0.85, vec3(2.2)) + vL * (1.0 - r) * vA, 1.0); }`,
    transparent: true, depthWrite: false, ...ADDITIF,
  });
  const o = new THREE.Points(g, m);
  o.frustumCulled = false;
  scene.add(o);
  m.objet = o;
  if (HQ) {
    const n2 = 1400, g2 = new THREE.BufferGeometry(), p2 = new Float32Array(n2 * 3);
    for (let i = 0; i < n2 * 3; i++) p2[i] = r();
    g2.setAttribute("position", new THREE.BufferAttribute(p2, 3));
    const m2 = new THREE.ShaderMaterial({
      uniforms: m.uniforms, transparent: true, depthWrite: false, ...ADDITIF,
      vertexShader: `uniform float temps, echelle; uniform vec3 cam; varying float vA;
        void main() { float rafale = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(temps * 0.21 + 1.3), 2.0);
          vec3 q = vec3(position.x * 40.0 + temps * (6.0 + position.y * 5.0) * rafale, 0.04 + position.y * position.y * 0.7 + sin(temps * 3.0 + position.z * 40.0) * 0.05, position.z * 40.0 + sin(temps * 0.8 + position.x * 17.0) * 1.5);
          vec3 w = vec3(mod(q.x - cam.x + 20.0, 40.0) - 20.0 + cam.x, q.y, mod(q.z - cam.z + 20.0, 40.0) - 20.0 + cam.z);
          vec4 mv = modelViewMatrix * vec4(w, 1.0); float d = max(0.1, -mv.z);
          vA = (1.0 - smoothstep(8.0, 19.0, length(w.xz - cam.xz))) * rafale * step(cam.y, 20.0); gl_PointSize = clamp(0.05 * echelle / d, 1.0, 6.0); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying float vA; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard; gl_FragColor = vec4(vec3(0.42, 0.45, 0.52) * (1.0 - r) * vA * 0.5, 1.0); }`,
    });
    const o2 = new THREE.Points(g2, m2); o2.frustumCulled = false; scene.add(o2); m.poudre = o2;
  }
  return m;
}

function acteurs(scene) {
  const mL = new THREE.MeshLambertMaterial({ vertexColors: true }), mB = new THREE.MeshBasicMaterial({ vertexColors: true });
  const modele = (f) => { const L = lot(); f((g, x, y, z, sx, sy, sz, h, rx = 0, rz = 0, yaw = 0) => ajouter(L, g, poser(x, y, z, yaw, sx, sy, sz, rx, rz), coul(h))); return geo(L); };
  const inst = (g, m, n, teinte) => {
    const o = new THREE.InstancedMesh(g, m, n);
    o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (teinte) { o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); o.instanceColor.setUsage(THREE.DynamicDrawUsage); }
    o.frustumCulled = false; o.count = 0; o.castShadow = HQ; scene.add(o);
    return o;
  };
  const [carrosserie, vitrage] = HQ ? profilAuto() : [null, null];
  const corps = inst(modele((a) => {
    if (HQ) a(G.capsule, 0, 0.7, 0, 0.36, 0.8, 0.48, "#ffffff");
    else {
      a(G.boite, 0, 0, -0.09, 0.22, 0.82, 0.16, "#1d1f2e"); a(G.boite, 0, 0, 0.09, 0.22, 0.82, 0.16, "#1d1f2e");
      a(G.boite, 0, 0.78, 0, 0.32, 0.66, 0.46, "#ffffff"); a(G.boite, 0, 0.84, -0.29, 0.13, 0.56, 0.12, "#e8e8e8"); a(G.boite, 0, 0.84, 0.29, 0.13, 0.56, 0.12, "#e8e8e8");
    }
  }), mL, 3000, true);
  const tour = (pts) => gabarit(new THREE.LatheGeometry(pts.map(([y, r]) => new THREE.Vector2(r, y)), 16).scale(0.82, 1, 1.18));
  const doudoune = HQ ? tour([[0.64, 0], [0.64, 0.22], [0.7, 0.255], [0.78, 0.24], [0.86, 0.258], [0.94, 0.238], [1.02, 0.255], [1.1, 0.24], [1.18, 0.258], [1.27, 0.252], [1.35, 0.225], [1.41, 0.14], [1.46, 0.085], [1.47, 0]]) : null;
  const manteau = HQ ? tour([[0.4, 0], [0.4, 0.275], [0.55, 0.258], [0.72, 0.238], [0.88, 0.215], [0.95, 0.205], [1.0, 0.222], [1.14, 0.245], [1.27, 0.25], [1.35, 0.225], [1.41, 0.14], [1.46, 0.085], [1.47, 0]]) : null;
  if (HQ) { corps.geometry.dispose(); corps.geometry = (() => { const L = lot(); ajouter(L, doudoune, poser(0, 0, 0, 0, 1, 1, 1), coul("#ffffff")); return geo(L); })(); }
  const corpsL = HQ ? inst(modele((a) => { a(manteau, 0, 0, 0, 1, 1, 1, "#ffffff"); a(G.boite, 0.2, 0.92, 0, 0.04, 0.05, 0.36, "#2a2422"); }), mL, 3000, true) : null;
  const capuche = HQ ? inst(modele((a) => { a(gabarit(new THREE.TorusGeometry(0.16, 0.055, 6, 16).rotateY(Math.PI / 2)), -0.05, 1.57, 0, 1, 1, 1, "#d8c7a8"); }), mL, 3000) : null;
  const cuisse = HQ ? inst(modele((a) => a(G.capsule, 0, -0.47, 0, 0.17, 0.48, 0.17, "#23263a")), mL, 6000) : null;
  const tibia = HQ ? inst(modele((a) => { a(G.capsule, 0, -0.42, 0, 0.15, 0.42, 0.15, "#23263a"); a(G.capsule, 0.02, -0.45, 0, 0.2, 0.22, 0.18, "#2a211c"); a(G.sphere, 0.09, -0.41, 0, 0.11, 0.07, 0.085, "#2a211c"); }), mL, 6000) : null;
  const brasH = HQ ? inst(modele((a) => a(G.capsule, 0, -0.33, 0, 0.13, 0.35, 0.13, "#ffffff")), mL, 6000, true) : null;
  const avantBras = HQ ? inst(modele((a) => { a(G.capsule, 0, -0.3, 0, 0.12, 0.31, 0.12, "#ffffff"); a(G.sphere, 0, -0.33, 0, 0.066, 0.078, 0.062, "#a9a9a9"); }), mL, 6000, true) : null;
  const cheveux = HQ ? inst(modele((a) => { a(G.sphere, -0.045, 1.575, 0, 0.148, 0.13, 0.152, "#ffffff"); a(G.sphere, -0.09, 1.47, 0, 0.09, 0.08, 0.12, "#ffffff"); }), mL, 3000, true) : null;
  const foulard = HQ ? inst(modele((a) => { a(gabarit(new THREE.TorusGeometry(0.105, 0.045, 6, 14).rotateX(Math.PI / 2)), 0, 1.44, 0, 1, 1, 1, "#ffffff"); a(G.capsule, 0.11, 1.12, 0.07, 0.07, 0.32, 0.03, "#ffffff", 0, 0.12); }), mL, 3000, true) : null;
  const tete = inst(modele((a) => {
    a(HQ ? G.sphere : G.boule, 0, 1.58, 0, 0.14, 0.15, 0.14, "#f0c3a0");
    if (HQ) { for (const z of [-0.047, 0.047]) { a(G.sphere, 0.128, 1.605, z, 0.017, 0.022, 0.017, "#1a1a22"); a(G.sphere, 0.112, 1.552, z * 1.55, 0.03, 0.022, 0.02, "#f2918a"); } a(G.sphere, 0.145, 1.572, 0, 0.026, 0.026, 0.022, "#e3a284"); }
    else a(G.boite, 0, 1.36, 0, 0.22, 0.1, 0.3, "#d7dbe6");
  }), mL, 3000);
  const tuque = inst(modele((a) => { a(HQ ? G.cone12 : G.cone, 0, 1.62, 0, 0.15, 0.26, 0.15, "#ffffff"); a(HQ ? G.sphere : G.boule, 0, 1.9, 0, 0.06, 0.06, 0.06, "#ffffff"); }), mL, 3000, true);
  const velo = inst(modele((a) => {
    for (const x of [-0.52, 0.52]) a(G.roue, x, 0.34, 0, 0.34, 0.34, 0.05, "#16171f");
    a(G.boite, 0, 0.5, 0, 0.95, 0.05, 0.05, "#c7ccd8", 0, -0.35); a(G.boite, 0.05, 0.78, 0, 0.75, 0.05, 0.05, "#c7ccd8"); a(G.boite, 0.42, 0.86, 0, 0.06, 0.1, 0.5, "#c7ccd8");
  }), mL, 900);
  const mV = HQ ? matVehicule(0.28, 0.45) : mL, mR = HQ ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.4 }) : mL;
  const auto = inst(modele((a) => {
    if (HQ) {
      a(carrosserie, 0, 0, 0, 1, 1, 1, "#ffffff"); a(vitrage, 0, 0, 0, 1, 1, 1, "#141a28");
      for (const x of [-2.2, 2.22]) a(G.boite, x, 0.3, 0, 0.12, 0.22, 1.7, "#2a2c33");
      for (const x of [-1.35, 1.35]) for (const z of [-0.86, 0.86]) a(G.roue, x, 0.36, z, 0.42, 0.42, 0.2, "#0b0c10");
    } else {
      a(G.boite, 0, 0.28, 0, 4.3, 0.74, 1.8, "#ffffff"); a(G.boite, -0.25, 1.02, 0, 2.3, 0.6, 1.66, "#1c2438"); a(G.boite, -0.25, 1.6, 0, 2.1, 0.06, 1.6, "#ffffff");
      for (const x of [-1.35, 1.35]) for (const z of [-0.82, 0.82]) a(G.roue, x, 0.34, z, 0.34, 0.34, 0.24, "#111218");
    }
  }), mV, 500, true);
  const autobus = inst(modele((a) => {
    if (HQ) {
      a(caisse(11.9, 2.45, 0.5, 1.12, 0.35), 0, 0, 0, 1, 1, 1, "#0b6bbf"); a(caisse(11.9, 2.45, 0.5, 0.42, 2.66), 0, 0, 0, 1, 1, 1, "#f1f5ff");
      a(G.boite, -2.6, 3.12, 0, 3.4, 0.32, 1.9, "#e6ebf3"); a(G.boite, 2.8, 3.12, 0, 1.6, 0.22, 1.5, "#e6ebf3");
      for (const x of [-6.02, 6.02]) a(G.boite, x, 0.32, 0, 0.18, 0.42, 2.5, "#1c1f26");
      a(G.boite, 6.0, 0.9, 0, 0.08, 2.0, 2.3, "#0d1320", 0, -0.09);
      for (const z of [-1.5, 1.5]) { a(G.boite, 6.05, 2.45, z * 0.93, 0.5, 0.05, 0.05, "#1c1f26"); a(G.boite, 6.25, 1.95, z, 0.06, 0.55, 0.18, "#1c1f26"); }
      for (const x of [5.05, 0.6]) { a(G.boite, x, 0.42, 1.24, 1.15, 2.25, 0.04, "#121926"); a(G.boite, x, 0.42, 1.25, 0.04, 2.25, 0.05, "#c8ccd4"); }
      for (const x of [-3.6, 3.8]) a(G.roue, x, 0.5, 0, 0.66, 0.66, 2.47, "#11131a");
    } else {
      a(G.boite, 0, 0.35, 0, 12, 1.35, 2.55, "#0b6bbf"); a(G.boite, 0, 2.75, 0, 12, 0.5, 2.55, "#f1f5ff");
      for (const x of [-3.6, 3.8]) for (const z of [-1.2, 1.2]) a(G.roue, x, 0.5, z, 0.5, 0.5, 0.3, "#111218");
    }
  }), mV, 120);
  const vitres = inst(modele((a) => {
    if (HQ) { a(caisse(11.8, 2.4, 0.48, 1.2, 1.5, 0.08), 0, 0, 0, 1, 1, 1, "#ffe2a0"); a(G.boite, 6.1, 2.68, 0, 0.03, 0.3, 1.9, "#ffae1a"); a(G.boite, -6.05, 2.72, 0, 0.03, 0.22, 1.2, "#ffae1a"); }
    else a(G.boite, 0, 1.7, 0, 11.6, 1.05, 2.58, "#ffe2a0");
    a(G.boite, 6.06, 1.55, 0, 0.02, 1.3, 2.1, "#bfe0ff");
  }), mB, 120);
  const souffleuse = inst(modele((a) => {
    if (HQ) {
      a(caisse(2.3, 2.45, 0.25, 1.75, 0.7, 0.08), 2.55, 0, 0, 1, 1, 1, "#ff8f1a");
      a(G.boite, 2.95, 1.55, 0, 1.2, 0.8, 2.47, "#10161f"); a(G.boite, 2.0, 1.55, 0, 0.2, 0.75, 2.5, "#ff8f1a");
      a(G.boite, 2.55, 2.45, 0, 1.4, 0.14, 1.9, "#2a2c33");
      a(caisse(5.6, 2.5, 0.2, 1.9, 0.75, 0.06), -1.5, 0, 0, 1, 1, 1, "#e8eef8"); a(G.boite, -1.5, 0.55, 0, 6.4, 0.25, 2.3, "#1c1f26");
      a(G.boite, 4.55, 0.18, 0, 1.0, 1.35, 3.1, "#ffc61a"); a(G.boite, 5.05, 0.18, 0, 0.12, 1.35, 3.2, "#2a2c33");
      a(G.cyl, 4.1, 1.45, 0.55, 0.32, 1.9, 0.32, "#ffc61a"); a(G.cyl, 4.1, 3.3, 0.55, 0.3, 1.3, 0.3, "#ffc61a", 0, 0.9);
      for (const x of [-3.0, -0.6]) for (const z of [-1.1, 1.1]) a(G.roue, x, 0.58, z, 0.58, 0.58, 0.4, "#0b0c10");
      for (const z of [-1.1, 1.1]) a(G.roue, 2.6, 0.58, z, 0.58, 0.58, 0.4, "#0b0c10");
    } else {
      a(G.boite, 2.6, 0.6, 0, 2.4, 2, 2.4, "#ffa21f"); a(G.boite, 2.9, 1.6, 0, 1.4, 0.9, 2.2, "#24304a"); a(G.boite, -1.4, 0.6, 0, 5.4, 2.2, 2.5, "#eaf1ff");
      a(G.boite, 4.4, 0.1, 0, 0.3, 1.1, 3.6, "#ffcf33", 0, 0.3); for (const x of [-2.8, -0.6, 2.6]) for (const z of [-1.1, 1.1]) a(G.roue, x, 0.55, z, 0.55, 0.55, 0.35, "#111218");
    }
  }), mV, 200);
  const chien = inst(modele((a) => {
    const P = HQ ? G.capsule : G.boite, S = HQ ? G.sphere : G.boule;
    a(P, -0.32, 0.36, 0, 0.26, 0.64, 0.24, "#ffffff", 0, -Math.PI / 2);
    a(S, 0.4, 0.58, 0, 0.13, 0.12, 0.12, "#ffffff"); a(S, 0.53, 0.55, 0, 0.07, 0.05, 0.06, "#2a2422");
    for (const z of [-0.07, 0.07]) a(S, 0.37, 0.7, z, 0.04, 0.07, 0.03, "#ffffff");
    for (const x of [-0.24, 0.22]) for (const z of [-0.08, 0.08]) a(P, x, 0, z, 0.07, 0.38, 0.07, "#ffffff");
    a(P, -0.34, 0.45, 0, 0.05, 0.3, 0.05, "#ffffff", 0, 0.8);
    a(G.boite, 0.3, 0.5, 0, 0.04, 0.05, 0.25, "#c8323a");
  }), mL, 300, true);
  const ecureuil = inst(modele((a) => {
    const P = HQ ? G.capsule : G.boite, S = HQ ? G.sphere : G.boule;
    a(P, -0.08, 0.06, 0, 0.1, 0.18, 0.09, "#7d6a5c", 0, -1.1); a(S, 0.1, 0.17, 0, 0.055, 0.055, 0.05, "#7d6a5c");
    a(S, -0.14, 0.24, 0, 0.07, 0.13, 0.06, "#8f7a69"); a(S, -0.17, 0.36, 0, 0.06, 0.08, 0.05, "#8f7a69");
  }), mL, 120);
  const faisceaux = HQ ? (() => {
    const pos = [], col = [], c = new THREE.Color("#fff0cf");
    for (const z of [-0.7, 0.7]) {
      const g = new THREE.ConeGeometry(2.4, 16, 14, 4, true).rotateZ(Math.PI / 2).translate(8, 0, 0).rotateZ(-0.05).translate(2.2, 0.68, z).toNonIndexed(), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = Math.pow(Math.max(0, 1 - (x - 2.2) / 16), 2.2) * 0.07; pos.push(p.getX(i), p.getY(i), p.getZ(i)); col.push(c.r * k, c.g * k, c.b * k); }
    }
    for (let k = 0; k < 24; k++) {
      const a0 = (k / 24) * TAU, a1 = ((k + 1) / 24) * TAU, cx = 8.5, R = [6, 2.6];
      for (const [x, z, f] of [[cx, 0, 0.11], [cx + Math.cos(a0) * R[0], Math.sin(a0) * R[1], 0], [cx + Math.cos(a1) * R[0], Math.sin(a1) * R[1], 0]]) { pos.push(x, 0.24, z); col.push(c.r * f, c.g * f, c.b * f); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    const o = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...ADDITIF }), 700);
    o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; o.count = 0; o.renderOrder = 4; scene.add(o);
    return o;
  })() : null;
  const roues = HQ ? inst(modele((a) => {
    a(G.roue, 0, 0, 0, 1, 1, 1, "#121318"); a(G.roue, 0, 0, 0, 0.62, 0.62, 1.04, "#b9bfca");
    for (let k = 0; k < 5; k++) a(G.boite, 0, 0, 0, 0.12, 0.58, 1.06, "#8d94a1", 0, (k / 5) * TAU);
    a(G.roue, 0, 0, 0, 0.18, 0.18, 1.08, "#d9dde3");
  }), mR, 3200) : null;
  const vis = HQ ? inst(modele((a) => {
    a(G.roue, 0, 0, 0, 0.5, 0.5, 2.7, "#9aa0ab");
    for (let k = 0; k < 8; k++) a(G.boite, 0, 0, -1.2 + k * 0.34, 0.08, 1.1, 0.06, "#ffc61a", 0, k * 0.8);
  }), mR, 200) : null;
  const g = new THREE.BufferGeometry(), N = 4000;
  const P = new Float32Array(N * 3), C = new Float32Array(N * 3), T = new Float32Array(N), F = new Float32Array(N).fill(-1);
  g.setAttribute("position", new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("teinte", new THREE.BufferAttribute(C, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("taille", new THREE.BufferAttribute(T, 1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("phase", new THREE.BufferAttribute(F, 1));
  const mat = matFeux(LOIN);
  const feux = new THREE.Points(g, mat);
  feux.frustumCulled = false; feux.renderOrder = 3; scene.add(feux);
  return { corps, corpsL, capuche, cuisse, tibia, brasH, avantBras, cheveux, foulard, tete, tuque, velo, auto, autobus, vitres, souffleuse, roues, vis, chien, ecureuil, faisceaux, feux, mat, P, C, T, N };
}

export function creer(S, { canvas, pause, lent, sortir }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  const P = post(renderer);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#2a2d50", 25, LOIN);
  const camera = new THREE.PerspectiveCamera(70, 1, 0.4, 9000);
  camera.rotation.order = "YXZ";
  scene.add(new THREE.HemisphereLight("#8494d6", "#3a2f45", 2.1));
  const M = construire(S, scene, renderer);
  const CIEL = ciel(scene, lent), mEtoiles = CIEL.mat;
  if (HQ) scene.environment = environnement(renderer);
  const lune = new THREE.DirectionalLight("#c4d2ff", 1.05);
  lune.position.copy(CIEL.dir); scene.add(lune); scene.add(lune.target);
  if (HQ) {
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    lune.castShadow = true; lune.shadow.mapSize.set(2048, 2048);
    const sc = lune.shadow.camera; sc.left = -60; sc.right = 60; sc.top = 60; sc.bottom = -60; sc.near = 1; sc.far = 700; sc.updateProjectionMatrix();
    lune.shadow.bias = -0.0006; lune.shadow.normalBias = 0.06;
  }
  const flocons = lent ? null : neige(scene);
  const A = acteurs(scene);
  const horloges = [...M.horloges, mEtoiles, A.mat, CIEL.nuages], echelles = flocons ? [...horloges, flocons] : horloges;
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
  const V = M.viaduc, invite = document.getElementById("rue-invite");
  let pied = 0, saut = 0, vy = 0, inviteVu = false, coupsS = [];
  function niveau(x, z) {
    if (!V) return 0;
    const m = V.proj(x, z);
    if (!V.dans(m)) return pied > 0.8 ? null : 0;
    const h = V.H(m.s) + 0.22;
    if (pied >= h - 0.7) return h;
    if (h - 1.32 < 2.3) return null;
    for (const p of V.piles) if (Math.abs(p.s - m.s) < 1 && Math.abs(p.t - m.t) < 1) return null;
    return V.hs(m.s, m.t) + (m.s > V.P0 - 2 && m.s < V.P1 + 2 && Math.abs(m.t) < m.w - 1 ? 0.33 : 0);
  }
  const ok = (x, z) => libre(x, z) && niveau(x, z) !== null;
  const WG = wagon(scene), SON = son(), boutonSon = document.getElementById("son"), IB = interieurBus(scene);
  let abord = null, busProche = null, texteInvite = "";
  const poseBus = (v) => { const b = sur(v.l, v.d, v.dec * v.s), ux = b.ux * v.s, uz = b.uy * v.s; return { x: b.x, z: b.y, ux, uz }; };
  function monterBus(v) { changerMode("pieton"); abord = v; regardCote = -Math.PI / 2; IB.visible = true; montrer("Dans l'autobus : regarde par la fenêtre avec la souris. P pour descendre."); }
  function descendreBus() {
    const p = poseBus(abord); abord = null; IB.visible = false;
    pos.set(p.x - p.uz * 2.8 + p.ux * 0.6, 0, p.z + p.ux * 2.8 + p.uz * 0.6); yaw = Math.atan2(-p.ux, -p.uz) + regardCote; regardCote = 0; pied = 0;
  }
  let metro = false, balance = 0, dernierPas = 0, prochaineCloche = 25, clacs = 0;
  if (boutonSon) boutonSon.addEventListener("click", () => { const a = SON.basculer(); boutonSon.setAttribute("aria-pressed", a); boutonSon.textContent = a ? "Son activé" : "Son coupé"; });
  function entrerMetro() {
    changerMode("pieton"); metro = true; WG.g.visible = true; SON.metro(true); SON.carillon();
    pos.set(0, 0, 0); yaw = -Math.PI / 2; pitch = -0.05; pied = 0;
    montrer("Dans le métro : passe une des portes du wagon pour ressortir à la station Mont-Royal.");
  }
  function sortirMetro() {
    metro = false; WG.g.visible = false; SON.metro(false); SON.carillon();
    const pm = M.porteMetro;
    pos.set(pm.x + pm.nx * 2.4, 0, pm.z + pm.nz * 2.4); yaw = Math.atan2(-pm.nx, -pm.nz); pied = 0;
  }
  const zoneSkate = () => { if (!V) return false; const m = V.proj(pos.x, pos.z); return m.s > V.P0 - 2 && m.s < V.P1 + 2 && Math.abs(m.t) < m.w && pied < 3; };
  const ROBES = ["#8a5a3b", "#2a2422", "#d9a35c", "#f2ece2", "#6b6259"], ecureuils = [];
  { const re = alea(17), nus = E.arbres.filter((a) => !a.c); for (let k = 0; k < 40 && nus.length; k++) { const a = nus[Math.floor(re() * nus.length)]; ecureuils.push({ x: a.x, z: a.y, a: re() * TAU, r: 1.2 + re() * 1.8, v: (re() < 0.5 ? -1 : 1) * (0.3 + re() * 0.5) }); } }
  const skateurs = [], flaneurs = [], LD = S.ligne(S.etat().D.parcours.Duluth);
  let dMin = Infinity, dMax = -Infinity;
  for (let d = 0; d < LD.n; d += 2) { const p = sur(LD, d, 0); if (p.x > -940 && p.x < -224) { dMin = Math.min(dMin, d); dMax = Math.max(dMax, d); } }
  const groupes = [];
  if (dMax > dMin) { const rg = alea(93); for (let k = 0; k < 10; k++) groupes.push({ d: dMin + rg() * (dMax - dMin), dec: (rg() < 0.5 ? -1 : 1) * (3.2 + rg() * 0.4), a: rg() * TAU, m: [0, 1, 2].map(() => MANTEAUX_RUE[Math.floor(rg() * MANTEAUX_RUE.length)]), t: [0, 1, 2].map(() => MANTEAUX_RUE[Math.floor(rg() * MANTEAUX_RUE.length)]) }); }
  if (dMax > dMin) { const rf = alea(91); for (let k = 0; k < 90; k++) { const bord = rf() < 0.3; flaneurs.push({ d: dMin + rf() * (dMax - dMin), dec: bord ? (rf() < 0.5 ? -1 : 1) * (3.4 + rf() * 0.6) : (rf() - 0.5) * 3, v: (rf() < 0.5 ? -1 : 1) * (0.8 + rf() * 0.7), m: MANTEAUX_RUE[Math.floor(rf() * MANTEAUX_RUE.length)], t: MANTEAUX_RUE[Math.floor(rf() * MANTEAUX_RUE.length)], f: rf() * 9 }); } }
  if (V) { const rs = alea(31); for (let k = 0; k < 6; k++) skateurs.push({ s: V.P0 + 6 + rs() * (V.P1 - V.P0 - 12), t: (rs() - 0.5) * V.WP * 1.4, v: (rs() < 0.5 ? -1 : 1) * (3 + rs() * 2.5), m: MANTEAUX_RUE[k % MANTEAUX_RUE.length], tq: MANTEAUX_RUE[(k + 3) % MANTEAUX_RUE.length], f: rs() * 9 }); }

  function taille() {
    const w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); P.taille(Math.round(w * ratio), Math.round(h * ratio));
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const e = (h * ratio) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    for (const m of echelles) m.uniforms.echelle.value = e;
  }

  const PROFILS = new Map(), CHEVEUX = ["#3b2a20", "#1c1714", "#7a4b2a", "#c9a46a", "#a8432a", "#8c8a88", "#5a3d2b"], FOULARDS = ["#c8323a", "#2d6fdd", "#f2c14e", "#3bb273", "#9c6ade", "#f4f1e8", "#e4572e", "#1f2a44"];
  const profil = (m, t) => { const k0 = m + t; let p = PROFILS.get(k0); if (!p) { let h = 0; for (let i = 0; i < k0.length; i++) h = (h * 31 + k0.charCodeAt(i)) >>> 0; const r = alea(h); p = { long: r() < 0.4, k: 0.9 + r() * 0.17, ch: CHEVEUX[Math.floor(r() * CHEVEUX.length)], fo: FOULARDS[Math.floor(r() * FOULARDS.length)] }; PROFILS.set(k0, p); } return p; };
  const MC = new THREE.Matrix4();
  const MO = new THREE.Object3D(), MB = new THREE.Matrix4(), ML = new THREE.Matrix4(), QZ = new THREE.Quaternion(), EZ = new THREE.Euler(), V3a = new THREE.Vector3(), V3b = new THREE.Vector3();
  const ROUES_AUTO = [[-1.35, 0.36, 0.9, 0.34, 0.22], [1.35, 0.36, 0.9, 0.34, 0.22]], ROUES_BUS = [[-3.6, 0.5, 1.16, 0.5, 0.32], [3.8, 0.5, 1.16, 0.5, 0.32]], ROUES_SOUF = [[-3.0, 0.58, 1.27, 0.46, 0.3], [-0.6, 0.58, 1.27, 0.46, 0.3], [2.6, 0.58, 1.27, 0.46, 0.3]];
  const GYRO = HQ ? [0, 1].map(() => { const l = new THREE.PointLight("#ff8a1a", 0, 26, 2); scene.add(l); return { l, pris: false }; }) : null;
  function placer(o, i, x, y, z, a, s = 1, rz = 0) { MO.position.set(x, y, z); MO.rotation.set(0, a, rz); MO.scale.setScalar(s); MO.updateMatrix(); o.setMatrixAt(i, MO.matrix); }
  function remplir() {
    const R2 = RAYON * RAYON, cx = pos.x, cz = pos.z;
    let np = 0, nv = 0, na = 0, nb = 0, ns = 0, nf = 0, nr = 0, nvis = 0, nd = 0, ne = 0, nh = 0, nD = 0, nL = 0;
    const proche = (x, z) => (x - cx) ** 2 + (z - cz) ** 2 < R2;
    const lum = (x, y, z, h, s) => { if (nf >= A.N) return; const c = srgb(h), k = nf * 3; A.P[k] = x; A.P[k + 1] = y; A.P[k + 2] = z; A.C[k] = c[0]; A.C[k + 1] = c[1]; A.C[k + 2] = c[2]; A.T[nf++] = s; };
    const gens = (x, y, z, a, m, t, s = 1, rz = 0, ph = null, geste = 0) => {
      if (np >= 3000) return;
      const pr = profil(m, t), ss = s * pr.k;
      if (!HQ) {
        placer(A.corps, np, x, y, z, a, s, rz); A.tete.setMatrixAt(np, MO.matrix); A.tuque.setMatrixAt(np, MO.matrix);
        A.corps.setColorAt(np, coul(m)); A.tuque.setColorAt(np, coul(t)); np++;
        return;
      }
      placer(A.tete, np, x, y, z, a, ss, rz + (ph === null ? 0 : Math.sin(ph) * 0.025));
      MB.copy(MO.matrix);
      A.tuque.setMatrixAt(np, MB); A.tuque.setColorAt(np, coul(t));
      A.cheveux.setMatrixAt(np, MB); A.cheveux.setColorAt(np, coul(pr.ch));
      EZ.set(0, 0, Math.sin(temps * 2.2 + x) * 0.05); QZ.setFromEuler(EZ); ML.compose(V3a.set(0, 0, 0), QZ, V3b.set(1, 1, 1)); A.foulard.setMatrixAt(np, ML.premultiply(MB)); A.foulard.setColorAt(np, coul(pr.fo));
      if (pr.long) { A.corpsL.setMatrixAt(nL, MB); A.corpsL.setColorAt(nL, coul(m)); A.capuche.setMatrixAt(nL, MB); nL++; }
      else { A.corps.setMatrixAt(nD, MB); A.corps.setColorAt(nD, coul(m)); nD++; }
      const cm = coul(m);
      for (const sz of [-1, 1]) {
        const k = np * 2 + (sz > 0 ? 1 : 0), phj = ph === null ? null : ph + (sz > 0 ? Math.PI : 0);
        const sw = phj === null ? 0 : Math.sin(phj) * 0.42, genou = phj === null ? 0.06 : 0.1 + 0.62 * Math.max(0, Math.sin(phj + 1.1));
        EZ.set(0, 0, sw); QZ.setFromEuler(EZ); ML.compose(V3a.set(0, 0.88, sz * 0.095), QZ, V3b.set(1, 1, 1)); ML.premultiply(MB); A.cuisse.setMatrixAt(k, ML);
        EZ.set(0, 0, -genou); QZ.setFromEuler(EZ); MC.compose(V3a.set(0, -0.46, 0), QZ, V3b.set(1, 1, 1)); MC.premultiply(ML); A.tibia.setMatrixAt(k, MC);
        let ep = -sw * 0.8, cou = 0.28 + (phj === null ? 0 : 0.2 * Math.max(0, Math.sin(phj + Math.PI)));
        if (geste && sz > 0) { ep = 0.35 + 0.25 * Math.sin(temps * 2.1 + x * 3); cou = 1.0 + 0.45 * Math.sin(temps * 3.3 + z * 2); }
        EZ.set(sz * 0.08, 0, ep); QZ.setFromEuler(EZ); ML.compose(V3a.set(0, 1.37, sz * 0.27), QZ, V3b.set(1, 1, 1)); ML.premultiply(MB); A.brasH.setMatrixAt(k, ML); A.brasH.setColorAt(k, cm);
        EZ.set(0, 0, cou); QZ.setFromEuler(EZ); MC.compose(V3a.set(0, -0.34, 0), QZ, V3b.set(1, 1, 1)); MC.premultiply(ML); A.avantBras.setMatrixAt(k, MC); A.avantBras.setColorAt(k, cm);
      }
      np++;
      if ((x - cx) ** 2 + (z - cz) ** 2 < 400) { const souffle = Math.pow(Math.max(0, Math.sin(temps * 1.4 + x * 3.1 + z * 1.7)), 4); if (souffle > 0.05) lum(x + Math.cos(a) * 0.3 * ss, y + 1.6 * ss, z - Math.sin(a) * 0.3 * ss, "#6f7787", 0.3 * souffle * ss); }
    };
    const cap = (ux, uz) => Math.atan2(-uz, ux);
    const promener = (b, ux, uz, f, k) => { if (nd >= 300) return; const x = b.x + ux * 0.75 - uz * 0.45, z = b.y + uz * 0.75 + ux * 0.45; placer(A.chien, nd, x, Math.abs(Math.sin(f * 1.6)) * 0.05, z, cap(ux, uz)); A.chien.setColorAt(nd++, coul(ROBES[k % ROBES.length])); };
    E.pietons.forEach((p, i) => { const b = sur(p.l, p.d, p.dec); if (proche(b.x, b.y)) { gens(b.x, Math.abs(Math.sin(p.f)) * 0.05, b.y, cap(b.ux * p.s, b.uy * p.s), p.m, p.t, 1, 0, p.f); if (i % 8 === 3) promener(b, b.ux * p.s, b.uy * p.s, p.f, i); } });
    for (const e of ecureuils) { const a = e.a + temps * e.v, R = e.r + Math.sin(temps * 0.7 + e.a) * 0.4, x = e.x + Math.cos(a) * R, z = e.z + Math.sin(a) * R; if (proche(x, z) && ne < 120) placer(A.ecureuil, ne++, x, Math.max(0, Math.sin(temps * 7 + e.a * 3)) * 0.22, z, -a - Math.PI / 2 * Math.sign(e.v)); }
    for (const p of E.skieurs) { const b = sur(p.l, p.d, p.dec); if (proche(b.x, b.y)) gens(b.x, 0.05, b.y, cap(b.ux * p.s, b.uy * p.s), p.m, p.t, 1, -0.2); }
    for (const p of E.patineurs) if (proche(p.x, p.y)) gens(p.x, 0.12, p.y, -p.a, p.m, p.t, 1, Math.sin(p.f) * 0.12);
    for (const m of E.marches) for (const p of m.gens) { const x = p.x + Math.cos(p.f) * p.r, z = p.y + Math.sin(p.f) * p.r * 3; if (proche(x, z)) gens(x, 0, z, p.f * 3, p.m, p.t); }
    if (metro) for (const [k, x, z] of [[0, -3.2, 0.4], [1, 2.6, -0.5], [2, 3.4, 0.3], [3, -6.6, -0.3], [4, 6.9, 0.45]]) gens(x, WG.MY, z, k * 1.3 + Math.sin(temps * 0.7 + k) * 0.2, MANTEAUX_RUE[k % MANTEAUX_RUE.length], MANTEAUX_RUE[(k + 2) % MANTEAUX_RUE.length]);
    if (V) for (const k of skateurs) { const [x, z, ux, uz] = V.point(k.s, k.t), sg = Math.sign(k.v); if (proche(x, z)) gens(x, 0.43 + V.hs(k.s, k.t), z, cap(ux * sg, uz * sg), k.m, k.tq, 1, Math.sin(k.f) * 0.18); }
    for (const g of groupes) for (let k = 0; k < 3; k++) {
      const c = sur(LD, g.d, g.dec), an = g.a + (k * TAU) / 3, x = c.x + Math.cos(an) * 0.6, z = c.y + Math.sin(an) * 0.6;
      if (proche(x, z)) gens(x, 0, z, Math.atan2(Math.sin(an), -Math.cos(an)), g.m[k], g.t[k], 1, 0, null, Math.floor(temps / 3 + g.a) % 3 === k ? 1 : 0);
    }
    flaneurs.forEach((p, i) => { const b = sur(LD, p.d, p.dec), sg = Math.sign(p.v); if (p.pause > 0) { if (proche(b.x, b.y)) gens(b.x, 0, b.y, cap(-b.uy * Math.sign(p.dec), b.ux * Math.sign(p.dec)), p.m, p.t); return; } if (proche(b.x, b.y)) { gens(b.x, Math.abs(Math.sin(p.f)) * 0.05, b.y, cap(b.ux * sg, b.uy * sg), p.m, p.t, 1, 0, p.f); if (i % 6 === 2) promener(b, b.ux * sg, b.uy * sg, p.f, i); } });
    for (const p of E.godin) if (proche(p.x, p.y)) gens(p.x + Math.cos(p.f) * p.r, 0, p.y + Math.sin(p.f) * p.r, p.f * 2, p.m, p.t);
    for (const q of E.places) for (const p of q.enfants) if (proche(p.x, p.y)) gens(p.x, p.pelle ? Math.abs(Math.sin(p.f)) * 0.05 : 0, p.y, p.f, p.m, p.t, 0.7);
    for (const p of E.velos) {
      const b = sur(p.l, p.d, p.dec);
      if (!proche(b.x, b.y) || nv >= 900) continue;
      const ux = b.ux * p.s, uz = b.uy * p.s, a = cap(ux, uz);
      placer(A.velo, nv++, b.x, 0, b.y, a); gens(b.x - ux * 0.1, 0.42, b.y - uz * 0.1, a, p.m, p.t, 1, -0.25);
      lum(b.x + ux * 0.9, 0.9, b.y + uz * 0.9, "#eaffff", 0.5); lum(b.x - ux * 0.85, 0.8, b.y - uz * 0.85, "#ff3b3b", 0.35);
    }
    const vehicule = (o, i, b, s, long, hauteur, x0 = 0, spec = null, dist = 0) => {
      const ux = b.ux * s, uz = b.uy * s;
      placer(o, i, b.x, 0, b.y, cap(ux, uz));
      if (A.faisceaux && o !== A.souffleuse && nh < 700) A.faisceaux.setMatrixAt(nh++, MO.matrix);
      if (spec && A.roues && nr < 3200) {
        MB.copy(MO.matrix);
        for (const [x, y, z, r, w] of spec) for (const sz of [-1, 1]) {
          if (nr >= 3200) break;
          EZ.set(0, 0, -dist / r); QZ.setFromEuler(EZ); ML.compose(V3a.set(x, y, z * sz), QZ, V3b.set(r, r, w)); A.roues.setMatrixAt(nr++, ML.premultiply(MB));
        }
      }
      for (const e of [-0.7, 0.7]) { lum(b.x + ux * long - uz * e, hauteur, b.y + uz * long + ux * e, "#fff2cf", 0.9); lum(b.x - ux * long - uz * e, hauteur + x0, b.y - uz * long + ux * e, "#ff3b3b", 0.5); }
    };
    for (const v of E.autos) { const b = sur(v.l, v.d, v.dec * v.s); if (proche(b.x, b.y) && na < 500) { A.auto.setColorAt(na, coul(v.c)); vehicule(A.auto, na++, b, v.s, 2.2, 0.7, 0, ROUES_AUTO, v.d * v.s); } }
    for (const v of E.bus) { const b = sur(v.l, v.d, v.dec * v.s); if (v !== abord && proche(b.x, b.y) && nb < 120) { placer(A.vitres, nb, b.x, 0, b.y, cap(b.ux * v.s, b.uy * v.s)); vehicule(A.autobus, nb++, b, v.s, 6.05, 0.9, 0.4, ROUES_BUS, v.d * v.s); } }
    for (const v of E.convois) {
      const b = sur(v.l, v.d, v.dec * v.s);
      if (!proche(b.x, b.y) || ns >= 200 || (v.nom === "Duluth" && b.x > -945 && b.x < -220)) continue;
      vehicule(A.souffleuse, ns++, b, v.s, 3.9, 1, 0, ROUES_SOUF, v.d * v.s);
      const ux = b.ux * v.s, uz = b.uy * v.s, W = (px, py, pz) => [b.x + ux * px - uz * pz, py, b.y + uz * px + ux * pz];
      if (A.vis && nvis < 200) { EZ.set(0, 0, -temps * 9); QZ.setFromEuler(EZ); ML.compose(V3a.set(4.78, 0.82, 0), QZ, V3b.set(1, 1, 1)); A.vis.setMatrixAt(nvis++, ML.premultiply(MB)); }
      for (const sz of [-1, 1]) { const on = Math.sin(temps * 9 + sz * 1.6 + v.v * 5) > 0.2; lum(...W(2.55, 2.62, sz * 0.75), "#ff9d1a", on ? 2.6 : 0.4); }
      if (HQ) for (let k = 0; k < 30; k++) {
        const h1 = Math.sin(k * 12.9898 + v.v * 78.2) * 43758.5453, h2 = Math.sin(k * 39.346 + v.v * 11.1) * 24634.6345, j1 = h1 - Math.floor(h1), j2 = h2 - Math.floor(h2);
        const t = (j1 + temps * (1.6 + j2 * 0.8)) % 1, p = W(3.9 - t * 1.6 + (j2 - 0.5) * 0.8 * t, 4.4 + 1.3 * t - 3.6 * t * t + (j1 - 0.5) * 0.5 * t, 0.9 + t * (3.2 + j2 * 1.4));
        if (p[1] > 0.2) lum(p[0], p[1], p[2], "#dfe8ff", 0.12 + j1 * 0.2);
      }
      const d2 = (b.x - pos.x) ** 2 + (b.y - pos.z) ** 2;
      if (GYRO && d2 < 3600) { const L = GYRO.find((g) => !g.pris); if (L) { L.pris = true; const p = W(2.55, 2.8, 0); L.l.position.set(p[0], p[1], p[2]); L.l.intensity = (Math.sin(temps * 9 + v.v * 5) > 0 ? 1 : 0.25) * 60; } }
    }
    if (A.roues) { A.roues.count = nr; A.roues.instanceMatrix.needsUpdate = true; }
    if (A.faisceaux) { A.faisceaux.count = nh; A.faisceaux.instanceMatrix.needsUpdate = true; }
    A.chien.count = nd; A.chien.instanceMatrix.needsUpdate = true; if (A.chien.instanceColor) A.chien.instanceColor.needsUpdate = true;
    A.ecureuil.count = ne; A.ecureuil.instanceMatrix.needsUpdate = true;
    if (A.vis) { A.vis.count = nvis; A.vis.instanceMatrix.needsUpdate = true; }
    if (GYRO) for (const g of GYRO) { if (!g.pris) g.l.intensity = 0; g.pris = false; }
    for (const sg of M.signaux) {
      if (!sg.lentilles || (sg.x - cx) ** 2 + (sg.z - cz) ** 2 > 22500) continue;
      const c = (temps + sg.ph) % 30, k = c < 13 ? 2 : c < 16 ? 1 : 0, l = sg.lentilles[k];
      lum(l[0], l[1], l[2], ["#ff2a2a", "#ffb000", "#2dff7a"][k], 1.1);
    }
    if (HQ) {
      A.corps.count = nD; A.corpsL.count = A.capuche.count = nL; A.tete.count = A.tuque.count = A.cheveux.count = A.foulard.count = np;
      A.cuisse.count = A.tibia.count = A.brasH.count = A.avantBras.count = np * 2;
      for (const o of [A.corpsL, A.capuche, A.cuisse, A.tibia, A.brasH, A.avantBras, A.cheveux, A.foulard]) { o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
    } else A.corps.count = A.tete.count = A.tuque.count = np; A.velo.count = nv; A.auto.count = na; A.autobus.count = A.vitres.count = nb; A.souffleuse.count = ns;
    for (const o of [A.corps, A.tete, A.tuque, A.velo, A.auto, A.autobus, A.vitres, A.souffleuse]) { o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
    const g = A.feux.geometry;
    g.setDrawRange(0, nf);
    for (const n of ["position", "teinte", "taille"]) { const at = g.attributes[n]; at.clearUpdateRanges(); at.addUpdateRange(0, nf * at.itemSize); at.needsUpdate = true; }
  }

  let mode = "pieton", vit = 0, aideMode = false, regardCote = 0, majLampes = -9;
  const tourner = (d) => { if (mode === "pieton" && !abord) yaw += d; else regardCote = Math.max(-2.8, Math.min(2.8, regardCote + d)); };
  const MODES = { velo: { oeil: 1.55, max: 7.5, vite: 11, acc: 2.8, frein: 7, r: 3.2, avant: 0.95, arriere: 0.9, cotes: 0.3, decal: 0 }, bus: { oeil: 2.3, max: 13, vite: 18, acc: 1.9, frein: 5.5, r: 11, avant: 1.5, arriere: 10.5, cotes: 1.25, decal: 0.7 }, skate: { oeil: 1.62, max: 6.5, vite: 9, acc: 2.4, frein: 4, r: 2.4, avant: 0.45, arriere: 0.45, cotes: 0.2, decal: 0 } };
  const piece = (parent, g, hex, x, y, z, base = false) => { const m = new THREE.Mesh(g, base ? new THREE.MeshBasicMaterial({ color: hex }) : new THREE.MeshLambertMaterial({ color: hex })); m.position.set(x, y, z); parent.add(m); return m; };
  const cabines = { velo: new THREE.Group(), bus: new THREE.Group(), skate: new THREE.Group() };
  const guidon = new THREE.Group(), volant = new THREE.Group();
  {
    guidon.position.set(0, -0.31, -0.64); cabines.velo.add(guidon);
    piece(guidon, new THREE.CylinderGeometry(0.014, 0.014, 0.56, 8).rotateZ(Math.PI / 2), "#2a2d3a", 0, 0, 0);
    for (const s of [-1, 1]) { piece(guidon, new THREE.CylinderGeometry(0.022, 0.022, 0.12, 8).rotateZ(Math.PI / 2), "#111318", s * 0.27, 0, 0); piece(guidon, new THREE.IcosahedronGeometry(0.045, 1), "#c8323a", s * 0.27, 0.025, 0.01); }
    piece(guidon, new THREE.BoxGeometry(0.035, 0.24, 0.035), "#2a2d3a", 0, -0.12, -0.04);
    piece(guidon, new THREE.BoxGeometry(0.07, 0.05, 0.04), "#fff6d0", 0, -0.03, -0.07, true);
    piece(guidon, new THREE.TorusGeometry(0.33, 0.018, 6, 28).rotateY(Math.PI / 2), "#15171f", 0, -0.9, -0.42);
    const b = cabines.bus;
    piece(b, new THREE.BoxGeometry(2.6, 0.3, 0.6), "#1d2030", 0.65, -0.74, -0.98);
    for (const [x, c] of [[0.35, "#4fd1ff"], [0.5, "#7cff8a"], [0.65, "#ffb347"]]) piece(b, new THREE.BoxGeometry(0.06, 0.02, 0.03), c, x, -0.585, -0.86, true);
    volant.position.set(0, -0.5, -0.64); volant.rotation.x = -1.1; b.add(volant);
    piece(volant, new THREE.TorusGeometry(0.21, 0.022, 6, 22), "#15171f", 0, 0, 0);
    piece(volant, new THREE.BoxGeometry(0.4, 0.03, 0.02), "#15171f", 0, 0, 0);
    piece(b, new THREE.BoxGeometry(2.9, 0.22, 0.12), "#2b2f3d", 0.7, 0.64, -1.15);
    piece(b, new THREE.BoxGeometry(0.1, 1.5, 0.1), "#2b2f3d", -0.62, -0.08, -1.1);
    piece(b, new THREE.BoxGeometry(0.1, 1.5, 0.1), "#2b2f3d", 2.0, -0.08, -1.1);
    for (const x of [-0.66, 2.04]) for (const y of [-0.36, 0.68]) piece(b, new THREE.BoxGeometry(0.06, 0.07, 11.5), "#2b2f3d", x, y, 4.6);
    piece(b, new THREE.BoxGeometry(0.06, 1.1, 0.06), "#2b2f3d", -0.66, 0.16, 0.4);
    piece(b, new THREE.BoxGeometry(0.2, 0.32, 0.05), "#1a1c26", -1.08, 0.02, -1.0);
    piece(b, new THREE.BoxGeometry(0.16, 0.27, 0.01), "#5b6aa0", -1.08, 0.02, -0.97, true);
    const k = cabines.skate;
    piece(k, new THREE.BoxGeometry(0.22, 0.025, 0.82), "#e4572e", 0, -1.5, -0.12);
    piece(k, new THREE.BoxGeometry(0.2, 0.004, 0.78), "#1a1c26", 0, -1.486, -0.12);
    for (const z of [-0.42, 0.18]) for (const x of [-0.08, 0.08]) piece(k, new THREE.CylinderGeometry(0.03, 0.03, 0.03, 10).rotateZ(Math.PI / 2), "#f2e9d0", x, -1.545, z);
    for (const c of Object.values(cabines)) { c.visible = false; scene.add(c); }
  }
  function montrer(texte) {
    aide.querySelector(".clavier").textContent = texte; aide.classList.remove("cache"); aideMode = true;
    clearTimeout(minuterie); minuterie = setTimeout(() => { aideMode = false; cacherAide(); }, 5000);
  }
  function changerMode(m) {
    if (m === mode || (metro && m !== "pieton")) return;
    mode = m; vit = 0; yaw += regardCote; regardCote = 0; saut = 0; vy = 0;
    for (const [k, c] of Object.entries(cabines)) c.visible = k === mode;
    camera.fov = 70; camera.updateProjectionMatrix();
    montrer(mode === "velo" ? "À vélo : W pour pédaler, S pour freiner, A D pour tourner. P pour descendre." : mode === "bus" ? "Au volant du bus : W pour avancer, S pour freiner, A D pour tourner. P pour descendre." : mode === "skate" ? "En skate : W pour pousser, S pour freiner, A D pour tourner, Espace pour un ollie. P pour descendre." : "À pied : W A S D pour marcher. V pour le vélo, B pour le bus.");
  }
  function conduire(dt, av, la) {
    const m = MODES[mode], max = touches.has("ShiftLeft") || touches.has("ShiftRight") ? m.vite : m.max;
    if (av > 0) vit = vit < 0 ? Math.min(0, vit + m.frein * dt) : Math.min(Math.max(vit, max), vit + m.acc * av * dt);
    else if (av < 0) vit = vit > 0 ? Math.max(0, vit + m.frein * av * dt) : Math.max(-2.5, vit + m.acc * av * dt * 0.6);
    else vit -= Math.sign(vit) * Math.min(Math.abs(vit), (mode === "bus" ? 0.6 : mode === "skate" ? 0.3 : 0.9) * dt);
    if (vit > max) vit = Math.max(max, vit - m.frein * dt);
    yaw -= la * (vit / m.r) * dt;
    const sy = Math.sin(yaw), cy = Math.cos(yaw);
    if (mode === "skate") {
      if (saut === 0 && vy === 0) {
        const f0 = niveau(pos.x - sy * 0.3, pos.z - cy * 0.3), b0 = niveau(pos.x + sy * 0.3, pos.z + cy * 0.3);
        if (f0 != null && b0 != null && Math.abs(f0 - b0) < 1.2) vit -= 9.8 * ((f0 - b0) / 0.6) * dt;
        if (touches.has("Space")) vy = 3.4;
      }
      if (vy || saut) { saut += vy * dt; vy -= 9.8 * dt; if (saut <= 0) { saut = 0; vy = 0; } }
      vit = Math.max(-8, Math.min(12, vit));
    }
    const d = vit * dt;
    const coins = (x, z) => {
      const cx = x + cy * m.decal, cz = z - sy * m.decal, L = [], k = vit >= 0 ? m.avant : -m.arriere;
      for (const s of [-m.cotes, 0, m.cotes]) L.push([cx - sy * k + cy * s, cz - cy * k - sy * s]);
      return L;
    };
    if (d) {
      const nx = pos.x - sy * d, nz = pos.z - cy * d, avant = coins(pos.x, pos.z), apres = coins(nx, nz);
      if (apres.every(([x, z], i) => ok(x, z) || !ok(avant[i][0], avant[i][1])) && niveau(nx, nz) !== null) { pos.x = nx; pos.z = nz; pas += Math.abs(d) * 1.2; pied = niveau(pos.x, pos.z) ?? pied; }
      else vit = 0;
    }
    guidon.rotation.y = -la * 0.35 * Math.min(1, 2 / (Math.abs(vit) + 0.5));
    volant.rotation.z = la * 1.4;
    const f = 70 + Math.min(9, Math.abs(vit) * 0.45);
    if (Math.abs(camera.fov - f) > 0.05) { camera.fov = f; camera.updateProjectionMatrix(); }
    camera.position.set(pos.x, pied + saut + m.oeil + (lent || mode !== "velo" ? 0 : Math.sin(pas) * 0.015), pos.z);
    camera.rotation.set(pitch, yaw + regardCote, 0);
    const c = cabines[mode]; c.position.copy(camera.position); c.rotation.set(0, yaw, 0);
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
    if (abord) {
      const p = poseBus(abord), a = Math.atan2(-p.uz, p.ux), sx = -1.0, sz = 0.72;
      IB.position.set(p.x, 0, p.z); IB.rotation.set(0, a, 0);
      camera.position.set(p.x + p.ux * sx - p.uz * sz, 1.72 + Math.sin(temps * 3.1) * 0.006, p.z + p.uz * sx + p.ux * sz);
      camera.rotation.set(pitch, Math.atan2(-p.ux, -p.uz) + regardCote, 0);
      pos.set(camera.position.x, 0, camera.position.z);
      return;
    }
    if (mode !== "pieton") { conduire(dt, av, la); return; }
    const v = (touches.has("ShiftLeft") || touches.has("ShiftRight") ? 13 : 4.6) * dt, sy = Math.sin(yaw), cy = Math.cos(yaw);
    const dx = (-sy * av + cy * la) * v, dz = (-cy * av - sy * la) * v;
    if (metro) {
      const nx = pos.x + dx, nz = pos.z + dz, bz = WG.LZ - 0.5;
      if (Math.abs(nz) > bz && WG.portes.some((p) => Math.abs(nx - p) < WG.PW - 0.15)) { sortirMetro(); return; }
      pos.x = Math.max(-WG.LX + 0.4, Math.min(WG.LX - 0.4, nx)); pos.z = Math.max(-bz, Math.min(bz, nz));
      if (dx || dz) pas += Math.hypot(dx, dz) * 1.9;
      camera.position.set(pos.x, WG.MY + OEIL + balance + (lent ? 0 : Math.sin(pas) * 0.03), pos.z);
      camera.rotation.set(pitch, yaw, 0);
      return;
    }
    if (dx || dz) {
      if (ok(pos.x + dx, pos.z + dz)) { pos.x += dx; pos.z += dz; }
      else if (ok(pos.x + dx, pos.z)) pos.x += dx;
      else if (ok(pos.x, pos.z + dz)) pos.z += dz;
      pas += Math.hypot(dx, dz) * 1.9;
      pied = niveau(pos.x, pos.z) ?? pied;
    }
    camera.position.set(pos.x, pied + OEIL + (lent ? 0 : Math.sin(pas) * 0.045), pos.z);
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
    CIEL.lune.lookAt(camera.position);
    if (HQ) { lune.target.position.set(Math.round(pos.x / 4) * 4, 0, Math.round(pos.z / 4) * 4); lune.position.copy(lune.target.position).addScaledVector(CIEL.dir, 300); }
    if (flocons && temps - majLampes > 0.4) {
      majLampes = temps;
      const proches = M.lampes.map((l) => [(l[0] - pos.x) ** 2 + (l[2] - pos.z) ** 2, l]).filter((e) => e[0] < 900).sort((a, b) => a[0] - b[0]).slice(0, 8);
      flocons.uniforms.lampes.value.forEach((v, i) => (proches[i] ? v.set(proches[i][1][0], proches[i][1][1], proches[i][1][2]) : v.set(0, -999, 0)));
    }
    for (const p of flaneurs) {
      if (p.pause > 0) { p.pause -= dt; continue; }
      p.d += p.v * dt; p.f += dt * 6; if (p.d < dMin || p.d > dMax) { p.v = -p.v; p.d = Math.max(dMin, Math.min(dMax, p.d)); }
      if (Math.abs(p.dec) > 3 && Math.random() < dt * 0.05) p.pause = 3 + Math.random() * 5;
    }
    if (V) for (const k of skateurs) { k.s += k.v * dt; k.f += dt * 2; if (k.s < V.P0 + 2.2 || k.s > V.P1 - 2.2) { k.v = -k.v; k.s = Math.max(V.P0 + 2.2, Math.min(V.P1 - 2.2, k.s)); } }
    if (flocons) { flocons.objet.visible = !metro && !abord; if (flocons.poudre) flocons.poudre.visible = !metro && !abord; }
    if (metro) { balance = WG.animer(dt); clacs += dt; if (clacs > 0.9) { clacs = 0; SON.clac(); setTimeout(() => SON.clac(), 140); } }
    if (Math.floor(pas / Math.PI) !== dernierPas) { dernierPas = Math.floor(pas / Math.PI); if (mode === "pieton") SON.pas(); }
    if (temps > prochaineCloche) {
      prochaineCloche = temps + 40 + Math.random() * 40;
      const eg = (S.etat().D.places.eglises || []).map((e) => Math.hypot(e[0] - pos.x, e[1] - pos.z)).sort((a, b) => a - b)[0];
      if (eg !== undefined && !metro) SON.cloche(Math.max(0, 1 - eg / 600));
    }
    else if (M.porteMetro && mode === "pieton" && pied < 0.5 && Math.hypot(pos.x - M.porteMetro.x, pos.z - M.porteMetro.z) < 1.1) entrerMetro();
    busProche = null;
    if (mode === "pieton" && !metro && !abord) for (const v of E.bus) { const p = poseBus(v), dx = pos.x - p.x, dz = pos.z - p.z, al = dx * p.ux + dz * p.uz, lat = -dx * p.uz + dz * p.ux; if (Math.abs(al) < 6.8 && Math.abs(lat) < 3.2) { busProche = v; break; } }
    const zs = mode === "pieton" && !metro && !abord && zoneSkate(), txt = zs ? "Appuie sur S 3 fois pour faire du skate" : busProche ? "Appuie sur M pour monter dans l'autobus" : "";
    inviteVu = zs;
    if (txt !== texteInvite) { texteInvite = txt; if (txt) invite.textContent = txt; invite.hidden = !txt; }
    remplir();
    for (const m of horloges) m.uniforms.temps.value = temps;
    if (flocons) { flocons.uniforms.temps.value += dt; flocons.uniforms.cam.value.copy(camera.position); }
    const L2 = (LOIN + TUILE) ** 2;
    let budget = 1;
    const RD = HQ ? 290 : 190;
    for (const g of M.groupes) {
      const d2 = (g.userData.cx - pos.x) ** 2 + (g.userData.cz - pos.z) ** 2, u = g.userData;
      g.visible = !metro && d2 < L2;
      if (!metro && d2 < RD * RD && u.det === undefined && budget > 0) { budget--; u.det = M.detailler(u.t); if (u.det) g.add(u.det); }
      else if (d2 > (RD + 160) ** 2 && u.det !== undefined) { if (u.det) { g.remove(u.det); u.det.traverse((o) => o.geometry && o.geometry.dispose()); } u.det = undefined; }
    }
    P.rendre(scene, camera, temps);
    if (brut > 0 && brut < 0.4) {
      if (brut > 0.028) { lentes++; rapides = 0; } else if (brut < 0.0175) { rapides++; lentes = 0; }
      if (lentes > 40 && ratio > 0.6) { ratio = Math.max(0.6, ratio - 0.25); lentes = 0; taille(); }
      if (rapides > 240 && ratio < Math.min(1.5, devicePixelRatio || 1)) { ratio = Math.min(1.5, ratio + 0.25); rapides = 0; taille(); }
    }
  }

  const clavier = (e) => {
    if (!actif) return;
    if (e.key === "Escape") { e.preventDefault(); if (document.pointerLockElement !== canvas) quitter(); return; }
    if (e.code === "KeyS" && e.type === "keydown" && !e.repeat && inviteVu) {
      const t = performance.now();
      coupsS = coupsS.filter((c) => t - c < 1500); coupsS.push(t);
      if (coupsS.length >= 3) { coupsS = []; changerMode("skate"); }
    }
    if (e.code === "Space" && actif) { e.preventDefault(); if (e.type === "keydown") touches.add("Space"); else touches.delete("Space"); return; }
    if (e.code === "KeyM" && e.type === "keydown" && !e.repeat && busProche && !abord) { e.preventDefault(); monterBus(busProche); return; }
    if (e.code === "KeyP" && e.type === "keydown" && abord) { e.preventDefault(); descendreBus(); return; }
    if (abord && ["KeyV", "KeyB"].includes(e.code)) return;
    const choix = { KeyV: "velo", KeyB: "bus", KeyP: "pieton" }[e.code];
    if (choix) { e.preventDefault(); if (e.type === "keydown" && !e.repeat) changerMode(choix); return; }
    if (["KeyW", "KeyA", "KeyS", "KeyD", "KeyQ", "KeyE", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "ShiftLeft", "ShiftRight"].includes(e.code)) {
      e.preventDefault();
      if (e.type === "keydown") { touches.add(e.code); if (!aideMode) cacherAide(); } else touches.delete(e.code);
    }
  };
  addEventListener("keydown", clavier);
  addEventListener("keyup", clavier);
  addEventListener("blur", () => touches.clear());
  canvas.addEventListener("pointerdown", (e) => { if (regard.id !== null || document.pointerLockElement === canvas) return; regard.id = e.pointerId; regard.x = e.clientX; regard.y = e.clientY; canvas.setPointerCapture(e.pointerId); canvas.classList.add("tire"); cacherAide(); });
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerId !== regard.id) return;
    const k = e.pointerType === "touch" ? 0.0065 : 0.0042;
    tourner((e.clientX - regard.x) * k); pitch = Math.max(-1.35, Math.min(1.35, pitch + (e.clientY - regard.y) * k));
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
  const verrou = document.getElementById("verrou");
  if (!canvas.requestPointerLock) verrou.hidden = true;
  verrou.addEventListener("click", () => { if (document.pointerLockElement === canvas) document.exitPointerLock(); else { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } });
  document.addEventListener("pointerlockchange", () => {
    const v = document.pointerLockElement === canvas;
    verrou.setAttribute("aria-pressed", v); verrou.textContent = v ? "Échap pour libérer la souris" : "Mode jeu";
    canvas.classList.toggle("verrouille", v); regard.id = null; canvas.classList.remove("tire");
    if (v) cacherAide();
  });
  addEventListener("mousemove", (e) => {
    if (!actif || document.pointerLockElement !== canvas) return;
    tourner(-e.movementX * 0.0024); pitch = Math.max(-1.35, Math.min(1.35, pitch - e.movementY * 0.0024));
  });

  let minuterie = 0;
  const TEXTE_AIDE = aide.querySelector(".clavier").textContent;
  function cacherAide() { clearTimeout(minuterie); aide.classList.add("cache"); }

  function quitter() {
    if (!actif) return;
    actif = false; cancelAnimationFrame(raf); touches.clear(); SON.arreter();
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    canvas.hidden = true; ui.hidden = true;
    if (metro) sortirMetro();
    if (abord) descendreBus();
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
      pos.set(bx, 0, bz); yaw = 0; pitch = -0.04; pied = 0; pied = niveau(bx, bz) ?? 0;
      changerMode("pieton"); aideMode = false; aide.querySelector(".clavier").textContent = TEXTE_AIDE;
      canvas.hidden = false; ui.hidden = false; taille();
      aide.classList.remove("cache"); clearTimeout(minuterie); minuterie = setTimeout(cacherAide, 7000);
      actif = true; avant = performance.now(); raf = requestAnimationFrame(image); SON.demarrer();
      canvas.focus({ preventScroll: true });
    },
    quitter,
  };
}
