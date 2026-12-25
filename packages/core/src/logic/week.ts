export type WGoal = { text: string; done?: boolean; /** En pausa: no cuenta en la nota de la semana. */ pausa?: boolean };
export type Week = { cats?: Record<string, WGoal[]>; big?: WGoal[]; [k: string]: unknown };
export const WEEK_RANKS: [number, string][] = [[9, "Semana excelente 🏆"], [7.5, "Muy buena semana 🔥"], [6, "Buena semana 💪"], [4, "Semana aceptable 🌱"], [2, "Semana por debajo de lo previsto 🌧️"], [0, "Semana sin completar 🚀"]];
export const weekRank = (n: number) => WEEK_RANKS.find(([m]) => n >= m)![1];
/** Nota de una categoría: hechos/total·10 (null si no tiene objetivos). */
export const catNota = (l?: WGoal[]) => { const g = (l ?? []).filter((x) => !x.pausa || x.done); return g.length ? Math.round((g.filter((x) => x.done).length / g.length) * 100) / 10 : null; };
/** Nota semanal: media de los grupos que tienen objetivos (null si ninguno). Hoy solo hay uno, `rutina`; las semanas antiguas conservan sus áreas y, con ellas, su nota. */
export const weekNota = (w: Week | undefined) => {
  const n = Object.values(w?.cats ?? {}).map(catNota).filter((x): x is number => x != null);
  return n.length ? Math.round((n.reduce((a, b) => a + b, 0) / n.length) * 10) / 10 : null;
};
type ConArea = WGoal & { cat?: string };
/** Objetivos rutinarios en una sola lista. Los de las antiguas áreas (familia, novio…) salen aquí y recuerdan de cuál venían. */
export const rutinarios = (w?: Week): ConArea[] => Object.entries(w?.cats ?? {}).flatMap(([cat, l]) => (l ?? []).map((g) => ({ ...g, cat })));
/** Lo contrario: cada objetivo vuelve a su área y los nuevos van a `rutina`. */
export const aCats = (l: ConArea[]): Record<string, WGoal[]> => { const o: Record<string, WGoal[]> = {}; for (const { cat = "rutina", ...g } of l) (o[cat] ??= []).push(g); return o; };
/** Copia objetivos de la semana anterior sin duplicar por texto y sin marcar. */
export const copyGoals = (cur: WGoal[] = [], prev: WGoal[] = []) => {
  const seen = new Set(cur.map((x) => x.text.trim().toLowerCase()));
  return [...cur, ...prev.filter((x) => !seen.has(x.text.trim().toLowerCase())).map((x) => ({ text: x.text, done: false, ...(x.pausa && { pausa: true }) }))];
};
