import type { Day } from "../types";

export type Aviso = { title: string; body: string; url: string };
/** Hora local (0-23) de cada aviso; sin hora, apagado. */
export type Horas = { manana?: number; tarde?: number; domingo?: number };
/** `siempre`: quien activó los avisos antes de poder elegir hora. `nuevas`: lo que se propone al activarlos. */
export const HORAS_AVISO = { siempre: { tarde: 20, domingo: 20 } as Horas, nuevas: { manana: 8, tarde: 20, domingo: 20 } as Horas };
export const OPCIONES_AVISO: Record<keyof Horas, number[]> = { manana: [5, 6, 7, 8, 9, 10, 11], tarde: [17, 18, 19, 20, 21, 22, 23], domingo: [10, 12, 16, 17, 18, 19, 20, 21, 22] };
/** Lo que llega del móvil: solo horas de la lista. */
export const limpiaHoras = (x: any): Horas => Object.fromEntries((Object.keys(OPCIONES_AVISO) as (keyof Horas)[]).filter((k) => OPCIONES_AVISO[k].includes(x?.[k])).map((k) => [k, x[k]]));
/** Qué aviso toca a esta hora. El domingo, la revisión sustituye al de la tarde. */
export const tocaAviso = (h: Horas, dow: number, hora: number): keyof Horas | null =>
  dow === 0 && h.domingo === hora ? "domingo" : h.manana === hora ? "manana" : h.tarde === hora && !(dow === 0 && h.domingo != null) ? "tarde" : null;
/** Texto del aviso; el de la tarde solo si aún no hay ningún hábito marcado (no molestar a quien ya cumplió). No dice qué tareas son: se lee con el móvil bloqueado. */
export function recordatorio(cual: keyof Horas, day?: Day): Aviso | null {
  if (day?.pausa === true) return null;
  if (cual === "domingo") return { title: "Revisión semanal", body: "Cinco minutos para cerrar la semana y preparar la siguiente.", url: "/calendario?p=revision" };
  if (cual === "manana") { const n = (day?.tasks ?? []).filter((t) => t.text?.trim() && !t.done).length; return { title: "Buenos días", body: n ? `${n} ${n === 1 ? "tarea prevista" : "tareas previstas"} para hoy.` : "Un momento para preparar el día.", url: "/" }; }
  if (Object.values(day?.habits ?? {}).some(Boolean)) return null;
  return { title: "Cierre del día", body: "Todavía no hay ningún hábito marcado hoy.", url: "/" };
}
