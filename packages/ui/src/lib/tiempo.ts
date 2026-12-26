import { addMinutes, claveSesion, rate, sumaHoras, type Color, type Crono, type Day, type Exam, type Session } from "@midia/core";
import { loadCol, loadDays, patchDay, patchDoc, putDoc } from "./store";

const K = "midia:crono"; // con el prefijo «midia:» se borra al cerrar la sesión
export const leeCrono = (): Crono | null => { try { return JSON.parse(localStorage.getItem(K) ?? "null"); } catch { return null; } };
export const guardaCrono = (c: Crono | null) => { if (c) localStorage.setItem(K, JSON.stringify(c)); else localStorage.removeItem(K); dispatchEvent(new Event("crono")); }; // Bloqueo cierra apps mientras corre

type H = NonNullable<Day["hours"]>;
/** Relee el día antes de escribir: las horas se cambian desde varias pantallas. */
export async function cambiaHoras(iso: string, f: (h: H) => H): Promise<H> {
  const d = (await loadDays())[iso] ?? {}, h = f(d.hours ?? {}); await patchDay(iso, d, ["hours"], h); return h;
}
type Pool = Record<string, Record<string, number>>;
/** Suma (o resta) una sesión hecha: al tema de su examen o a la bolsa de la asignatura y, si no se cronometró, a las horas del día. Devuelve lo sumado, para poder restarlo después. */
export async function acredita(s: Session, iso: string, sign: 1 | -1): Promise<Session["credit"]> {
  const c = sign === 1 ? { exam: s.exam, subj: s.subj, topic: s.topic, iso, min: s.min, h: s.crono ? 0 : s.min } : s.credit; if (!c) return;
  const e = c.exam ? ((await loadCol("exams"))[c.exam] as Exam | undefined) : undefined, ti = (e?.topics ?? []).findIndex((t) => t.name === c.topic);
  if (e) { if (ti >= 0) await patchDoc("exams", c.exam!, ["topics", ti, "cells", c.iso], addMinutes(e.topics![ti], c.iso, sign * c.min).cells![c.iso]); }
  else if (c.subj) { const pool: Pool = (await loadCol("subjhours")).main?.pool ?? {}, cell = (pool[c.subj] ??= {}); cell[c.iso] = Math.max(0, (cell[c.iso] ?? 0) + sign * c.min); await putDoc("subjhours", "main", { pool }); }
  if (c.h) await cambiaHoras(c.iso, (h) => sumaHoras(h, (sign * c.h!) / 60, (sign * c.h!) / 60));
  return sign === 1 ? c : undefined;
}
/** Cómo ha salido una sesión: queda en ella y, si es de un tema de examen, también en la casilla de ese día. */
export async function valora(s: Session, iso: string, color: Color | null, note?: string): Promise<Session> {
  const e = color && s.exam ? ((await loadCol("exams"))[s.exam] as Exam | undefined) : undefined, ti = (e?.topics ?? []).findIndex((t) => t.name === s.topic);
  if (e && ti >= 0) await patchDoc("exams", s.exam!, ["topics", ti, "cells", iso], rate(e.topics![ti], iso, color!).cells![iso]);
  return { ...s, fb: { ratings: { ...s.fb?.ratings, ...(color && { [claveSesion(s)]: color }) }, note: (note ?? s.fb?.note ?? "").slice(0, 400), at: Date.now() } };
}
/** Al parar el cronómetro de una sesión queda hecha, con los minutos efectivos de verdad. */
export async function cierraSesion(iso: string, id: string, min: number) {
  const list: Session[] = (await loadCol("sessions"))[iso]?.list ?? [], s = list.find((x) => x.id === id); if (!s) return;
  if (s.done) await acredita(s, iso, -1);
  const n: Session = { ...s, done: true, crono: true, min: Math.max(1, Math.round((s.crono ? s.min : 0) + min)) };
  n.credit = await acredita(n, iso, 1); await patchDoc("sessions", iso, ["list"], list.map((x) => (x.id === id ? n : x)));
}
