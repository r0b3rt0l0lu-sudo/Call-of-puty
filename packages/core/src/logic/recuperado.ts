import { addDays, mondayOf } from "../dates";
import type { Days } from "../types";
import { rangeHours } from "./hours";

/** Lo que cuenta Android en las apps elegidas para Bloqueo: segundos por día desde `ini`. Un día que falta es un día sin usarlas. */
export type Historia = { ini: string; dias: Record<string, number> };
export type SemanaUso = { mon: string; /** Minutos en esas apps. */ uso: number; /** Minutos de estudio y trabajo. */ est: number };
/** Las últimas semanas con recuento, la más antigua primero, y cuánto se ha recuperado frente a la anterior (negativo si ha subido). Se comparan los mismos días, sin contar hoy, que está a medias; los lunes, las dos últimas semanas enteras. `desde`: cuándo se podrá comparar, si aún no se puede. */
export function recuperado(h: Historia, days: Days, today: string, n = 4): { semanas: SemanaUso[]; min: number | null; /** La comparación es de semanas enteras. */ entera: boolean; desde: string } {
  const uso = (de: string, k: number) => Array.from({ length: k }, (_, i) => h.dias[addDays(de, i)] ?? 0).reduce((a, b) => a + b, 0) / 60, hoy = mondayOf(today), semanas: SemanaUso[] = [];
  for (let i = n - 1; i >= 0; i--) { const mon = addDays(hoy, -7 * i); if (addDays(mon, 6) >= h.ini) semanas.push({ mon, uso: uso(mon, 7), est: rangeHours(days, mon, 7).et * 60 }); }
  const entera = today === hoy, mon = entera ? addDays(hoy, -7) : hoy, k = entera ? 7 : Math.round((+new Date(today) - +new Date(hoy)) / 864e5), base = mondayOf(addDays(h.ini, 6)); // el primer día se cuenta desde que se activa: solo vale una semana que empiece ya contando
  return { semanas, min: addDays(mon, -7) >= base ? uso(addDays(mon, -7), k) - uso(mon, k) : null, entera, desde: addDays(base, 8) };
}
