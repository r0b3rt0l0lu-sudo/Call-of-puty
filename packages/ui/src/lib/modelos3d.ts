// Los 35 objetos, modelados en código. `h` = parte hueca que se llena de líquido; `s` = piezas macizas (tapas, asas, tallos…).
// Unidades: el objeto cabe en un cubo de -1 a 1. `yaw` = giro de reposo para enseñar el volumen.
import { BoxGeometry, BufferAttribute, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, ConeGeometry, ExtrudeGeometry, LatheGeometry, Matrix4, Euler, Path, Quaternion, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { SHAPES } from "./siluetas";

type G = BufferGeometry;
type V3 = [number, number, number];
export type Modelo = { h: G; s: G | null; y0: number; y1: number; yaw: number; arena?: boolean };
const HP = Math.PI / 2;

/** Coloca una pieza: posición, giro (radianes) y escala. */
const at = (g: G, p: V3, r: V3 = [0, 0, 0], k: V3 = [1, 1, 1]) => g.applyMatrix4(new Matrix4().compose(new Vector3(...p), new Quaternion().setFromEuler(new Euler(...r)), new Vector3(...k)));
const box = (w: number, h: number, d: number, r = 0.08) => new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const sph = (r = 1) => new SphereGeometry(r, 40, 28);
const tor = (R: number, r: number, arc = Math.PI * 2) => new TorusGeometry(R, r, 16, 56, arc);
const cap = (r: number, l: number) => new CapsuleGeometry(r, l, 8, 20);
const tube = (p: V3[], r: number) => { const v = p.map((x) => new Vector3(...x)), c = new CatmullRomCurve3(v); return mergeGeometries([new TubeGeometry(c, 40, r, 14).toNonIndexed(), ...[v[0], v[v.length - 1]].map((e) => sph(r).translate(e.x, e.y, e.z).toNonIndexed())]); };
/** Perfil [radio, altura] girado sobre el eje Y, con las esquinas redondeadas. */
const lat = (pts: [number, number][], r = 0.08) => {
  const out: Vector2[] = [], v = pts.map(([x, y]) => new Vector2(x, y));
  v.forEach((p, i) => {
    if (!i || i === v.length - 1) return void out.push(p);
    const a = v[i - 1], b = v[i + 1], ka = Math.min(r, a.distanceTo(p) / 2), kb = Math.min(r, b.distanceTo(p) / 2), A = p.clone().lerp(a, ka / a.distanceTo(p)), B = p.clone().lerp(b, kb / b.distanceTo(p));
    for (let t = 0; t <= 1.001; t += 0.125) out.push(A.clone().multiplyScalar((1 - t) ** 2).addScaledVector(p, 2 * t * (1 - t)).addScaledVector(B, t * t));
  });
  return new LatheGeometry(out, 56);
};
const cyl = (r: number, h: number, b = 0.05) => lat([[0, -h / 2], [r, -h / 2], [r, h / 2], [0, h / 2]], b);
/** Trazado SVG absoluto (M L H V C Q Z) del lienzo de 100×100 a una forma de three. */
const path = (d: string) => {
  const s = new Shape(), X = (n: number) => (n - 50) / 45, Y = (n: number) => (50 - n) / 45; let cx = 0, cy = 0;
  for (const [, c, a] of d.matchAll(/([MLHVCQZ])([^MLHVCQZ]*)/g)) {
    const n = (a.match(/-?[\d.]+/g) ?? []).map(Number);
    if (c === "M") s.moveTo(X((cx = n[0])), Y((cy = n[1])));
    else if (c === "H") s.lineTo(X((cx = n[0])), Y(cy));
    else if (c === "V") s.lineTo(X(cx), Y((cy = n[0])));
    else if (c === "L") for (let i = 0; i < n.length; i += 2) s.lineTo(X((cx = n[i])), Y((cy = n[i + 1])));
    else if (c === "Q") s.quadraticCurveTo(X(n[0]), Y(n[1]), X((cx = n[2])), Y((cy = n[3])));
    else if (c === "C") for (let i = 0; i < n.length; i += 6) s.bezierCurveTo(X(n[i]), Y(n[i + 1]), X(n[i + 2]), Y(n[i + 3]), X((cx = n[i + 4])), Y((cy = n[i + 5])));
  }
  return s;
};
/** Extrusión con canto redondeado: `b` grande la infla como un globo. */
const ext = (s: Shape, d: number, b: number) => { const g = new ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 8, curveSegments: 28 }); g.translate(0, 0, -Math.max(0.001, d - 2 * b) / 2); return toCreasedNormals(g, 0.7); };
/** Forma con grosor `2h` y bordes redondeados `r`, por campo de distancias (surface nets). A diferencia de `ext`, no se rompe en las puntas (llama, luna, corazón…). */
const infla = (s: Shape, h: number, r: number) => {
  const pts = s.getPoints(24), N = 84, NZ = 26, L = 1.16, dx = (2 * L) / (N - 1), Z = h + 0.08, dz = (2 * Z) / (NZ - 1), D = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = -L + i * dx, y = -L + j * dx; let m = 1e9, dentro = false;
    for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) { const A = pts[a], B = pts[b], ex = B.x - A.x, ey = B.y - A.y, wx = x - A.x, wy = y - A.y, k = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey || 1))), ux = wx - ex * k, uy = wy - ey * k; m = Math.min(m, ux * ux + uy * uy); if (A.y > y !== B.y > y && x < ((B.x - A.x) * (y - A.y)) / (B.y - A.y) + A.x) dentro = !dentro; }
    D[j * N + i] = Math.sqrt(m) * (dentro ? -1 : 1);
  }
  const d2 = (x: number, y: number) => { const u = Math.max(0, Math.min(N - 1.001, (x + L) / dx)), v = Math.max(0, Math.min(N - 1.001, (y + L) / dx)), i = u | 0, j = v | 0, f = u - i, g = v - j; return (D[j * N + i] * (1 - f) + D[j * N + i + 1] * f) * (1 - g) + (D[(j + 1) * N + i] * (1 - f) + D[(j + 1) * N + i + 1] * f) * g; };
  const F = (d: number, z: number) => { const a = d + r, b = Math.abs(z) - h + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }, f = (x: number, y: number, z: number) => F(d2(x, y), z);
  const V = new Float32Array(N * N * NZ), id = new Int32Array(N * N * NZ).fill(-1), at3 = (i: number, j: number, k: number) => (k * N + j) * N + i, pos: number[] = [], nor: number[] = [], tri: number[] = [];
  for (let k = 0; k < NZ; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) V[at3(i, j, k)] = F(D[j * N + i], -Z + k * dz);
  for (let k = 0; k < NZ - 1; k++) for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
    let n = 0, sx = 0, sy = 0, sz = 0;
    for (let e = 0; e < 12; e++) { const ax = e >> 2, p = e & 1, q = (e >> 1) & 1, a = ax === 0 ? [0, p, q] : ax === 1 ? [p, 0, q] : [p, q, 0], b = [...a]; b[ax] = 1; const va = V[at3(i + a[0], j + a[1], k + a[2])], vb = V[at3(i + b[0], j + b[1], k + b[2])]; if (va < 0 === vb < 0) continue; const w = va / (va - vb); sx += a[0] + (b[0] - a[0]) * w; sy += a[1] + (b[1] - a[1]) * w; sz += a[2] + (b[2] - a[2]) * w; n++; }
    if (!n) continue; const x = -L + (i + sx / n) * dx, y = -L + (j + sy / n) * dx, z = -Z + (k + sz / n) * dz, e = 0.02, g = new Vector3(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize();
    id[at3(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(g.x, g.y, g.z);
  }
  const S = [1, N, N * N];
  for (let k = 1; k < NZ - 1; k++) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) for (let a = 0; a < 3; a++) {
    const o = at3(i, j, k), va = V[o], vb = V[o + S[a]]; if (va < 0 === vb < 0) continue; const u = S[(a + 1) % 3], v = S[(a + 2) % 3], q = [id[o - u - v], id[o - v], id[o], id[o - u]]; if (va >= 0) q.reverse(); tri.push(q[0], q[1], q[2], q[0], q[2], q[3]);
  }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3)); g.setIndex(tri); return g;
};
const sil = (k: string, d: number, b: number) => ext(path(SHAPES[k].d), d, b);
const rrect = (w: number, h: number, r: number) => { const s = new Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
const X90: V3 = [HP, 0, 0], Z90: V3 = [0, 0, HP];

const M: Record<string, () => { h: G[]; s?: G[]; yaw?: number; arena?: boolean }> = {
  pesa: () => ({ yaw: -0.6, h: [-1, 1].flatMap((k) => [at(cyl(0.62, 0.26, 0.09), [k * 0.52, 0, 0], Z90), at(cyl(0.45, 0.2, 0.08), [k * 0.78, 0, 0], Z90)]), s: [at(cap(0.115, 1.85), [0, 0, 0], Z90), ...[-0.18, -0.09, 0, 0.09, 0.18].map((x) => at(tor(0.115, 0.018), [x, 0, 0], [0, HP, 0]))] }),
  vaso: () => ({ h: [lat([[0, -0.92], [0.5, -0.92], [0.7, 0.86], [0, 0.86]], 0.1)], s: [at(tor(0.69, 0.035), [0, 0.86, 0], X90), at(cyl(0.53, 0.09, 0.04), [0, -0.93, 0]), tube([[0.1, -0.5, 0.1], [0.3, 0.7, 0], [0.36, 0.98, -0.05], [0.66, 1.06, -0.05]], 0.05)] }),
  reloj: () => ({ arena: true, h: [lat([[0, -0.8], [0.56, -0.8], [0.58, -0.42], [0.08, 0], [0.58, 0.42], [0.56, 0.8], [0, 0.8]], 0.26)], s: [...[-1, 1].map((k) => at(cyl(0.72, 0.15, 0.06), [0, k * 0.88, 0])), ...[0.5, 2.6, 4.7].map((a) => at(cap(0.045, 1.6), [Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62]))] }),
  libro: () => ({ yaw: -0.65, h: [at(box(1.3, 1.75, 0.46, 0.07), [0, 0, 0])], s: [at(box(1.2, 1.6, 0.3, 0.02), [0.1, 0, 0]), at(box(0.62, 0.07, 0.03, 0.01), [0.05, 0.45, 0.235]), at(box(0.42, 0.07, 0.03, 0.01), [-0.05, 0.27, 0.235]), at(box(0.13, 0.42, 0.03, 0.01), [0.38, -0.94, 0.02])] }),
  bocadillo: () => ({ h: [infla(path("M30 14H70C84 14 92 22 92 34V46C92 58 84 66 70 66H50L28 88V66C16 65 8 58 8 46V34C8 22 16 14 30 14Z"), 0.27, 0.2)], s: [-0.42, 0, 0.42].map((x) => at(sph(0.115), [x, 0.22, 0.27])) }),
  hoja: () => ({ yaw: -0.45, h: [at(sil("hoja", 0.42, 0.2), [0, 0.08, 0], [0, 0, -0.35])], s: [tube([[-0.5, -1.02, 0], [-0.24, -0.62, 0.1], [0.1, 0.02, 0.21], [0.24, 0.55, 0.16]], 0.045), tube([[-0.02, -0.2, 0.18], [0.24, -0.2, 0.17]], 0.03), tube([[0.12, 0.08, 0.21], [-0.12, 0.26, 0.17]], 0.03)] }),
  luna: () => { const s = new Shape(); s.absarc(-0.08, 0, 0.9, 0.95, -0.75 + Math.PI * 2, false); s.absarc(0.34, 0.1, 0.68, -1.25, 1.35, true); return { h: [infla(s, 0.27, 0.24)], s: [at(sil("estrella", 0.2, 0.05), [0.5, 0.18, 0.05], [0, 0, 0.2], [0.27, 0.27, 1]), at(sph(0.07), [0.88, 0.62, 0])] }; },
  llama: () => ({ h: [infla(path("M50 4C66 26 80 40 80 62C80 80 67 94 50 94C33 94 20 80 20 62C20 49 28 40 34 28C38 36 42 40 46 42C49 30 50 18 50 4Z"), 0.3, 0.28)], s: [at(ext(path("M50 90C40 90 33 83 33 74C33 64 44 58 48 46C56 56 67 63 67 74C67 83 60 90 50 90Z"), 0.2, 0.08), [0, 0.02, 0.26])] }),
  sol: () => ({ h: [sph(0.58)], s: Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return at(cap(0.075, 0.16), [Math.cos(a) * 0.88, Math.sin(a) * 0.88, 0], [0, 0, a + HP]); }) }),
  crono: () => ({ yaw: -0.5, h: [at(cyl(0.78, 0.4, 0.08), [0, -0.12, 0], X90)], s: [at(tor(0.77, 0.065), [0, -0.12, 0.17]), at(cyl(0.12, 0.2, 0.03), [0, 0.76, 0]), at(cyl(0.2, 0.13, 0.05), [0, 0.92, 0]), at(cyl(0.09, 0.2, 0.03), [0.62, 0.52, 0], [0, 0, -0.78]), at(cap(0.045, 0.42), [0.14, 0.06, 0.24], [0, 0, -0.65]), at(sph(0.09), [0, -0.12, 0.24]), ...[0, 1, 2, 3].map((i) => at(box(0.05, 0.13, 0.04, 0.015), [Math.sin(i * HP) * 0.58, -0.12 + Math.cos(i * HP) * 0.58, 0.21], [0, 0, -i * HP]))] }),
  diana: () => ({ yaw: -0.55, h: [at(cyl(0.9, 0.34, 0.08), [0, 0, 0], X90)], s: [at(tor(0.6, 0.05), [0, 0, 0.17]), at(tor(0.32, 0.05), [0, 0, 0.17]), at(sph(0.13), [0, 0, 0.17]), tube([[0.02, 0.02, 0.2], [0.78, 0.62, 0.62]], 0.045), ...[0, 1, 2].map((i) => at(box(0.02, 0.2, 0.26, 0.01), [0.76, 0.6, 0.6], [-0.75, 0.85, (i * Math.PI) / 3]))] }),
  calendario: () => ({ yaw: -0.5, h: [at(box(1.6, 1.4, 0.42, 0.12), [0, -0.16, 0])], s: [at(box(1.66, 0.4, 0.48, 0.12), [0, 0.5, 0]), ...[-0.42, 0.42].map((x) => at(cap(0.065, 0.26), [x, 0.76, 0.05])), ...[[-0.45, -0.02], [0, -0.02], [0.45, -0.02], [-0.45, -0.45], [0, -0.45]].map(([x, y]) => at(box(0.2, 0.2, 0.05, 0.02), [x, y, 0.21]))] }),
  manzana: () => ({ h: [lat([[0, -0.72], [0.2, -0.88], [0.62, -0.72], [0.86, -0.1], [0.8, 0.45], [0.42, 0.68], [0.12, 0.6], [0, 0.42]], 0.4)], s: [tube([[0, 0.45, 0], [0.04, 0.78, 0], [0.16, 1.02, 0]], 0.055), at(sil("hoja", 0.14, 0.06), [0.42, 0.88, 0], [0, 0.3, -1.1], [0.36, 0.36, 1])] }),
  zapatilla: () => ({ yaw: -0.4, h: [infla(path("M10 70V52C10 44 14 36 14 28C22 32 32 32 38 26C48 38 60 46 76 50C88 53 93 60 93 70Z"), 0.36, 0.22)], s: [at(ext(rrect(1.95, 0.24, 0.11), 0.8, 0.06), [0.02, -0.52, 0]), ...[[0.0, 0.3], [0.17, 0.16], [0.36, 0.05]].map(([x, y]) => at(cap(0.035, 0.42), [x, y, 0], [HP, 0, 0.0]))] }),
  cama: () => ({ yaw: -0.6, h: [at(box(1.8, 0.42, 1.05, 0.14), [0.02, -0.12, 0])], s: [at(box(0.14, 1.2, 1.14, 0.06), [-0.92, 0.06, 0]), at(box(0.12, 0.62, 1.14, 0.05), [0.94, -0.28, 0]), at(box(1.8, 0.16, 1.08, 0.04), [0, -0.4, 0]), at(sph(1), [-0.58, 0.2, 0], [0, 0, 0.1], [0.27, 0.15, 0.4])] }),
  hucha: () => ({ yaw: -0.6, h: [at(sph(1), [0, 0, 0], [0, 0, 0], [0.86, 0.68, 0.66])], s: [at(cyl(0.24, 0.24, 0.06), [0.88, -0.04, 0], Z90), ...[-0.5, 0.5].flatMap((x) => [-0.3, 0.3].map((z) => at(cyl(0.14, 0.36, 0.05), [x, -0.66, z]))), ...[-0.28, 0.28].map((z) => at(new ConeGeometry(0.17, 0.32, 24), [0.48, 0.62, z], [z, 0, -0.5])), at(cyl(0.27, 0.07, 0.025), [-0.08, 0.86, 0], X90), tube([[-0.84, 0.05, 0], [-1, 0.16, 0.06], [-0.98, 0.3, -0.04]], 0.045)] }),
  lapiz: () => { const r: V3 = [0, 0, -0.62], u = (y: number): V3 => [Math.sin(0.62) * y, Math.cos(0.62) * y, 0]; return { h: [at(cyl(0.26, 1.2, 0.04), u(0.12), r)], s: [at(lat([[0, -1.02], [0.05, -0.98], [0.26, -0.48], [0, -0.48]], 0.03), [0, 0, 0], r), at(cyl(0.275, 0.16, 0.03), u(0.78), r), at(cyl(0.24, 0.24, 0.1), u(0.95), r)] }; },
  nota: () => ({ h: [at(sph(1), [-0.52, -0.62, 0], [0, 0, 0.35], [0.36, 0.27, 0.27]), at(sph(1), [0.5, -0.46, 0], [0, 0, 0.35], [0.36, 0.27, 0.27]), at(box(1.16, 0.3, 0.24, 0.08), [0.29, 0.72, 0], [0, 0, 0.16])], s: [at(cap(0.08, 1.2), [-0.23, 0.02, 0]), at(cap(0.08, 1.2), [0.79, 0.18, 0])] }),
  movil: () => ({ yaw: -0.55, h: [box(1.05, 1.9, 0.26, 0.12)], s: [at(box(0.36, 0.075, 0.04, 0.02), [0, 0.78, 0.125]), at(box(0.4, 0.045, 0.03, 0.015), [0, -0.82, 0.125]), at(box(0.05, 0.3, 0.1, 0.02), [0.535, 0.35, 0]), at(box(0.72, 0.12, 0.03, 0.015), [0, 0.42, 0.125]), at(box(0.72, 0.12, 0.03, 0.015), [0, 0.2, 0.125])] }),
  bici: () => ({ yaw: -0.35, h: [-0.58, 0.58].map((x) => at(tor(0.4, 0.105), [x, -0.3, 0])), s: [tube([[-0.58, -0.3, 0], [-0.24, 0.3, 0]], 0.05), tube([[-0.24, 0.3, 0], [0.38, 0.3, 0]], 0.05), tube([[-0.28, 0.42, 0], [0.02, -0.32, 0]], 0.05), tube([[0.02, -0.32, 0], [0.38, 0.3, 0]], 0.05), tube([[-0.58, -0.3, 0], [0.02, -0.32, 0]], 0.05), tube([[0.58, -0.3, 0], [0.34, 0.55, 0]], 0.05), at(cap(0.045, 0.5), [0.34, 0.58, 0], X90), at(box(0.38, 0.09, 0.2, 0.04), [-0.3, 0.47, 0]), at(sph(0.1), [0.02, -0.32, 0])] }),
  maceta: () => ({ h: [lat([[0, -0.95], [0.42, -0.95], [0.6, -0.1], [0, -0.1]], 0.07)], s: [at(cyl(0.68, 0.2, 0.06), [0, -0.1, 0]), tube([[0, 0, 0], [0.02, 0.4, 0], [0, 0.6, 0]], 0.045), at(sil("hoja", 0.16, 0.07), [-0.4, 0.42, 0.05], [0, 0.4, 0.95], [0.5, 0.5, 1]), at(sil("hoja", 0.16, 0.07), [0.4, 0.52, 0.05], [0, -0.4, -0.85], [0.5, 0.5, 1]), at(sil("hoja", 0.16, 0.07), [0, 0.78, -0.05], [0, 0, 0.08], [0.42, 0.42, 1])] }),
  corazon: () => ({ yaw: -0.45, h: [infla(path("M50 90C26 70 8 54 8 34C8 20 19 11 31 11C40 11 47 16 50 24C53 16 60 11 69 11C81 11 92 20 92 34C92 54 74 70 50 90Z"), 0.38, 0.38)] }),
  telefono: () => ({ h: [tube([[-0.62, 0.62, 0], [-0.56, 0.05, 0], [-0.05, -0.56, 0], [0.62, -0.62, 0]], 0.19), at(box(0.52, 0.36, 0.5, 0.13), [-0.45, 0.7, 0], [0, 0, -0.75]), at(box(0.52, 0.36, 0.5, 0.13), [0.7, -0.45, 0], [0, 0, -0.75])], s: [0.42, 0.66, 0.9].map((r) => at(tor(r, 0.04, 1.1), [0.02, 0.02, 0], [0, 0, 0.24])) }),
  olla: () => ({ h: [at(cyl(0.72, 0.85, 0.12), [0, -0.36, 0])], s: [at(tor(0.73, 0.05), [0, 0.06, 0], X90), at(lat([[0, 0.1], [0.72, 0.1], [0.6, 0.26], [0, 0.4]], 0.14), [0, 0, 0]), at(sph(0.12), [0, 0.5, 0]), ...[-1, 1].map((k) => at(tor(0.16, 0.055), [k * 0.8, -0.14, 0], [HP, 0, 0]))] }),
  diente: () => ({ yaw: -0.4, h: [infla(path("M30 9C17 9 11 21 14 37C16 51 23 59 25 75C27 92 36 95 41 82L46 66C48 61 52 61 54 66L59 82C64 95 73 92 75 75C77 59 84 51 86 37C89 21 83 9 70 9C62 9 58 14 50 14C42 14 38 9 30 9Z"), 0.32, 0.3)] }),
  gota: () => ({ h: [lat([[0, -0.86], [0.42, -0.82], [0.68, -0.4], [0.56, 0.1], [0.16, 0.72], [0, 1]], 0.3)] }),
  huella: () => ({ yaw: -0.3, h: [at(sph(1), [0, -0.38, 0], [0, 0, 0], [0.56, 0.46, 0.26]), at(sph(1), [-0.66, 0.1, 0], [0, 0, 0.35], [0.2, 0.27, 0.19]), at(sph(1), [-0.25, 0.48, 0], [0, 0, 0.1], [0.21, 0.29, 0.19]), at(sph(1), [0.25, 0.48, 0], [0, 0, -0.1], [0.21, 0.29, 0.19]), at(sph(1), [0.66, 0.1, 0], [0, 0, -0.35], [0.2, 0.27, 0.19])] }),
  pastilla: () => ({ h: [at(cap(0.4, 0.95), [0, 0, 0], [0, 0, -0.75])], s: [at(cyl(0.425, 0.16, 0.03), [0, 0, 0], [0, 0, -0.75])] }),
  billete: () => ({ yaw: -0.5, h: [at(box(1.9, 1.05, 0.3, 0.07), [0, 0, 0])], s: [at(tor(0.3, 0.045), [0, 0, 0.15]), at(cyl(0.17, 0.1, 0.03), [0, 0, 0.14], X90), ...[-0.68, 0.68].map((x) => at(box(0.24, 0.07, 0.05, 0.02), [x, x > 0 ? 0.32 : -0.32, 0.145])), at(box(0.36, 1.1, 0.34, 0.05), [-1, 0, 0], [0, 0, 0], [0.3, 1, 1])] }),
  portatil: () => ({ yaw: -0.5, h: [at(box(1.7, 1.15, 0.16, 0.08), [0, 0.22, -0.32], [-0.22, 0, 0])], s: [at(box(1.86, 0.13, 1.15, 0.06), [0, -0.46, 0.26]), at(box(0.5, 0.03, 0.26, 0.01), [0, -0.39, 0.62]), ...[-0.05, 0.12, 0.29].map((z) => at(box(1.5, 0.035, 0.1, 0.015), [0, -0.39, z]))] }),
  auriculares: () => ({ yaw: -0.5, h: [-1, 1].map((k) => at(cyl(0.42, 0.34, 0.12), [k * 0.72, -0.36, 0], Z90)), s: [at(tor(0.8, 0.075, Math.PI), [0, 0.02, 0]), at(tor(0.8, 0.11, 1), [0, 0.04, 0], [0, 0, HP - 0.5]), ...[-1, 1].map((k) => at(cyl(0.34, 0.14, 0.06), [k * 0.5, -0.36, 0], Z90)), ...[-1, 1].map((k) => at(cap(0.07, 0.24), [k * 0.8, -0.06, 0]))] }),
  estrella: () => { const s = new Shape(), n = 5; for (let i = 0; i < n * 2; i++) { const a = HP + (i * Math.PI) / n, r = i % 2 ? 0.52 : 1.02; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return { yaw: -0.4, h: [infla(s, 0.32, 0.3)] }; },
  paleta: () => { const s = path("M50 10C26 10 6 28 6 50C6 74 26 92 46 92C55 92 58 85 53 78C48 71 53 65 62 65H72C86 65 94 57 94 45C94 25 74 10 50 10Z"); const o = new Path(); o.absarc(0.32, 0.12, 0.12, 0, Math.PI * 2, true); s.holes.push(o); return { yaw: -0.5, h: [ext(s, 0.3, 0.09)], s: [[-0.55, 0.18, 0.15], [-0.18, 0.55, 0.15], [0.3, 0.56, 0.13], [-0.5, -0.32, 0.16]].map(([x, y, r]) => at(sph(r), [x, y, 0.15], [0, 0, 0], [1, 1, 0.6])) }; },
  maleta: () => ({ yaw: -0.5, h: [at(box(1.8, 1.25, 0.56, 0.14), [0, -0.18, 0])], s: [at(tor(0.3, 0.065, Math.PI), [0, 0.47, 0]), ...[-0.52, 0.52].map((x) => at(box(0.15, 1.29, 0.62, 0.04), [x, -0.18, 0])), at(box(0.28, 0.2, 0.06, 0.02), [0, 0.02, 0.28])] }),
  escoba: () => { const r: V3 = [0, 0, 0.42], u = (y: number): V3 => [-Math.sin(0.42) * y, Math.cos(0.42) * y, 0]; const b = new BoxGeometry(0.62, 0.7, 0.3, 1, 1, 1), p = b.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setXYZ(i, p.getX(i) * 1.7, p.getY(i), p.getZ(i) * 1.25); b.computeVertexNormals(); return { h: [at(b, u(-0.62), r)], s: [at(cap(0.065, 1.2), u(0.45), r), at(box(0.7, 0.18, 0.36, 0.06), u(-0.24), r), ...[-0.28, 0, 0.28].map((x) => at(cap(0.02, 0.4), [u(-0.68)[0] + x, u(-0.68)[1] + x * 0.45, 0.19], [0, 0, 0.42 + x * 0.5]))] }; },
  img: () => ({ yaw: -0.5, h: [box(1.7, 1.7, 0.4, 0.2)] }),
};
const uno = (g: G[]) => mergeGeometries(g.map((x) => { const y = x.index ? x.toNonIndexed() : x; for (const a of Object.keys(y.attributes)) if (a !== "position" && a !== "normal") y.deleteAttribute(a); return y; }));
const hechos = new Map<string, Modelo>();
export function modelo(kind: string): Modelo {
  const k = M[kind] ? kind : "estrella"; let m = hechos.get(k);
  if (!m) { const d = M[k](), h = uno(d.h), s = d.s ? uno(d.s) : null; h.computeBoundingBox(); hechos.set(k, (m = { h, s, y0: h.boundingBox!.min.y, y1: h.boundingBox!.max.y, yaw: d.yaw ?? -0.35, arena: d.arena })); }
  return m;
}
