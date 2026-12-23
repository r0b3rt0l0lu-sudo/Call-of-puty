import { BRAND, C, fromIso, iconFor, type WeekCard } from "@midia/core";
import type { Group } from "three";
import type { Punto, Set3D, Toma } from "./estudio3d";

// Imágenes para redes: bodegones 3D con los objetos de la app, y encima el texto justo. Nada sale del móvil hasta que el usuario la comparte.
export type Ambiente = Set3D & { id: string; name: string; tinta: string; mueble: string; muestra: [string, string, string] }; // muestra = colores del botón
const base = { sol: "#FFFAF0", cielo: "#DCEFFB", rebote: "#F3D48C", tinta: "#00182A", agua: "#10A8E4", hondo: "#005F94", pieza: "#005F94" };
export const AMBIENTES: Ambiente[] = [
  { ...base, id: "amanecer", name: "Amanecer", suelo: "#EFD597", pared: ["#FFFBF0", "#8FD2F7"], mueble: "#FBF6EA", muestra: ["#A6D8F1", "#FCF7E8", "#DDB458"] },
  { ...base, id: "cielo", name: "Cielo", suelo: "#B5DDF2", pared: ["#A6D8F1", "#6DB5E0"], mueble: "#EAF6FC", muestra: ["#6DB5E0", "#A6D8F1", "#EAF6FC"] },
  { ...base, id: "nieve", name: "Blanco", suelo: "#F2F6F8", pared: ["#F4F8FA", "#E3EEF4"], mueble: "#FFFFFF", muestra: ["#FFFFFF", "#F2F6F8", "#D3E6F0"] },
  { ...base, id: "oro", name: "Oro", suelo: "#DDB458", pared: ["#E6C577", "#F3E0AE"], mueble: "#F6E7BF", muestra: ["#F3E0AE", "#E6C577", "#C9973A"] },
  { ...base, id: "oceano", name: "Océano", suelo: "#0A6BA3", pared: ["#005F94", "#003A5E"], mueble: "#1479B3", tinta: "#FFFFFF", agua: "#5FDCFF", hondo: "#0A8CC8", pieza: "#EAF6FC", muestra: ["#003A5E", "#005F94", "#1479B3"] },
  { ...base, id: "noche", name: "Noche", suelo: "#0A3A5C", pared: ["#052B47", "#001A2C"], mueble: "#103A55", tinta: "#FFFFFF", agua: "#35CFFF", hondo: "#0077B0", pieza: "#A9DDF0", sol: "#FFE9C4", muestra: ["#000C14", "#0B2B40", "#D9A93F"] },
];
export type Fuentes = { flex: string; disp: string };
export type Formato = "historia" | "publicacion";
type Ctx = CanvasRenderingContext2D;
type E3 = typeof import("./estudio3d");
type Hoja = { c: Ctx; H: number; t: number; b: number; a: Ambiente; f: Fuentes; punto: Punto; datos: boolean }; // datos = con recuentos, nombres y fechas
type Plantilla = { id: string; name: string; monta: (m: E3, g: Group, w: WeekCard, a: Ambiente, alta: boolean, datos: boolean) => Promise<Omit<Toma, "grupo">> | Omit<Toma, "grupo">; texto: (h: Hoja, w: WeekCard) => void };
const W = 1080, M = 80, PASO = 0.94;

const letra = (d: string) => fromIso(d).toLocaleDateString("es-ES", { weekday: "narrow" }).toUpperCase();
const fecha = (w: WeekCard) => { const f = (d: string) => fromIso(d).toLocaleDateString("es-ES", { day: "numeric", month: "long" }), [a, z] = [w.dates[0], w.dates[6]]; return a.slice(0, 7) === z.slice(0, 7) ? `${+a.slice(8)} al ${f(z)}` : `${f(a)} al ${f(z)}`; };
const cut = (c: Ctx, t: string, max: number) => { if (c.measureText(t).width <= max) return t; const l = [...t]; while (l.length && c.measureText(l.join("") + "…").width > max) l.pop(); return l.join("").trimEnd() + "…"; };
const txt = (c: Ctx, t: string, x: number, y: number, al: CanvasTextAlign = "left") => { c.textAlign = al; c.fillText(t, x, y); };
const cuerpo = (f: Fuentes, px: number, peso = 450) => `${peso} ${px}px ${f.flex}`;
/** Título grande con la letra de la marca, a la izquierda; encoge si no cabe. */
const titulo = ({ c, f, t, a, datos }: Hoja, s: string, sub: string, px = 104) => { c.fillStyle = a.tinta; const fo = (p: number) => `750 expanded ${p}px ${f.disp}`; c.font = fo(px); c.font = fo(Math.min(px, (px * (W - 2 * M)) / c.measureText(s).width)); txt(c, s, M - 4, t + 84); if (datos) { c.font = cuerpo(f, 38); txt(c, sub, M, t + 146); } };
const pie = ({ c, f, b, a, datos }: Hoja, w: WeekCard) => { c.fillStyle = a.tinta; c.font = `750 expanded 32px ${f.disp}`; txt(c, BRAND.name, M, b); if (datos) { c.font = cuerpo(f, 32); txt(c, fecha(w), W - M, b, "right"); } };
const dia = (w: WeekCard, j: number) => { const v = w.rows.map((r) => r.cells[j]).filter((x) => x != null); return v.length ? v.filter(Boolean).length / v.length : null; };
const plural = (n: number, u: string, v: string) => (n === 1 ? `1 ${u}` : `${n} ${v}`);
const mejor = (w: WeekCard) => w.rows.reduce((a, r) => (r.total && r.done / r.total > (a.total ? a.done / a.total : -1) ? r : a), w.rows[0]);
const cuenta = (w: WeekCard) => `${w.done} de ${w.total} hábitos cumplidos`;
/** Filas de objetos, de la de atrás a la de delante. */
const REPARTO = [[], [1], [2], [1, 2], [2, 2], [2, 3], [3, 3], [2, 2, 3], [2, 3, 3]];

/** El porcentaje en vidrio, lleno hasta su propio valor; al 100 % es oro macizo. */
const numero = (m: E3, g: Group, w: WeekCard, a: Ambiente) => { const [n, an] = m.cifra(String(w.pct), w.pct / 100, a, 2.5, w.pct === 100), [p, pn] = m.cifra("%", 1, a, 1.05, true); n.position.x = -(an + pn * 0.7) / 2; p.position.set(an / 2 - pn * 0.42, 0, 0.75); p.rotation.y = -0.25; g.add(n, p); return an + pn; };
const cifra: Plantilla = { id: "cifra", name: "Cifra",
  monta: (m, g, w, a) => ({ ancho: Math.max(5, numero(m, g, w, a) + 1), mira: [0.05, 1.2, 0], pos: [-3.4, 2.7, 9], y: 0.55, lente: 0.08 }),
  texto: (h, w) => { titulo(h, w.pct === 100 ? "Semana completa" : "Mi semana", cuenta(w)); pie(h, w); } };

const tubos: Plantilla = { id: "dias", name: "Días",
  monta: (m, g, w, a) => { w.dates.forEach((_, j) => { const t = m.tubo(0.36, 3.7, dia(w, j) ?? 0, a); t.position.x = (j - 3) * PASO; g.add(t); }); return { ancho: 7.6, mira: [0, 1.7, 0], pos: [0, 5.6, 17], y: 0.56, lente: 0.1 }; },
  texto: (h, w) => { const { c, f, a, H, punto } = h, k = w.dates.filter((_, j) => dia(w, j) === 1).length; titulo(h, k && h.datos ? plural(k, "día completo", "días completos") : "Mi semana", cuenta(w));
    w.dates.forEach((d, j) => { const [x, y] = punto((j - 3) * PASO, 0, 1.1); c.fillStyle = a.tinta; c.font = cuerpo(f, 36, 650); txt(c, letra(d), x * W, y * H + 14, "center"); }); pie(h, w); } };

const alto = (n: number, datos: boolean) => (datos ? n * 1.42 + 0.5 : n * PASO + 0.44); // con datos, cada fila deja sitio a su nombre
const cuentas: Plantilla = { id: "cuentas", name: "Cuentas",
  monta: (m, g, w, a, alta, datos) => { const n = w.rows.length, d = alto(n, datos), z = (i: number) => (datos ? -d / 2 + 0.98 + i * 1.42 : (i - (n - 1) / 2) * PASO), h: [number, number, number][] = []; w.rows.forEach((r, i) => r.cells.forEach((v, j) => { if (v == null) return; h.push([(j - 3) * PASO, z(i), 0.39]); if (v) { const b = m.canica(0.38, r.done === 7, a); b.position.set((j - 3) * PASO, 0.42, z(i)); g.add(b); } })); g.add(m.bandeja(7.3, d, 0.4, h, a.mueble));
    return { ancho: Math.max(8.4, d * (alta ? 1.06 : 1.3)), mira: [0, 0.3, 0], pos: [0, 19, 7.5], y: alta ? 0.52 : 0.57, lente: 0.12 }; },
  texto: (h, w) => { const { c, f, a, H, punto } = h, d = alto(w.rows.length, true); titulo(h, h.datos ? `${w.done} de ${w.total}` : "Mi semana", "hábitos cumplidos en siete días");
    if (h.datos) w.rows.forEach((r, i) => { const z = -d / 2 + 0.33 + i * 1.42, [x, y] = punto(-3.22, 0.4, z), [X] = punto(3.22, 0.4, z), px = Math.min(32, ((X - x) * W) / 25); c.fillStyle = a.tinta; c.font = cuerpo(f, px, 600); txt(c, cut(c, r.label, (X - x) * W - px * 3), x * W, y * H + px * 0.3); c.font = cuerpo(f, px); txt(c, `${r.done}/${r.total}`, X * W, y * H + px * 0.3, "right"); }); pie(h, w); } };

const ALZA = 2.75, FONDO = 1.9;
const sitios = (n: number) => { const l = REPARTO[n]; return l.flatMap((k, f) => Array.from({ length: k }, (_, i) => ({ x: (i - (k - 1) / 2) * 2.12, y: (l.length - 1 - f) * ALZA + 0.5, z: -(l.length - 1 - f) * FONDO }))); };
const estante: Plantilla = { id: "bodegon", name: "Bodegón",
  monta: async (m, g, w, a, alta) => { const n = w.rows.length, l = REPARTO[n], s = sitios(n); l.forEach((_, f) => { const k = l.length - 1 - f, H = k * ALZA + 0.5, b = m.caja(Math.max(...l) * 2.12 + 0.3, H, FONDO, a.mueble); b.position.set(0, H / 2, -k * FONDO); g.add(b); });
    for (const [i, r] of w.rows.entries()) { const o = await m.objeto(iconFor(r.id, r.label, C.habitIcons), r.total ? r.done / r.total : 0, a, 1); o.position.set(s[i].x, s[i].y, s[i].z + 0.05); g.add(o); }
    const hh = l.length * ALZA; return { ancho: Math.max(Math.max(...l) * 2.12 + 1.1, 4.6, hh * (alta ? 1.12 : 1.32)), mira: [0, hh / 2, -FONDO / 2], pos: [0, hh / 2 + 5, 19], y: alta ? 0.495 : 0.54, lente: 0.1 }; },
  texto: (h, w) => { const { c, f, a, H, punto } = h, s = sitios(w.rows.length); titulo(h, "Mi semana", cuenta(w)); if (h.datos) w.rows.forEach((r, i) => { const p = s[i], [x, y] = punto(p.x, p.y - 0.25, p.z + FONDO / 2), [X] = punto(p.x + 1.1, p.y, p.z + FONDO / 2), an = (X - x) * W * 2, px = Math.min(30, an / 9); c.fillStyle = a.tinta; c.font = cuerpo(f, px, 600); txt(c, cut(c, r.label, an - px * 2.2) + `  ${r.done}/${r.total}`, x * W, y * H + px * 0.35, "center"); }); pie(h, w); } };

const objeto: Plantilla = { id: "objeto", name: "Objeto",
  monta: async (m, g, w, a) => { const r = mejor(w); g.add(await m.objeto(iconFor(r.id, r.label, C.habitIcons), r.total ? r.done / r.total : 0, a, 1, 0)); return { ancho: 2.75, mira: [0, 0.95, 0], pos: [0, 2.6, 9], y: 0.56, lente: 0.09 }; },
  texto: (h, w) => { const r = mejor(w); titulo(h, r.label, `${r.done} de ${plural(r.total, "día", "días")}`, 128); pie(h, w); } };

const pegatina: Plantilla = { id: "pegatina", name: "Pegatina", // fondo transparente, para ponerla sobre una foto propia
  monta: (m, g, w, a) => ({ ancho: numero(m, g, w, a) + 0.5, mira: [0, 1.25, 0], pos: [0, 3, 15], y: 0.44, vacio: true, lente: 0 }),
  texto: ({ c, H, f, datos }, w) => { c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 16; c.fillStyle = "#fff"; if (datos) { c.font = cuerpo(f, 44, 600); txt(c, cuenta(w), W / 2, H - 82, "center"); } c.font = `750 expanded 32px ${f.disp}`; txt(c, BRAND.name, W / 2, H - 28, "center"); } };

export const PLANTILLAS = [estante, cifra, tubos, cuentas, objeto, pegatina];
export const MAX_HABITOS = 8; // más no se leen en un móvil

/** Hace la imagen en `cv` a `ancho` píxeles con `tomas` exposiciones. Devuelve false si `sigue` la detuvo. */
export async function pinta(cv: HTMLCanvasElement, p: Plantilla, w: WeekCard, a: Ambiente, fmt: Formato, datos: boolean, f: Fuentes, ancho: number, tomas: number, sigue: () => boolean): Promise<boolean> {
  const [m, { Group }] = await Promise.all([import("./estudio3d"), import("three")]), peg = p.id === "pegatina", alta = fmt === "historia" && !peg, H = peg ? 780 : alta ? 1920 : 1350, z = ancho / W, g = new Group();
  const toma = await p.monta(m, g, w, a, alta, datos); if (!sigue()) return false;
  const r = await m.foto(a, { ...toma, grupo: g }, ancho, Math.round(H * z), tomas, sigue); if (!r) return false;
  cv.width = ancho; cv.height = Math.round(H * z); const c = cv.getContext("2d")!; c.drawImage(r.lienzo, 0, 0); c.scale(z, z);
  p.texto({ c, H, ...(alta ? { t: 262, b: 1596 } : { t: 84, b: 1274 }), a, f, datos, punto: r.punto }, w); return true;
}
