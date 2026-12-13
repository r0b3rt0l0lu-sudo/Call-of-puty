import type { Days, Task } from "../types";
export const taskKey = (x?: Pick<Task, "text">) => String(x?.text ?? "").trim().toLowerCase();
/**
 * Arrastre: las tareas sin hacer del último día anterior CON tareas pasan a hoy.
 * `carriedKeys` recuerda lo arrastrado para que una tarea borrada hoy no reaparezca.
 * Los días «legacy» (carried sin carriedKeys) no vuelven a añadir nada.
 */
export const computeCarry = (days: Days, today: string): { add: Task[]; keys: string[]; prev?: string } => {
  const prev = Object.keys(days).filter((k) => k < today && (days[k].tasks ?? []).length).sort().pop();
  const pend = prev ? days[prev].tasks!.filter((x) => x && !x.done && taskKey(x)) : [];
  const td = days[today];
  const legacy = !!(td && td.carried && !Array.isArray(td.carriedKeys));
  const seen = new Set([...(td?.carriedKeys ?? []), ...(td?.tasks ?? []).map(taskKey)]);
  const add: Task[] = legacy ? [] : pend.filter((x) => !seen.has(taskKey(x))).map((x) => ({ text: x.text, done: false, from: x.from || prev!, ...(x.q ? { q: x.q } : {}), ...(x.imp ? { imp: x.imp } : {}) }));
  const keys = [...new Set([...(td?.carriedKeys ?? []), ...pend.map(taskKey)])];
  return { add, keys, prev };
};
