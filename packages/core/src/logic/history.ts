import { addDays } from "../dates";
import type { Days } from "../types";

type D = Record<string, any>;
/** Días hacia atrás desde `today` (incluido), más reciente primero. */
const back = (today: string, n: number) => Array.from({ length: n }, (_, i) => addDays(today, -i));
export const pepiState = (d: D | undefined, k: string): "ok" | "fall" | null => (d?.pepi?.[k] === "ok" || d?.pepi?.[k] === "fall" ? d.pepi[k] : null);
/** Racha de días limpios de un pepi (cuenta hacia atrás hasta la primera caída; los días sin dato cortan). */
export const cleanStreak = (days: Days, today: string, k: string): number => {
  let n = 0; for (const iso of back(today, 365)) { const s = pepiState(days[iso], k); if (s === "ok") n++; else if (s === "fall" || iso !== today) break; } return n;
};
export const falls = (days: Days, today: string, k: string, n: number) => back(today, n).filter((i) => pepiState(days[i], k) === "fall").length;
/** Media de una virtud (1-5) en los últimos 7 días y en los 7 anteriores. */
export const virtueAvg = (days: Days, today: string, k: string) => {
  const avg = (from: string) => { const v = Array.from({ length: 7 }, (_, i) => days[addDays(from, -i)]?.v as D | undefined).map((x) => +x?.[k]?.s).filter((x) => x >= 1 && x <= 5); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const cur = avg(today), prev = avg(addDays(today, -7)); return { cur, prev, delta: cur != null && prev != null ? cur - prev : null };
};
/** Resumen de mentiras de los últimos 7 días. */
export const liarWeek = (days: Days, today: string) => {
  const ds = back(today, 7).map((i) => days[i]?.liar as D | undefined).filter(Boolean) as D[];
  return { lie: ds.filter((l) => l.lie === "si").length, gossip: ds.filter((l) => l.gossip === "si").length, avoided: ds.filter((l) => l.tempt === "si").length, tempted: ds.filter((l) => l.tempt).length };
};
/** % de cumplimiento del plan (si=1, medias=.5) en los últimos 7 días con dato. */
export const planPct = (days: Days, today: string): number | null => {
  const v = back(today, 7).map((i) => days[i]?.planCalc).filter(Boolean).map((p) => (p === "si" ? 1 : p === "medias" ? 0.5 : 0));
  return v.length ? Math.round((v.reduce((a: number, b) => a + b, 0) / v.length) * 100) : null;
};
