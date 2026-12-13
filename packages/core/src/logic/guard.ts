// Mezcla campo a campo: lo que no has tocado aquí lo manda el servidor. Evita que una pestaña vieja pise datos nuevos.
const stable = (v: unknown): string => Array.isArray(v) ? "[" + v.map(stable).join(",") + "]" : v && typeof v === "object" ? "{" + Object.keys(v as object).sort().filter((k) => (v as any)[k] !== undefined).map((k) => JSON.stringify(k) + ":" + stable((v as any)[k])).join(",") + "}" : JSON.stringify(v === undefined ? null : v);
const same = (a: unknown, b: unknown) => stable(a) === stable(b);
export const mergeObj = (local: any = {}, base: any = {}, server: any = {}) => {
  const out: any = {};
  for (const k of new Set([...Object.keys(local), ...Object.keys(base), ...Object.keys(server)])) {
    if (same(local[k], base[k])) { if (server[k] !== undefined) out[k] = server[k]; }
    else if (local[k] !== undefined) out[k] = local[k];
  }
  return out;
};
export const mergeDay = (local: any, base: any, server: any) => {
  const out = mergeObj(local, base, server);
  const lr = local.routine ?? {}, br = base.routine ?? {}, sr = server.routine ?? {};
  if (local.routine || server.routine) out.routine = { am: mergeObj(lr.am, br.am, sr.am), pm: mergeObj(lr.pm, br.pm, sr.pm) };
  return out;
};
