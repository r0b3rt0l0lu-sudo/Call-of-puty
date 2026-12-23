import { addDays } from "../dates";
import type { Days } from "../types";

export type IndCfg = { on: string[]; ahorro: number; sueno: number; pantalla: number }; // metas: € de la hucha, horas de sueño, tope de minutos de pantalla
export const IND_ALL: [string, string][] = [["pesa", "Pesa (entrenamientos)"], ["libro", "Libro (páginas)"], ["pasaporte", "Pasaporte (idioma)"], ["escudo", "Escudo (días limpios)"], ["planta", "Planta (días buenos)"], ["hucha", "Hucha (ahorro)"], ["luna", "Luna (sueño)"], ["bateria", "Batería (pantalla)"]];
export const IND_DEFAULT: IndCfg = { on: IND_ALL.map(([k]) => k), ahorro: 500, sueno: 8, pantalla: 120 };
export const cleanInd = (x: any): IndCfg => ({ on: Array.isArray(x?.on) ? x.on.filter((k: unknown) => IND_ALL.some(([i]) => i === k)) : IND_DEFAULT.on, ahorro: clamp(x?.ahorro, 1, 1e7, IND_DEFAULT.ahorro), sueno: clamp(x?.sueno, 1, 14, IND_DEFAULT.sueno), pantalla: clamp(x?.pantalla, 10, 1440, IND_DEFAULT.pantalla) });
const clamp = (v: unknown, lo: number, hi: number, d: number) => { const n = +(v as number); return Number.isFinite(n) && v !== "" && v != null ? Math.min(hi, Math.max(lo, n)) : d; };
const val = (days: Days, iso: string, k: string) => { const n = +((days[iso]?.ind as Record<string, number> | undefined)?.[k] ?? 0); return Number.isFinite(n) ? n : 0; };

/** Hucha: total ahorrado y fecha estimada de la meta según tu ritmo (€/día desde el primer apunte). */
export const savings = (days: Days, goal: number, today: string) => {
  const dates = Object.keys(days).filter((d) => val(days, d, "ahorro") !== 0).sort(), total = dates.reduce((a, d) => a + val(days, d, "ahorro"), 0);
  if (!dates.length) return { total: 0, pct: 0, eta: null as string | null };
  const span = Math.max(1, Math.round((+new Date(today) - +new Date(dates[0])) / 864e5) + 1), pace = total / span;
  return { total, pct: Math.min(1, Math.max(0, total / goal)), eta: total >= goal ? today : pace > 0 ? addDays(today, Math.ceil((goal - total) / pace)) : null };
};
/** Luna: fracción iluminada (horas dormidas / meta, tope 1) y media de 7 días. */
export const moonFill = (h: number, goal: number) => Math.min(1, Math.max(0, h / goal));
export const avg7 = (days: Days, today: string, k: string) => { const v = Array.from({ length: 7 }, (_, i) => val(days, addDays(today, -i), k)).filter((x) => x > 0); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
/** Batería: carga restante (1 = llena) según los minutos de pantalla frente al tope. */
export const batteryLevel = (min: number, cap: number) => Math.min(1, Math.max(0, 1 - min / cap));
export const dayInd = val;
