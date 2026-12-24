import { addDays } from "../dates";
import type { Days } from "../types";
import { pausado } from "./pausa";
export const SAVES_MAX = 2, SAVE_WINDOW = 30, SAVE_HOUR = 22;
const ok = (days: Days, iso: string, k: string) => { const x = days[iso]; return !!(x && (x.habits?.[k] || x.saved?.[k])); };
/** Los días en pausa no suman ni rompen. Racha actual hasta hoy; si hoy aún no está hecho, cuenta desde ayer. */
export const currentStreak = (days: Days, k: string, today: string): number => {
  let d = today; if (!ok(days, d, k)) d = addDays(d, -1);
  let n = 0; for (;; d = addDays(d, -1)) { if (ok(days, d, k)) n++; else if (!pausado(days[d], k)) break; }
  return n;
};
export const bestStreak = (days: Days, k: string, today: string): number => {
  const isos = Object.keys(days).filter((i) => i <= today && (ok(days, i, k) || pausado(days[i], k))).sort();
  let best = 0, run = 0, prev: string | null = null;
  for (const iso of isos) { run = (prev && addDays(prev, 1) === iso ? run : 0) + (ok(days, iso, k) ? 1 : 0); best = Math.max(best, run); prev = iso; }
  return best;
};
/** Salvavidas usados en los últimos 30 días. */
export const savesUsed = (days: Days, today: string) => {
  const from = addDays(today, -(SAVE_WINDOW - 1)); let used = 0, oldest: string | null = null;
  for (const [iso, x] of Object.entries(days)) {
    if (iso < from || iso > today) continue;
    const n = Object.values(x.saved ?? {}).filter(Boolean).length;
    if (n) { used += n; if (!oldest || iso < oldest) oldest = iso; }
  }
  return { used, oldest };
};
export const canSave = (days: Days, today: string, hour: number): boolean => hour >= SAVE_HOUR && savesUsed(days, today).used < SAVES_MAX;
export const MILESTONES = [3, 5, 7, 14, 30, 90, 365];
