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
