import type { Day } from "../types";
/** Cierre del día: lo que se llenó, el hábito que más pesó y por cuál empezar mañana (el pendiente de más peso). */
export function cierreDia(d: Day, habits: [string, string][], peso: (k: string) => number) {
  const hechos = habits.filter(([k]) => d.habits?.[k]), pend = habits.filter(([k]) => !d.habits?.[k]);
  const max = (l: [string, string][]) => l.reduce<[string, string] | null>((b, h) => (!b || peso(h[0]) > peso(b[0]) ? h : b), null);
  return { hechos: hechos.length, total: habits.length, mejor: max(hechos)?.[1] ?? null, manana: max(pend)?.[1] ?? null };
}
