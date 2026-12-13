import { addDays } from "../dates";
import type { Day } from "../types";
export const EDIT_FROM = 0, EDIT_TO = 10;
/** Ventana para corregir AYER: de 00:00 a 10:00 del día siguiente. */
export const editWin = (current: string, today: string, hour: number): boolean =>
  current === addDays(today, -1) && hour >= EDIT_FROM && hour < EDIT_TO;
/** Desbloqueado si dentro de la ventana y hay un motivo registrado hoy. */
export const editUnlocked = (current: string, today: string, hour: number, d: Day): boolean =>
  editWin(current, today, hour) && (d.edits ?? []).some((e) => e && e.on === today);
export const dayLocked = (current: string, today: string, hour: number, d: Day): boolean =>
  current < today && !editUnlocked(current, today, hour, d);
/** Motivo obligatorio (≥3 caracteres, máx. 300). Devuelve el edit o null. */
export const makeEdit = (reason: string, today: string, now: number) => {
  const r = reason.trim();
  return r.length < 3 ? null : { on: today, at: now, reason: r.slice(0, 300) };
};
