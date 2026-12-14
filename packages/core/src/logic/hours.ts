import { addDays, mondayOf } from "../dates";
import type { Days } from "../types";

export type Session = { id: string; title: string; goal?: string; min: number; start?: string; exam?: string; topic?: string; subj?: string; done?: boolean; why?: string; credit?: { exam?: string; subj?: string; topic?: string; iso: string; min: number } };
/** Factor de productividad por color de valoración. */
export const FACTOR: Record<string, number> = { verde: 1, amarillo: 0.75, naranja: 0.6, rojo: 0.5 };

/** Estudio efectivo del día (h): minutos de sesiones hechas; si lo apuntado a mano es mayor, gana lo manual. Nunca se suma dos veces. */
export const effHours = (sessions: Session[] = [], manual = 0): number =>
  Math.max(manual, sessions.filter((s) => s.done).reduce((a, s) => a + (s.min || 0), 0) / 60);

export const hoursOf = (days: Days, iso: string) => days[iso]?.hours ?? {};
/** Totales de un rango [from, from+n) */
export const rangeHours = (days: Days, from: string, n: number) => {
  let et = 0, ep = 0, at = 0;
  for (let i = 0; i < n; i++) { const h = hoursOf(days, addDays(from, i)); et += h.et ?? 0; ep += h.ep ?? 0; at += h.at ?? 0; }
  return { et, ep, at };
};
/** Últimas `n` semanas (la más antigua primero) con estudio total en horas. */
export const weekLog = (days: Days, today: string, n = 8) =>
  Array.from({ length: n }, (_, i) => { const mon = addDays(mondayOf(today), -7 * (n - 1 - i)); return { mon, ...rangeHours(days, mon, 7) }; });
/** Nivel 0–5 del mapa de calor: 0, <1, 1–2, 2–3, 3–4,5, ≥4,5 h. */
export const heatLevel = (h: number): 0 | 1 | 2 | 3 | 4 | 5 => (h <= 0 ? 0 : h < 1 ? 1 : h < 2 ? 2 : h < 3 ? 3 : h < 4.5 ? 4 : 5);
/** Reparto de lo que falta para el objetivo semanal. */
export const weekLeft = (goal: number, done: number, today: string) => {
  const left = Math.max(0, goal - done), daysLeft = 7 - ((new Date(today + "T12:00").getDay() + 6) % 7);
  return { left, perDay: left / daysLeft };
};
