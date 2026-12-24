import type { Day } from "../types";

export type Aviso = { title: string; body: string; url: string };
/** Aviso de la tarde: domingo → revisión semanal; otro día → solo si aún no has marcado ningún hábito (no molestar a quien ya cumplió). */
export function recordatorio(dow: number, day?: Day): Aviso | null {
  if (day?.pausa === true) return null;
  if (dow === 0) return { title: "Revisión semanal", body: "Cinco minutos para cerrar la semana y preparar la siguiente.", url: "/calendario?p=revision" };
  if (Object.values(day?.habits ?? {}).some(Boolean)) return null;
  return { title: "Cierre del día", body: "Todavía no hay ningún hábito marcado hoy.", url: "/" };
}
