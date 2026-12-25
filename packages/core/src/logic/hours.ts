import { addDays, mondayOf } from "../dates";
import type { Days } from "../types";

export type Session = { id: string; title: string; goal?: string; min: number; start?: string; exam?: string; topic?: string; subj?: string; done?: boolean; /** Se cronometró: sus minutos ya están en las horas del día. */ crono?: boolean; why?: string; fb?: { ratings: Record<string, string>; note?: string; at: number }; credit?: { exam?: string; subj?: string; topic?: string; iso: string; min: number; /** Minutos sumados a las horas del día. */ h?: number } };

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
/** Estadísticas de estudio: esta semana vs la anterior (misma parte), medias, racha, mejor día, total, productividad y series. */
export const studyStats = (days: Days, today: string) => {
  const et = (i: string) => days[i]?.hours?.et ?? 0, at = (i: string) => days[i]?.hours?.at ?? 0, mon = mondayOf(today), n = Math.round((+new Date(today) - +new Date(mon)) / 864e5) + 1;
  const sum = (from: string, k: number, f: (i: string) => number) => Array.from({ length: k }, (_, i) => f(addDays(from, i))).reduce((a, b) => a + b, 0);
  const series = (f: (i: string) => number) => Array.from({ length: 30 }, (_, i) => { const d = addDays(today, i - 29); return { d, v: f(d) }; });
  let streak = 0; for (let d = et(today) > 0 ? today : addDays(today, -1); et(d) > 0 || days[d]?.pausa === true; d = addDays(d, -1)) if (et(d) > 0) streak++;
  const all = Object.keys(days).filter((d) => et(d) > 0), total = all.reduce((a, d) => a + et(d), 0), prod = all.reduce((a, d) => a + (days[d]?.hours?.ep ?? 0), 0);
  const best = all.reduce<{ d: string; v: number } | null>((b, d) => (!b || et(d) > b.v ? { d, v: et(d) } : b), null);
  const dow = Array.from({ length: 7 }, (_, k) => { const v = all.filter((d) => (new Date(d + "T12:00").getDay() + 6) % 7 === k).map(et); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; });
  return { week: sum(mon, n, et), prevWeek: sum(addDays(mon, -7), n, et), avgDay: all.length ? total / all.length : 0, streak, best, total, productivity: total ? prod / total : null, estudio30: series(et), aleman30: series((i) => at(i) * 60), dow };
};
