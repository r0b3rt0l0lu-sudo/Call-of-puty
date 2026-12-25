import { addDays } from "../dates";
import type { Days } from "../types";

type D = Record<string, any>;
/** Días hacia atrás desde `today` (incluido), más reciente primero. */
const back = (today: string, n: number) => Array.from({ length: n }, (_, i) => addDays(today, -i));
export const pepiState = (d: D | undefined, k: string): "ok" | "fall" | null => (d?.pepi?.[k] === "ok" || d?.pepi?.[k] === "fall" ? d.pepi[k] : null);
/** Racha de días limpios de un pepi (cuenta hacia atrás hasta la primera caída; los días sin dato cortan). */
export const cleanStreak = (days: Days, today: string, k: string): number => {
  let n = 0; for (const iso of back(today, 365)) { const s = pepiState(days[iso], k); if (s === "ok") n++; else if (s === "fall" || (iso !== today && days[iso]?.pausa !== true)) break; } return n;
};
export const falls = (days: Days, today: string, k: string, n: number) => back(today, n).filter((i) => pepiState(days[i], k) === "fall").length;
