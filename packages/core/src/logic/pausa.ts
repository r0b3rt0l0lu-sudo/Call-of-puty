import { addDays } from "../dates";
import type { Day, Days } from "../types";

/** Días en pausa (un viaje, una mala semana). Va en cada día y no en la configuración: así llega a todo lo que lee los días, también al aviso del servidor.
    `true` es el día entero: no entra en las medias. Una lista son solo esos hábitos: no cuentan en la nota. En los dos casos la racha se conserva, y lo que se marque esos días sí suma. */
export type EnPausa = true | string[];
export type Pausa = { desde: string; hasta: string; que: EnPausa };
export const MAX_PAUSA = 60;
/** ¿Entra este día en las medias? */
export const cuentaDia = (d?: Day): d is Day => !!d && d.pausa !== true;
/** ¿Está en pausa ese hábito ese día? */
export const pausado = (d: Day | undefined, k: string) => d?.pausa === true || (Array.isArray(d?.pausa) && d.pausa.includes(k));
/** Los hábitos que cuentan un día: sin los que están en pausa, salvo que se hayan hecho igualmente. */
export const activosDe = (d: Day | undefined, ids: string[]) => (Array.isArray(d?.pausa) ? ids.filter((k) => !pausado(d, k) || d!.habits?.[k]) : ids);
const lista = (p?: EnPausa | false) => (Array.isArray(p) ? [...p].sort().join() : p === true ? "*" : "");
const igual = (a?: Day, b?: Day) => lista(a?.pausa) === lista(b?.pausa);
/** Dos pausas sobre el mismo día se suman. */
export const juntaPausa = (a: Day["pausa"], b: EnPausa): EnPausa => (a === true || b === true ? true : [...new Set([...(a || []), ...b])]);
/** La pausa a la que pertenece un día: los días seguidos con lo mismo en pausa. */
export function pausaDe(days: Days, iso: string): Pausa | null {
  const que = days[iso]?.pausa; if (!que || !lista(que)) return null; let desde = iso, hasta = iso;
  while (igual(days[addDays(desde, -1)], days[iso])) desde = addDays(desde, -1);
  while (igual(days[addDays(hasta, 1)], days[iso])) hasta = addDays(hasta, 1);
  return { desde, hasta, que };
}
/** Las pausas en curso y las que vienen, por orden. */
export const pausasDesde = (days: Days, today: string): Pausa[] => Object.keys(days).filter((k) => k >= today && lista(days[k].pausa) && (k === today || !igual(days[addDays(k, -1)], days[k]))).sort().map((k) => pausaDe(days, k)!);
export const rangoDias = (desde: string, hasta: string): string[] => { const l: string[] = []; for (let d = desde; d <= hasta && l.length < MAX_PAUSA; d = addDays(d, 1)) l.push(d); return l; };
/** ¿Solo existe por la pausa? Al quitarla se borra: un día vacío contaría como un cero. */
export const soloPausa = (d?: Day) => !!d && Object.keys(d).every((k) => k === "pausa");
