/** Cambio pendiente de enviar (sin conexión). `col` es "days" para patchDay. */
export type Op = { f: "patchDay" | "patchDoc" | "putDoc" | "deleteDoc"; a: any[] };
const setIn = (o: any, path: string[], v: unknown) => { let c = o; path.slice(0, -1).forEach((k) => (c = c[k] ??= {})); c[path[path.length - 1]] = v; };
const colOf = (op: Op) => (op.f === "patchDay" ? "days" : (op.a[0] as string));
/** Aplica sobre una colección ya leída los cambios pendientes de esa colección, para que tras recargar sin conexión se vea lo que marcaste. */
export function applyOps(rec: Record<string, any>, col: string, ops: Op[]): Record<string, any> {
  const out: Record<string, any> = structuredClone(rec ?? {});
  for (const op of ops) {
    if (colOf(op) !== col) continue;
    if (op.f === "patchDay") setIn((out[op.a[0]] ??= {}), op.a[1].map(String), op.a[2]);
    else if (op.f === "patchDoc") setIn((out[op.a[1]] ??= {}), op.a[2].map(String), op.a[3]);
    else if (op.f === "putDoc") out[op.a[1]] = op.a[2];
    else delete out[op.a[1]];
  }
  return out;
}

/** Clave de «mismo destino»: dos cambios con la misma clave se pisan, así que solo cuenta el último. */
const keyOf = (op: Op) => (op.f === "patchDay" ? ["d", op.a[0], ...op.a[1]] : op.f === "patchDoc" ? ["p", op.a[0], op.a[1], ...op.a[2]] : ["x", op.a[0], op.a[1]]).join("\u0000");
/** Añade un cambio a la cola quitando antes los anteriores que apuntan a lo mismo (marcar y desmarcar deja uno solo). */
export const pushOp = (q: Op[], op: Op): Op[] => { const k = keyOf(op); return [...q.filter((x) => keyOf(x) !== k), op]; };
