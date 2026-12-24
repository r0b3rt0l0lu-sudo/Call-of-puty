import { addDays, fromIso } from "../dates";
import type { Days } from "../types";
import { pausado } from "./pausa";
import type { WGoal } from "./week";

export type GridRow = { id: string; cells: (boolean | null)[]; done: number; total: number };
/** Rejilla hábito × día de los n días que terminan en `end`. null = ese día no tiene datos o está en pausa (no es lo mismo que «no hecho»). */
export function habitGrid(days: Days, habitIds: string[], end: string, n = 7): { dates: string[]; rows: GridRow[] } {
  const dates = Array.from({ length: n }, (_, i) => addDays(end, i - n + 1));
  const rows = habitIds.map((id) => {
    const cells = dates.map((d) => (days[d]?.habits?.[id] ? true : days[d] && !pausado(days[d], id) ? false : null));
    return { id, cells, done: cells.filter((c) => c === true).length, total: cells.filter((c) => c != null).length };
  });
  return { dates, rows };
}

/** Semana que se revisa: la actual de viernes a domingo; el resto de días, la que acaba de terminar. */
export function reviewMonday(today: string): string {
  const dow = (fromIso(today).getDay() + 6) % 7, mon = addDays(today, -dow);
  return dow >= 4 ? mon : addDays(mon, -7);
}

export const REVIEW_MODES = [["trabajo", "Trabajo"], ["estudio", "Estudio"], ["comunicacion", "Comunicación"]] as const;
export type ReviewMode = (typeof REVIEW_MODES)[number][0];
export const COMM_CRITERIA: [string, string][] = [["escucha", "Escuchar sin interrumpir"], ["claridad", "Claridad al explicar"], ["empatia", "Empatía"], ["tono", "Tono y calma"], ["asertividad", "Expresar mi opinión"], ["cumplir", "Cumplir lo prometido"]];
export type WeekReview = { bien?: string; mal?: string; notas?: string; cargas?: string; ratings?: Record<string, number>; fallos?: number };
/** Objetivos de la semana siguiente que salen de la revisión (más los disruptivos, que ya viven en `big`). */
export type Rev = Partial<Record<ReviewMode, WGoal[]>>;

/** Lo que la IA necesita: objetivos de la revisión sin cumplir, para el plan y el Coach. */
export const pendingRev = (rev?: Rev) => Object.fromEntries(Object.entries(rev ?? {}).map(([k, l]) => [k, (l ?? []).filter((g) => !g.done && !g.pausa).map((g) => g.text)]).filter(([, l]) => (l as string[]).length));

/** Media de las notas de comunicación (1–5) de una revisión; null si no puntuó ninguna. */
export const ratingAvg = (r?: WeekReview) => { const v = Object.values(r?.ratings ?? {}); return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : null; };

export type WeekCard = { dates: string[]; rows: (GridRow & { label: string })[]; done: number; total: number; pct: number };
/** Datos de la imagen para compartir: solo nombres y marcas de los hábitos elegidos. Los días sin datos no cuentan en el total. */
export function weekCard(days: Days, habits: [string, string][], end: string): WeekCard {
  const { dates, rows } = habitGrid(days, habits.map(([k]) => k), end), sum = (k: "done" | "total") => rows.reduce((a, r) => a + r[k], 0), done = sum("done"), total = sum("total");
  return { dates, rows: rows.map((r, i) => ({ ...r, label: habits[i][1] })), done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}
/** Tramos seguidos de días cumplidos: [primer día, cuántos]. */
export function runs(cells: (boolean | null)[]): [number, number][] {
  const out: [number, number][] = [];
  cells.forEach((c, i) => { if (!c) return; if (cells[i - 1]) out[out.length - 1][1]++; else out.push([i, 1]); });
  return out;
}
