import { addDays, fromIso } from "../dates";
import type { Days } from "../types";
import { pausado } from "./pausa";

export type Patron = { id: string; dow: number; miss: number; total: number };
/** El día de la semana en que más se te cae un hábito (últimas `weeks` semanas, hasta ayer). Solo si hay ≥4 muestras y falla ≥75 %. */
export function patronFlojo(days: Days, today: string, ids: string[], weeks = 8): Patron | null {
  let best: Patron | null = null;
  for (const id of ids) {
    const n = Array(7).fill(0), m = Array(7).fill(0);
    for (let i = 1; i <= weeks * 7; i++) {
      const d = addDays(today, -i), day = days[d];
      if (!day || pausado(day, id)) continue; // día sin registro o en pausa: no cuenta ni como fallo
      const w = fromIso(d).getDay(); n[w]++; if (!day.habits?.[id]) m[w]++;
    }
    for (let w = 0; w < 7; w++) {
      if (n[w] < 4 || m[w] / n[w] < 0.75) continue;
      if (!best || m[w] / n[w] > best.miss / best.total || (m[w] / n[w] === best.miss / best.total && n[w] > best.total)) best = { id, dow: w, miss: m[w], total: n[w] };
    }
  }
  return best;
}
