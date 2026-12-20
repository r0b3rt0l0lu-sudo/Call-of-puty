/** Meta numérica opcional de un hábito: «8 vasos», «30 min»… Sin meta, el hábito es de hecho / no hecho. */
export type HabitGoal = { n: number; unit: string };
export const cleanGoals = (x: unknown, ids: string[]): Record<string, HabitGoal> => {
  const out: Record<string, HabitGoal> = {};
  if (!x || typeof x !== "object") return out;
  for (const [k, v] of Object.entries(x as Record<string, any>)) {
    const n = Math.round(Number(v?.n));
    if (ids.includes(k) && n >= 2 && n <= 999) out[k] = { n, unit: String(v?.unit ?? "").slice(0, 12) };
  }
  return out;
};
/** Cuánto suma cada toque: de uno en uno hasta 12, y a saltos mayores si la meta es grande. */
export const goalStep = (n: number): number => (n <= 12 ? 1 : n <= 60 ? 5 : 10);
/** Versión mínima de un hábito («5 minutos»): si no llegas a lo normal, esto también cuenta. */
export const cleanMins = (x: unknown, ids: string[]): Record<string, string> =>
  Object.fromEntries(Object.entries((x && typeof x === "object" ? x : {}) as Record<string, unknown>).map(([k, v]) => [k, String(v ?? "").trim().slice(0, 30)] as [string, string]).filter(([k, v]) => ids.includes(k) && v));
