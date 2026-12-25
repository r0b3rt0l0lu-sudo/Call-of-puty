import { activosDe, addDays, bestStreak, C, cuentaDia, currentStreak, HABITO_OBJ, habitIds, iconFor, mondayOf, notaOf, questionIds, type Days } from "@midia/core";

/** Widgets de Android. Los dibuja la web y la app de Android (apps/android) solo enseña la imagen: así cambian sin instalar nada. */
export const WIDGETS = [
  { id: "siguiente", t: "Lo siguiente", d: "El próximo hábito, su racha y un botón para marcarlo.", w: 960, h: 480 },
  { id: "dia", t: "Su día", tu: "Tu día", d: "Cuántos hábitos lleva y cuáles faltan. El agua sube con cada uno.", dTu: "Cuántos hábitos llevas y cuáles faltan. El agua sube con cada uno.", w: 480, h: 480 },
  { id: "objeto", t: "Su racha", tu: "Tu racha", d: "Los días seguidos de su objetivo principal. El objeto se llena durante el día.", dTu: "Los días seguidos de tu objetivo principal. El objeto se llena durante el día.", w: 480, h: 480 },
  { id: "semana", t: "Su semana", tu: "Tu semana", d: "La nota de cada día, la media y cómo va frente a la semana pasada.", dTu: "La nota de cada día, la media y cómo vas frente a la semana pasada.", w: 960, h: 480 },
  { id: "vacia", t: "Lo que queda", d: "Los hábitos pendientes. Cada uno se retira al cumplirlo y los demás crecen.", w: 960, h: 480 },
  { id: "firma", t: "Su compromiso", tu: "Tu compromiso", d: "Su objetivo y su firma, que se escribe con cada hábito. Con el día completo, queda en oro.", dTu: "Tu objetivo y tu firma, que se escribe con cada hábito. Con el día completo, queda en oro.", w: 960, h: 480 },
] as { id: IdWidget; t: string; tu?: string; d: string; dTu?: string; w: number; h: number }[];
export type IdWidget = "firma" | "objeto" | "vacia" | "dia" | "siguiente" | "semana";

const redondea = (x: number) => Math.round(x * 10) / 10;
/** Lo que enseñan los widgets un día concreto. Con `nombres` a false no sale nada escrito por la persona: el móvil lo ve cualquiera. */
export function estado(days: Days, iso: string, nombres = true) {
  const d = days[iso] ?? {}, habs = C.habits.filter(([k]) => activosDe(d, habitIds).includes(k)).map(([k, l]) => ({ k, l: nombres ? l : "", o: iconFor(k, l, C.habitIcons), ok: !!d.habits?.[k] })), n = habs.length, quedan = habs.filter((h) => !h.ok), hechos = n - quedan.length, lu = mondayOf(iso);
  const firma = C.compromiso?.firma ?? ""; // escrita con letras es un nombre: sin nombres queda la inicial
  const nota = (x: string) => (x <= iso && cuentaDia(days[x]) ? notaOf(days[x], habitIds, questionIds) : 0), siete = (desde: string) => Array.from({ length: 7 }, (_, i) => addDays(desde, i));
  const media = (l: string[]) => { const v = l.filter((x) => x < iso && cuentaDia(days[x])).map(nota); return v.length ? redondea(v.reduce((a, b) => a + b, 0) / v.length) : null; }; // hoy no cuenta: a medio día bajaría la media
  const racha = (k: string) => currentStreak(days, k, iso), sig = quedan[0], obj = habs.find((h) => h.k === HABITO_OBJ) ?? habs[0], g = sig && C.habitGoals?.[sig.k], m = media(siete(lu)), antes = media(siete(addDays(lu, -7)));
  return { habs, n, hechos, quedan, lv: n ? hechos / n : 0, sig: sig && { ...sig, racha: racha(sig.k), meta: g ? `${g.n} ${g.unit}`.trim() : "" }, obj: { l: obj?.l ?? "", o: obj?.o ?? "estrella", racha: obj ? racha(obj.k) : 0, mejor: obj ? bestStreak(days, obj.k, iso) : 0 },
    firma: !nombres && firma.startsWith("t:") ? firma.slice(0, 3) : firma, texto: nombres ? C.compromiso?.texto ?? "" : "", meta: C.meta ?? 8, semana: siete(lu).map(nota), media: m, cambio: m != null && antes != null ? redondea(m - antes) : null, hoy: siete(lu).indexOf(iso) };
}
export type Estado = ReturnType<typeof estado>;

export const num = (x: number) => x.toLocaleString("es-ES", { maximumFractionDigits: 1 });
export const seguidos = (n: number) => (n === 1 ? "1 día seguido" : `${n} días seguidos`);
/** «Lectura, Meditar y 2 más»: hasta `max` nombres. */
export const lista = (l: string[], max: number) => { const v = l.length > max ? [...l.slice(0, max), `${l.length - max} más`] : l; return v.length > 1 ? `${v.slice(0, -1).join(", ")} y ${v[v.length - 1]}` : v[0] ?? ""; };
/** Lo que lee el lector de pantalla en lugar de la imagen. */
export const dice = (id: IdWidget, e: Estado): string => {
  const cuenta = e.n && e.hechos === e.n ? "Día completo" : `${e.hechos} de ${e.n} hábitos`, faltan = lista(e.quedan.map((h) => h.l).filter(Boolean), 9);
  if (id === "semana") return `Notas de la semana, de lunes a domingo: ${e.semana.map(num).join("; ")}${e.media != null ? `. Media: ${num(e.media)}` : ""}`;
  if (id === "siguiente" && e.sig) return `Lo siguiente: ${e.sig.l || "un hábito"}. ${seguidos(e.sig.racha)}`;
  if (id === "objeto") return `${seguidos(e.obj.racha)}${e.obj.l ? ` de ${e.obj.l}` : ""}. ${cuenta}`;
  if (id === "firma" && e.texto) return `${e.texto}. ${cuenta}`;
  return faltan && (id === "dia" || id === "vacia") ? `${cuenta}. Faltan: ${faltan}` : cuenta;
};

/** Trazo «M x y L x y…» → tramos de puntos. */
export const tramos = (d: string): [number, number][][] => d.split("M").filter(Boolean).map((s) => s.split("L").map((p) => p.split(" ").map(Number) as [number, number]));
/** Los tramos hasta una fracción de la longitud total: la firma se escribe en el mismo orden en que se dibujó. */
export function hasta(ts: [number, number][][], f: number): [number, number][][] {
  const largo = (a: number[], b: number[]) => Math.hypot(b[0] - a[0], b[1] - a[1]), total = ts.reduce((s, t) => s + t.slice(1).reduce((q, p, i) => q + largo(t[i], p), 0), 0), out: [number, number][][] = [];
  let queda = total * f; if (f <= 0) return out;
  for (const t of ts) { const o = [t[0]]; out.push(o); for (let i = 1; i < t.length; i++) { const l = largo(t[i - 1], t[i]); if (l > queda) { const k = queda / l; o.push([t[i - 1][0] + (t[i][0] - t[i - 1][0]) * k, t[i - 1][1] + (t[i][1] - t[i - 1][1]) * k]); return out; } o.push(t[i]); queda -= l; } }
  return out;
}

const NOMBRES = "widgets-nombres";
/** Si los widgets enseñan los nombres y el objetivo. Va por dispositivo: depende de quién vea esa pantalla. */
export const nombres = () => { try { return localStorage.getItem(NOMBRES) !== "0"; } catch { return true; } };
export const ponNombres = (v: boolean) => { try { localStorage.setItem(NOMBRES, v ? "1" : "0"); } catch { /* sin almacenamiento */ } dispatchEvent(new Event("widgets")); };
