/** Pasos de las rutinas y su título. La SaaS deja activar/desactivar cada uno y añadir pasos propios; personal usa todos. */
export const AM_STEPS: [string, string][] = [["plan", "¿Cómo quieres que sea el día?"], ["brief", "Resumen diario"], ["goals", "Tres objetivos del día"], ["promise", "Promesa de honestidad"]];
export const PM_STEPS: [string, string][] = [["auto", "Autosugestión"], ["review", "Repaso del plan de la mañana"], ["pepis", "Tentaciones"], ["virtues", "Virtudes"], ["goalsReview", "Objetivos y estudio"], ["stretch", "Estiramiento"], ["thanks", "Agradecer"]];
export type RoutineCfg = { off?: string[]; custom?: [string, string][] };
export type Routines = { am?: RoutineCfg; pm?: RoutineCfg; stretchMin?: number };
export const stepOn = (r: RoutineCfg | undefined, id: string) => !r?.off?.includes(id);
/** Saneado: solo ids conocidos, pasos propios únicos y acotados, estiramiento 1–30 min. */
export function cleanRoutines(x: any): Routines {
  const one = (r: any, known: [string, string][]): RoutineCfg => {
    const ids = new Set(known.map(([k]) => k)), seen = new Set<string>(), custom: [string, string][] = [];
    for (const c of Array.isArray(r?.custom) ? r.custom : []) { const k = String(c?.[0] ?? "").slice(0, 30).replace(/[^\w-]/g, ""), l = String(c?.[1] ?? "").slice(0, 80).trim(); if (k && l && !seen.has(k) && !ids.has(k) && custom.length < 6) { seen.add(k); custom.push([k, l]); } }
    return { off: (Array.isArray(r?.off) ? r.off : []).filter((k: unknown) => typeof k === "string" && ids.has(k)), custom };
  };
  return { am: one(x?.am, AM_STEPS), pm: one(x?.pm, PM_STEPS), stretchMin: Math.min(30, Math.max(1, Math.round(+x?.stretchMin || 5))) };
}
