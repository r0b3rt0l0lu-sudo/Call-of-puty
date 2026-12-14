import type { Day, Task } from "../types";
import { RANKS } from "../types";

/** Peso 1–3 de un hábito en un día; días antiguos sin copia `hw` pesan 1. */
export const hwOf = (d: Day | undefined, k: string): number => {
  const w = d && d.hw ? +d.hw[k] : 1;
  return w >= 1 && w <= 3 ? w : 1;
};
/** Puntos de hábitos, normalizados a «nº de hábitos» puntos. */
export const habPts = (d: Day, habitIds: string[]): number => {
  const h = d.habits ?? {};
  const tot = habitIds.reduce((s, k) => s + hwOf(d, k), 0);
  return tot ? (habitIds.reduce((s, k) => s + (h[k] ? hwOf(d, k) : 0), 0) * habitIds.length) / tot : 0;
};
export const impOf = (t?: Pick<Task, "imp">): 1 | 2 | 3 => { const v = +(t?.imp ?? 0); return (v >= 1 && v <= 3 ? v : 2) as 1 | 2 | 3; };
/** Las tareas valen 1 punto cada una, repartido según importancia. */
export const taskPts = (tasks: Task[] = []): number => {
  const tot = tasks.reduce((a, t) => a + impOf(t), 0);
  return tot ? (tasks.length * tasks.filter((t) => t.done).reduce((a, t) => a + impOf(t), 0)) / tot : 0;
};
export const taskShare = (tasks: Task[], t: Task): number => {
  const tot = tasks.reduce((a, x) => a + impOf(x), 0);
  return tot ? Math.round((impOf(t) / tot) * 100) : 0;
};
/** Nota 0–10 con un decimal. */
export const notaOf = (d: Day, habitIds: string[], questionIds: string[]): number => {
  const tasks = d.tasks ?? [], a = d.answers ?? {};
  const all = habitIds.length + tasks.length + questionIds.length;
  const pts = habPts(d, habitIds) + taskPts(tasks) + questionIds.filter((k) => a[k] === "si").length;
  return all ? Math.round((pts / all) * 100) / 10 : 0;
};
export const rankOf = (nota: number): string => RANKS.find(([min]) => nota >= min)![1];
export const colorOf = (n: number): "oro" | "verde" | "amarillo" | "rojo" => (n >= 9 ? "oro" : n >= 6 ? "verde" : n >= 4 ? "amarillo" : "rojo");

/** ¿Se respondió algo ese día? */
export const answered = (d: Day | undefined, habitIds: string[], questionIds: string[]): boolean => {
  if (!d) return false;
  const h = d.habits ?? {}, a = d.answers ?? {};
  return habitIds.some((k) => h[k]) || (d.tasks ?? []).some((t) => t.done) || questionIds.some((k) => a[k]) || Object.values(d.saved ?? {}).some(Boolean);
};
/** Un día cuenta para las medias; hoy solo si están contestadas TODAS las preguntas. */
export const counts = (iso: string, d: Day | undefined, today: string, habitIds: string[], questionIds: string[]): boolean => {
  if (iso > today || !answered(d, habitIds, questionIds)) return false;
  return iso === today ? questionIds.every((k) => (d!.answers ?? {})[k]) : true;
};

/** Rutina: cuántas de n casillas están completas. */
export const stepsDone = (flags: boolean[]) => flags.filter(Boolean).length;
/** Liar: cae si mintió o chismorreó (preguntas inversas); necesita ambas respondidas. */
export const liarCalc = (l?: { lie?: string; gossip?: string }): "ok" | "fall" | null =>
  !l || !l.lie || !l.gossip ? null : l.lie === "si" || l.gossip === "si" ? "fall" : "ok";
/** Plan de la mañana: 1 si todo verdad, 0.5 mixto, 0 si nada. */
export const planCalc = (r: Record<string, boolean | undefined> | undefined, n: number): "si" | "medias" | "no" | null => {
  const v = Object.values(r ?? {}).filter((x) => x !== undefined); if (!n || v.length < n) return null;
  const t = v.filter(Boolean).length; return t === n ? "si" : t === 0 ? "no" : "medias";
};
