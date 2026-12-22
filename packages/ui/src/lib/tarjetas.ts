import { BRAND, fromIso, runs, type WeekCard } from "@midia/core";

// Imágenes para redes dibujadas en canvas: nada sale del móvil hasta que el usuario la comparte. Se dibuja en unidades de 1080 px de ancho.
export type Paleta = { id: string; name: string; bg: string; ink: string; s: string; si: string; a: [string, string, string, string]; g?: { l: string[]; luz: [string, number, number, number] } }; // s = superficie oscura, si = texto sobre ella; g = degradado: colores en diagonal y un foco de luz [color, x, y, radio] en fracciones del lienzo
export const PALETAS: Paleta[] = [
  { id: "cobalto", name: "Cobalto, degradado", bg: "#0A3BB0", ink: "#FFFFFF", s: "#050F2B", si: "#FFFFFF", a: ["#FFFFFF", "#8FD0FF", "#FFC98A", "#A9B8FF"], g: { l: ["#040D26", "#0A2F96", "#1560DE"], luz: ["#3D9BFF", 1, -0.02, 0.8] } },
  { id: "hielo", name: "Hielo, degradado", bg: "#D6E9FF", ink: "#07224F", s: "#07224F", si: "#F1F8FF", a: ["#1F6BFF", "#00A6CC", "#FF7A59", "#7FA8FF"], g: { l: ["#F7FBFF", "#D9EAFF", "#A3CBFF"], luz: ["#FFFFFF", 0.1, 0.05, 0.9] } },
  { id: "marea", name: "Marea, degradado", bg: "#075E72", ink: "#EFFFFB", s: "#021A24", si: "#EFFFFB", a: ["#B8FFE9", "#FFD98A", "#6FE3FF", "#FF9E80"], g: { l: ["#02202C", "#065468", "#0A7A80"], luz: ["#1FA7A0", 0.95, 0, 0.7] } },
  { id: "ocaso", name: "Ocaso, degradado", bg: "#6B2857", ink: "#FFF6EC", s: "#120F2E", si: "#FFF6EC", a: ["#FFD08A", "#FFFFFF", "#FF9DAF", "#8FC1FF"], g: { l: ["#101B47", "#6B2857", "#C4473A"], luz: ["#2B4FA8", 0.05, 0, 0.7] } },
  { id: "grafito", name: "Grafito, degradado", bg: "#1C222C", ink: "#F3F6FA", s: "#07090C", si: "#F3F6FA", a: ["#F3F6FA", "#6EA8FF", "#F5C97A", "#A7B4C6"], g: { l: ["#0A0C10", "#1C222C", "#39465A"], luz: ["#5A6C88", 1, 0, 0.7] } },
  { id: "citrico", name: "Cítrico", bg: "#FFD60A", ink: "#10162F", s: "#10162F", si: "#FFF8DC", a: ["#FF4B2B", "#1F75FF", "#FF8AC0", "#00B383"] },
  { id: "medianoche", name: "Medianoche", bg: "#0A0F2C", ink: "#FFF3D6", s: "#1F2A6B", si: "#FFF3D6", a: ["#FFC531", "#FF5D73", "#2FD6C3", "#8FA2FF"] },
  { id: "tomate", name: "Tomate", bg: "#E8341A", ink: "#FFF4E0", s: "#1B1440", si: "#FFF4E0", a: ["#FFC629", "#FF9EC4", "#6FD8FF", "#FFF4E0"] },
  { id: "cancha", name: "Cancha", bg: "#0B5D3B", ink: "#F2FFE0", s: "#052B1B", si: "#F2FFE0", a: ["#D7FF3E", "#FF8FB8", "#FF7A2F", "#8FE3FF"] },
  { id: "chicle", name: "Chicle", bg: "#FF9EC9", ink: "#4A0620", s: "#4A0620", si: "#FFE9F3", a: ["#FF2E4D", "#3D7BFF", "#FFE14A", "#FFFFFF"] },
  { id: "piscina", name: "Piscina", bg: "#00B4EE", ink: "#00182A", s: "#00182A", si: "#E6FCFF", a: ["#FFE14A", "#FF5D4D", "#FFFFFF", "#FF9EC9"] },
];
export type Fuentes = { flex: string; vinilo: string; ciudad: string; mosaico: string };
export type Formato = "historia" | "publicacion";
type Ctx = CanvasRenderingContext2D;
type Caja = { h: number; t: number; b: number }; // alto del lienzo y zona segura para el texto (Instagram tapa los bordes de las historias)
type Dibujo = (c: Ctx, w: WeekCard, p: Paleta & { f: string | CanvasPattern }, f: Fuentes, k: Caja) => void; // p.f = pintura del fondo; los recortes (luna, muescas) la reutilizan y así el degradado encaja
const W = 1080, M = 72, TAU = Math.PI * 2;

const flex = (f: Fuentes, peso: number, ancho = "normal") => (px: number) => `${peso} ${ancho} ${px}px ${f.flex}`;
const una = (fam: string) => (px: number) => `400 ${px}px ${fam}`;
/** Pone la fuente al tamaño pedido o al mayor que quepa en `max`. */
const fit = (c: Ctx, t: string, max: number, px: number, font: (px: number) => string) => { c.font = font(px); const s = Math.min(px, (px * max) / c.measureText(t).width); c.font = font(s); return s; };
const cut = (c: Ctx, t: string, max: number) => { if (c.measureText(t).width <= max) return t; const l = [...t]; while (l.length && c.measureText(l.join("") + "…").width > max) l.pop(); return l.join("").trimEnd() + "…"; };
const txt = (c: Ctx, t: string, x: number, y: number, color: string, al: CanvasTextAlign = "left") => { c.fillStyle = color; c.textAlign = al; c.fillText(t, x, y); };
const disc = (c: Ctx, x: number, y: number, r: number, color: string | CanvasPattern) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const ring = (c: Ctx, x: number, y: number, r: number, color: string, lw: number) => { c.strokeStyle = color; c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); };
const pill = (c: Ctx, x: number, y: number, w: number, h: number, r: number | number[], color: string) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const soft = (hex: string, a: number) => hex + Math.round(a * 255).toString(16).padStart(2, "0");
const letra = (d: string) => fromIso(d).toLocaleDateString("es-ES", { weekday: "narrow" }).toUpperCase();
const fecha = (w: WeekCard) => { const f = (d: string) => fromIso(d).toLocaleDateString("es-ES", { day: "numeric", month: "short" }); const [a, z] = [w.dates[0], w.dates[6]]; return a.slice(0, 7) === z.slice(0, 7) ? `${+a.slice(8)}–${f(z)}` : `${f(a)} – ${f(z)}`; };

/** Nombre de hábito centrado en `cy`: encoge hasta un 20 % antes de cortarse. */
const nombre = (c: Ctx, f: Fuentes, t: string, x: number, cy: number, max: number, px: number, color: string) => { const fo = flex(f, 650, "semi-condensed"); if (fit(c, t, max, px, fo) < px * 0.8) c.font = fo(px * 0.8); c.textBaseline = "middle"; txt(c, cut(c, t, max), x, cy, color); c.textBaseline = "alphabetic"; };
/** Filas nombre + 7 días. Los días seguidos se unen en una sola barra: se ve la racha. */
function filas(c: Ctx, w: WeekCard, f: Fuentes, y: number, rh: number, tinta: string, color: (i: number) => string) {
  const x0 = 400, cw = (W - M - x0) / 7, d = Math.min(cw * 0.86, rh * 0.74);
  w.rows.forEach((r, i) => {
    const cy = y + rh * (i + 0.5); nombre(c, f, r.label, M, cy, x0 - M - 24, Math.min(42, rh * 0.42), tinta); c.textBaseline = "alphabetic";
    runs(r.cells).forEach(([s, n]) => pill(c, x0 + cw * s + (cw - d) / 2, cy - d / 2, cw * (n - 1) + d, d, d / 2, color(i)));
    r.cells.forEach((v, j) => { const cx = x0 + cw * (j + 0.5); if (v === false) ring(c, cx, cy, d * 0.24, soft(tinta, 0.6), 5); else if (v == null) disc(c, cx, cy, 5, soft(tinta, 0.4)); });
  });
}
const altoLeyenda = (w: WeekCard) => Math.ceil(w.rows.length / 2) * 50;
/** Nombres en dos columnas con su color y su cuenta. */
function leyenda(c: Ctx, w: WeekCard, f: Fuentes, y: number, tinta: string, p: Paleta) {
  const cw = (W - 2 * M - 40) / 2;
  w.rows.forEach((r, i) => {
    const x = M + (i % 2) * (cw + 40), cy = y + 25 + Math.floor(i / 2) * 50; c.textBaseline = "middle"; disc(c, x + 12, cy, 12, p.a[i % 4]); ring(c, x + 12, cy, 12, soft(tinta, 0.35), 2);
    c.font = flex(f, 600)(30); txt(c, cut(c, r.label, cw - 130), x + 38, cy + 2, tinta); c.font = flex(f, 800)(30); txt(c, `${r.done}/${r.total}`, x + cw, cy + 2, tinta, "right"); c.textBaseline = "alphabetic";
  });
}
const pie = (c: Ctx, w: WeekCard, f: Fuentes, y: number, tinta: string) => { c.font = flex(f, 800, "expanded")(30); txt(c, BRAND.name, M, y, tinta); c.font = flex(f, 600)(30); txt(c, fecha(w), W - M, y, tinta, "right"); };

const cartel: Dibujo = (c, w, p, f, { h, t, b }) => {
  c.fillStyle = p.f; c.fillRect(0, 0, W, h);
  const n = w.rows.length, rh = Math.min(150, ((b - t) * 0.52) / n), y = b - 90 - rh * n, num = `${w.pct}%`;
  const s = fit(c, num, W - 2 * M + 20, (y - t - 70) / 0.72, flex(f, 1000, "extra-condensed"));
  txt(c, num, M - s * 0.03, y - 60, p.ink); filas(c, w, f, y, rh, p.ink, (i) => p.a[i % 4]); pie(c, w, f, b, p.ink);
};

/** Mínima: una sola línea que sube y baja con los hábitos de cada día. Los días sin datos cortan la línea. */
const pulso: Dibujo = (c, w, p, f, { h, t, b }) => {
  c.fillStyle = p.f; c.fillRect(0, 0, W, h);
  const n = w.rows.length, y0 = t + 480, y1 = b - 240, dx = (W - 2 * M - 40) / 6, v = w.dates.map((_, j) => (w.rows[0].cells[j] == null ? null : w.rows.filter((r) => r.cells[j]).length)), x = (j: number) => M + 20 + dx * j, y = (k: number) => y1 - ((y1 - y0) * k) / n;
  c.font = flex(f, 250)(260); txt(c, `${w.pct}%`, M - 14, t + 190, p.ink); c.font = flex(f, 400)(38); txt(c, "de mis hábitos en 7 días", M, t + 262, p.ink);
  c.lineCap = "round"; c.strokeStyle = p.a[0]; c.lineWidth = 9; c.beginPath();
  v.forEach((k, j) => { if (k == null) return; const q = v[j - 1]; if (j && q != null) c.bezierCurveTo(x(j - 0.5), y(q), x(j - 0.5), y(k), x(j), y(k)); else c.moveTo(x(j), y(k)); }); c.stroke(); c.lineCap = "butt";
  v.forEach((k, j) => { c.strokeStyle = soft(p.ink, 0.22); c.lineWidth = 2; c.beginPath(); c.moveTo(x(j), k == null ? y1 : y(k) + 34); c.lineTo(x(j), y1 + 50); c.stroke(); if (k != null) disc(c, x(j), y(k), 15, p.a[0]); c.font = flex(f, 400)(32); txt(c, letra(w.dates[j]), x(j), y1 + 104, p.ink, "center"); c.font = flex(f, 650)(32); txt(c, k == null ? "–" : `${k}`, x(j), y1 + 148, p.ink, "center"); });
  pie(c, w, f, b, p.ink);
};
/** Mínima: un punto por día y un hilo que une los seguidos. */
const calma: Dibujo = (c, w, p, f, { h, t, b }) => {
  c.fillStyle = p.f; c.fillRect(0, 0, W, h);
  const n = w.rows.length, rh = Math.min(190, (b - t - 270) / n), y0 = b - 100 - rh * n, dx = (W - 2 * M - 40) / 6, x = (j: number) => M + 20 + dx * j, r0 = Math.min(18, rh * 0.13);
  c.font = flex(f, 300)(96); txt(c, `${w.done} de ${w.total}`, M - 4, t + 84, p.ink); c.font = flex(f, 400)(34); txt(c, "hábitos cumplidos", M, t + 138, p.ink);
  w.rows.forEach((r, i) => {
    const y = y0 + rh * (i + 0.72); c.font = flex(f, 450)(Math.min(34, rh * 0.26)); txt(c, cut(c, r.label, W - 2 * M), M, y - rh * 0.29, p.ink);
    runs(r.cells).forEach(([s, k]) => { c.strokeStyle = p.a[0]; c.lineWidth = 3; c.beginPath(); c.moveTo(x(s), y); c.lineTo(x(s + k - 1), y); c.stroke(); });
    r.cells.forEach((v, j) => { if (v) disc(c, x(j), y, r0, p.a[0]); else if (v === false) ring(c, x(j), y, r0 - 1, soft(p.ink, 0.55), 2.5); else disc(c, x(j), y, 3, soft(p.ink, 0.5)); });
  });
  pie(c, w, f, b, p.ink);
};

// Seis dibujos de azulejo en un cuadrado de lado 1: cada hábito tiene el suyo y gira con el día.
const AZULEJOS: ((c: Ctx, x: string, y: string) => void)[] = [
  (c, x, y) => { const q = (r: number, k: string) => { c.fillStyle = k; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, 0, TAU / 4); c.fill(); }; q(1, x); q(0.55, y); },
  (c, x, y) => [x, y].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(0.5, i * 0.5, 0.5, 0, Math.PI); c.fill(); }),
  (c, x, y) => { c.fillStyle = x; for (const [a, b] of [[0, 0], [1, 0]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(1 - a, 0, 1 - a, 1); c.quadraticCurveTo(a, 1, a, b); c.fill(); } disc(c, 0.5, 0.5, 0.13, y); },
  (c, x, y) => { c.fillStyle = x; c.beginPath(); c.moveTo(0.5, 0); c.lineTo(1, 0.5); c.lineTo(0.5, 1); c.lineTo(0, 0.5); c.fill(); disc(c, 0.5, 0.5, 0.22, y); },
  (c, x, y) => [x, y, x, y].forEach((k, i) => { c.save(); c.translate(0.5, 0.5); c.rotate((i * TAU) / 4); c.fillStyle = k; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -0.5); c.lineTo(0.5, -0.5); c.fill(); c.restore(); }),
  (c, x, y) => [1, 0.75, 0.5, 0.25].forEach((r, i) => { c.fillStyle = i % 2 ? y : x; c.beginPath(); c.moveTo(0, 1); c.arc(0, 1, r, -TAU / 4, 0); c.fill(); }),
];
const mosaico: Dibujo = (c, w, p, f, { h, t, b }) => {
  c.fillStyle = p.f; c.fillRect(0, 0, W, h);
  const n = w.rows.length, lg = altoLeyenda(w), cw = W / 7, s = Math.min(cw, (b - t - 270 - lg - 100) / n), slack = (b - t - 270 - lg - 100 - s * n) / 2, y0 = t + 270 + slack;
  fit(c, `${w.done} de ${w.total}`, W - 2 * M, 210, una(f.mosaico)); txt(c, `${w.done} de ${w.total}`, M, t + slack + 150, p.ink); c.font = flex(f, 600)(40); txt(c, "hábitos cumplidos en 7 días", M, t + slack + 214, p.ink);
  w.rows.forEach((r, i) => r.cells.forEach((v, j) => {
    c.save(); c.translate(j * cw, y0 + i * s); c.scale(cw, s);
    if (v) { const a = p.a[i % 4], [x, y] = [p.s, p.a[(i + 1) % 4]]; c.fillStyle = a; c.fillRect(0, 0, 1.004, 1.004); c.translate(0.5, 0.5); c.rotate(((j % 4) * TAU) / 4); c.translate(-0.5, -0.5); c.beginPath(); c.rect(0, 0, 1, 1); c.clip(); AZULEJOS[i % 6](c, x, y); }
    else { if (v === false) { c.fillStyle = soft(p.ink, 0.1); c.fillRect(0.03, 0.03, 0.94, 0.94); } disc(c, 0.5, 0.5, 0.05, soft(p.ink, 0.45)); }
    c.restore();
  }));
  leyenda(c, w, f, y0 + s * n + 30, p.ink, p); pie(c, w, f, b, p.ink);
};

const vinilo: Dibujo = (c, w, p, f, { h, t, b }) => {
  c.fillStyle = p.f; c.fillRect(0, 0, W, h);
  const n = w.rows.length, lg = altoLeyenda(w), R = Math.min(462, (b - t - 200 - lg - 170) / 2), cx = W / 2, slack = (b - t - 200 - lg - 170 - 2 * R) / 2, cy = t + slack + 200 + 50 + R, an = (j: number) => (j / 7) * TAU - TAU / 4;
  const tit = `${w.pct}% de ritmo`; fit(c, tit, W - 2 * M, 170, una(f.vinilo)); txt(c, tit, cx, t + slack + 140, p.ink, "center");
  disc(c, cx, cy, R, p.s); for (let r = R * 0.34; r < R * 0.985; r += 7) ring(c, cx, cy, r, soft(p.si, 0.07), 1.5);
  const lw = Math.min(R * 0.2, (R * 0.6) / n), arc = (r: number, a: number, z: number, col: string, l: number) => { c.strokeStyle = col; c.lineWidth = l; c.beginPath(); c.arc(cx, cy, r, a, z); c.stroke(); };
  w.rows.forEach((row, i) => { const r = R * 0.95 - lw * (i + 0.5), g = 9 / r; runs(row.cells).forEach(([s, k]) => arc(r, an(s) + g, an(s + k) - g, p.a[i % 4], lw * 0.72)); row.cells.forEach((v, j) => v === false && arc(r, an(j) + g, an(j + 1) - g, soft(p.si, 0.3), 4)); });
  disc(c, cx, cy, R * 0.29, p.a[0]); ring(c, cx, cy, R * 0.25, soft(p.s, 0.5), 3); c.font = una(f.vinilo)(R * 0.105); txt(c, BRAND.name, cx, cy - R * 0.1, p.s, "center"); disc(c, cx, cy, R * 0.035, p.f);
  c.textBaseline = "middle"; c.font = flex(f, 800)(30); w.dates.forEach((d, j) => txt(c, letra(d), cx + Math.cos(an(j + 0.5)) * (R + 32), cy + Math.sin(an(j + 0.5)) * (R + 32), p.ink, "center")); c.textBaseline = "alphabetic";
  leyenda(c, w, f, cy + R + 62, p.ink, p); pie(c, w, f, b, p.ink);
};

const entrada: Dibujo = (c, w, p, f, { h, t, b }) => {
  c.fillStyle = p.f; c.fillRect(0, 0, W, h);
  const n = w.rows.length, x = 60, X = W - 60, rh = Math.min(104, (b - t - 640) / n), H = 640 + rh * n, y = t + (b - t - H) / 2, cut1 = y + 330 + rh * n, tk = p.ink, on = p.bg;
  pill(c, x, y, X - x, H, 36, tk);
  for (const px of [x, X]) disc(c, px, cut1, 34, p.f);
  c.strokeStyle = on; c.lineWidth = 5; c.setLineDash([4, 18]); c.lineCap = "round"; c.beginPath(); c.moveTo(x + 60, cut1); c.lineTo(X - 60, cut1); c.stroke(); c.setLineDash([]); c.lineCap = "butt";
  const L = x + 50, Z = X - 50; c.font = flex(f, 700)(30); txt(c, BRAND.name, L, y + 72, on); txt(c, "Pase semanal", Z, y + 72, on, "right");
  const fe = fecha(w).toUpperCase(); fit(c, fe, Z - L, 180, flex(f, 1000, "extra-condensed")); txt(c, fe, L, y + 240, on);
  const gx = 500, cw = (Z - gx) / 7; c.font = flex(f, 700)(28); w.dates.forEach((d, j) => txt(c, letra(d), gx + cw * (j + 0.5), y + 296, on, "center"));
  w.rows.forEach((r, i) => { const cy = y + 310 + rh * (i + 0.5), q = Math.min(cw, rh) * 0.36; nombre(c, f, r.label, L, cy, gx - L - 20, Math.min(40, rh * 0.42), on);
    r.cells.forEach((v, j) => { const cx = gx + cw * (j + 0.5); if (v) disc(c, cx, cy, q, on); else if (v === false) ring(c, cx, cy, q - 2, soft(on, 0.45), 4); else disc(c, cx, cy, 4, soft(on, 0.5)); }); });
  const num = `${w.done}/${w.total}`; fit(c, num, 430, 250, flex(f, 1000, "extra-condensed")); txt(c, num, L, cut1 + 232, on); c.font = flex(f, 600)(28); txt(c, "hábitos cumplidos", L, cut1 + 276, on);
  // el código de barras son los datos: una barra por día y hábito, gruesa si se cumplió
  const bars = w.rows.flatMap((r) => r.cells), bx = 560, bw = (Z - bx) / bars.length; bars.forEach((v, i) => { c.fillStyle = on; c.fillRect(bx + i * bw, cut1 + 66, bw * (v ? 0.74 : 0.22), 190); });
};

const ciudad: Dibujo = (c, w, p, f, { h, t, b }) => {
  const n = w.rows.length, lg = altoLeyenda(w), suelo = b - lg - 150, aire = suelo - t - 300, fh = Math.min(92, aire / (n + 2.4)), bw = W / 7, alt = [0.6, 1.9, 0.2, 1.3, 0, 2.1, 0.8];
  c.fillStyle = p.f; c.fillRect(0, 0, W, h);
  for (let i = 1; i < 46; i++) { const sy = (i * 263) % (suelo - 200); if (sy < t - 30 || sy > t + 240) disc(c, (i * 397) % W, sy, i % 5 ? 2.5 : 5, soft(p.ink, 0.55)); } // ninguna estrella detrás del título
  const luces = w.done === 1 ? "1 luz" : `${w.done} luces`; fit(c, luces, W - 2 * M - 220, 190, una(f.ciudad)); disc(c, W - M - 80, t + 84, 80, p.a[0]); disc(c, W - M - 48, t + 62, 66, p.f);
  txt(c, luces, M, t + 150, p.ink); c.font = flex(f, 600)(40); txt(c, `de ${w.total}: una por hábito y día`, M, t + 214, p.ink);
  w.dates.forEach((d, j) => {
    const x = j * bw + 9, bW = bw - 18, H = fh * (n + 0.5 + alt[j]), y = suelo - H, mid = x + bW / 2; c.fillStyle = p.s; c.fillRect(x, y, bW, H + 2);
    if (j % 4 === 0) { c.beginPath(); c.moveTo(x, y + 1); c.lineTo(mid, y - fh * 0.55); c.lineTo(x + bW, y + 1); c.fill(); }
    if (j % 4 === 1) { c.fillRect(x + bW * 0.2, y - fh * 0.28, bW * 0.6, fh * 0.3); c.fillRect(mid - 3, y - fh * 0.95, 6, fh * 0.7); disc(c, mid, y - fh * 0.95, 8, p.a[1]); }
    if (j % 4 === 2) { c.beginPath(); c.arc(mid, y + 1, bW * 0.36, Math.PI, 0); c.fill(); }
    if (j % 4 === 3) c.fillRect(x + bW * 0.12, y - fh * 0.3, bW * 0.3, fh * 0.32);
    w.rows.forEach((r, i) => { const v = r.cells[j], wy = y + fh * (0.36 + i), ww = bW * 0.22; for (let q = 0; q < 3; q++) pill(c, x + bW * (0.1 + q * 0.29), wy, ww, fh * 0.6, [ww / 2, ww / 2, 3, 3], v ? p.a[i % 4] : soft(p.si, v === false ? 0.14 : 0.05)); });
  });
  c.fillStyle = p.s; c.fillRect(0, suelo, W, h - suelo); c.font = flex(f, 800)(32); w.dates.forEach((d, j) => txt(c, letra(d), (j + 0.5) * bw, suelo + 46, p.si, "center"));
  leyenda(c, w, f, suelo + 74, p.si, p); pie(c, w, f, b, p.si);
};

const pegatina: Dibujo = (c, w, p, f, { h }) => { // fondo transparente, para pegarla sobre una foto propia
  c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 18; const num = `${w.done}/${w.total}`, s = fit(c, num, 640, 360, flex(f, 1000, "extra-condensed")); txt(c, num, M - 8, 300, "#FFFFFF");
  const x = M + c.measureText(num).width + 24; c.font = flex(f, 700)(44); txt(c, "hábitos", x, 300 - s * 0.72 + 40, "#FFFFFF"); txt(c, "cumplidos", x, 300 - s * 0.72 + 92, "#FFFFFF"); c.font = flex(f, 600)(34); txt(c, fecha(w), x, 296, "#FFFFFF");
  filas(c, w, f, 350, (h - 350 - 90) / w.rows.length, "#FFFFFF", () => p.a[0]); c.font = flex(f, 800, "expanded")(32); txt(c, BRAND.name, M, h - 36, "#FFFFFF");
};

export const PLANTILLAS: { id: string; name: string; dibuja: Dibujo }[] = [
  { id: "pulso", name: "Pulso", dibuja: pulso }, { id: "calma", name: "Calma", dibuja: calma },
  { id: "cartel", name: "Cartel", dibuja: cartel }, { id: "ciudad", name: "Ciudad", dibuja: ciudad }, { id: "vinilo", name: "Vinilo", dibuja: vinilo },
  { id: "mosaico", name: "Mosaico", dibuja: mosaico }, { id: "entrada", name: "Entrada", dibuja: entrada }, { id: "pegatina", name: "Pegatina", dibuja: pegatina },
];
export const MAX_HABITOS = 8; // más filas no se leen en un móvil

/** Fondo de la paleta: color liso o degradado, como pintura alineada con el lienzo. */
function fondo(c: Ctx, p: Paleta, h: number, z: number): string | CanvasPattern {
  if (!p.g) return p.bg;
  const o = document.createElement("canvas"); o.width = c.canvas.width; o.height = c.canvas.height; const k = o.getContext("2d")!; k.scale(z, z);
  const l = k.createLinearGradient(W * 0.2, 0, W * 0.8, h); p.g.l.forEach((x, i, a) => l.addColorStop(i / (a.length - 1), x)); k.fillStyle = l; k.fillRect(0, 0, W, h + 1);
  const [col, x, y, r] = p.g.luz, q = k.createRadialGradient(W * x, h * y, 0, W * x, h * y, W * r); [0.6, 0.33, 0.12, 0].forEach((a, i) => q.addColorStop(i / 3, soft(col, a))); k.fillStyle = q; k.fillRect(0, 0, W, h + 1);
  const pt = c.createPattern(o, "no-repeat")!; pt.setTransform(new DOMMatrix().scale(1 / z)); return pt;
}
/** Dibuja la plantilla en el canvas a `ancho` píxeles (1080 para la imagen final, menos para las vistas previas). */
export function pinta(cv: HTMLCanvasElement, id: string, w: WeekCard, p: Paleta, fmt: Formato, f: Fuentes, ancho = W) {
  const k: Caja = id === "pegatina" ? { h: 440 + w.rows.length * 100, t: 0, b: 0 } : fmt === "historia" ? { h: 1920, t: 250, b: 1610 } : { h: 1350, t: 84, b: 1276 }, z = ancho / W;
  cv.width = ancho; cv.height = Math.round(k.h * z); const c = cv.getContext("2d")!; c.scale(z, z); PLANTILLAS.find((x) => x.id === id)!.dibuja(c, w, { ...p, f: id === "pegatina" ? p.bg : fondo(c, p, k.h, z) }, f, k);
}
