export type WGoal = { text: string; done?: boolean };
export type Week = { cats?: Record<string, WGoal[]>; big?: WGoal[]; [k: string]: unknown };
export const WEEK_RANKS: [number, string][] = [[9, "Semana excelente 🏆"], [7.5, "Muy buena semana 🔥"], [6, "Buena semana 💪"], [4, "Semana aceptable 🌱"], [2, "Semana por debajo de lo previsto 🌧️"], [0, "Semana sin completar 🚀"]];
export const weekRank = (n: number) => WEEK_RANKS.find(([m]) => n >= m)![1];
/** Nota de una categoría: hechos/total·10 (null si no tiene objetivos). */
export const catNota = (g?: WGoal[]) => (g && g.length ? Math.round((g.filter((x) => x.done).length / g.length) * 100) / 10 : null);
/** Nota semanal: media de las categorías que tienen objetivos (null si ninguna). */
export const weekNota = (w: Week | undefined, cats: string[]) => {
  const n = cats.map((c) => catNota(w?.cats?.[c])).filter((x): x is number => x != null);
  return n.length ? Math.round((n.reduce((a, b) => a + b, 0) / n.length) * 10) / 10 : null;
};
/** Copia objetivos de la semana anterior sin duplicar por texto y sin marcar. */
export const copyGoals = (cur: WGoal[] = [], prev: WGoal[] = []) => {
  const seen = new Set(cur.map((x) => x.text.trim().toLowerCase()));
  return [...cur, ...prev.filter((x) => !seen.has(x.text.trim().toLowerCase())).map((x) => ({ text: x.text, done: false }))];
};
