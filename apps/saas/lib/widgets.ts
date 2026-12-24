import { addDays, C, HABITO_OBJ, habitIds, iconFor, mondayOf, notaOf, questionIds, type Days } from "@midia/core";

/** Widgets de Android. Los dibuja la web y la app de Android (apps/android) solo enseña la imagen: así cambian sin instalar nada. */
export const WIDGETS = [
  { id: "firma", t: "Su firma", tu: "Tu firma", d: "Cada hábito cumplido escribe un tramo de su firma. Con el día completo, queda en oro.", dTu: "Cada hábito cumplido escribe un tramo de tu firma. Con el día completo, queda en oro.", w: 960, h: 480 },
  { id: "objeto", t: "El objeto suelto", d: "Un objeto sin recuadro ni texto que se llena durante el día.", w: 480, h: 480 },
  { id: "vacia", t: "El que desaparece", d: "Cada hábito cumplido se retira de la pantalla. Al final solo queda el fondo.", w: 960, h: 480 },
  { id: "dia", t: "El día se llena", d: "Cuántos hábitos lleva hoy, sin decir cuáles.", dTu: "Cuántos hábitos llevas hoy, sin decir cuáles.", w: 480, h: 480 },
  { id: "siguiente", t: "Lo siguiente", d: "El próximo hábito, con un botón para marcarlo. El nombre queda a la vista.", w: 960, h: 480 },
  { id: "semana", t: "La semana", d: "La nota de los siete días.", w: 960, h: 480 },
] as { id: IdWidget; t: string; tu?: string; d: string; dTu?: string; w: number; h: number }[];
export type IdWidget = "firma" | "objeto" | "vacia" | "dia" | "siguiente" | "semana";

/** Lo que enseñan los widgets un día concreto. */
export function estado(days: Days, iso: string) {
  const d = days[iso] ?? {}, habs = C.habits.map(([k, l]) => ({ k, l, o: iconFor(k, l, C.habitIcons), ok: !!d.habits?.[k] })), n = habs.length, hechos = habs.filter((h) => h.ok).length, lu = mondayOf(iso);
  return { habs, n, hechos, lv: n ? hechos / n : 0, sig: habs.find((h) => !h.ok), objeto: (habs.find((h) => h.k === HABITO_OBJ) ?? habs[0])?.o ?? "estrella", firma: C.compromiso?.firma ?? "", meta: C.meta ?? 8,
    semana: Array.from({ length: 7 }, (_, i) => { const x = addDays(lu, i); return x <= iso && days[x] ? notaOf(days[x], habitIds, questionIds) : 0; }) };
}
export type Estado = ReturnType<typeof estado>;

/** Lo que lee el lector de pantalla en lugar de la imagen. */
export const dice = (id: IdWidget, e: Estado): string => id === "semana" ? `Notas de la semana, de lunes a domingo: ${e.semana.map((x) => x.toLocaleString("es-ES")).join("; ")}` : id === "siguiente" && e.sig ? `Lo siguiente: ${e.sig.l}` : e.n && e.hechos === e.n ? "Día completo" : `${e.hechos} de ${e.n} hábitos`;

/** Trazo «M x y L x y…» → tramos de puntos. */
export const tramos = (d: string): [number, number][][] => d.split("M").filter(Boolean).map((s) => s.split("L").map((p) => p.split(" ").map(Number) as [number, number]));
/** Los tramos hasta una fracción de la longitud total: la firma se escribe en el mismo orden en que se dibujó. */
export function hasta(ts: [number, number][][], f: number): [number, number][][] {
  const largo = (a: number[], b: number[]) => Math.hypot(b[0] - a[0], b[1] - a[1]), total = ts.reduce((s, t) => s + t.slice(1).reduce((q, p, i) => q + largo(t[i], p), 0), 0), out: [number, number][][] = [];
  let queda = total * f; if (f <= 0) return out;
  for (const t of ts) { const o = [t[0]]; out.push(o); for (let i = 1; i < t.length; i++) { const l = largo(t[i - 1], t[i]); if (l > queda) { const k = queda / l; o.push([t[i - 1][0] + (t[i][0] - t[i - 1][0]) * k, t[i - 1][1] + (t[i][1] - t[i - 1][1]) * k]); return out; } o.push(t[i]); queda -= l; } }
  return out;
}
