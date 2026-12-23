import { guiaDe, type Momento } from "./crecimiento";
/** Pasos de las rutinas y su título. La SaaS deja activar/desactivar cada uno y añadir pasos propios; personal usa todos. */
export const AM_STEPS: [string, string][] = [["goals", "Objetivos del día"]];
export const PM_STEPS: [string, string][] = [["auto", "Autosugestión"], ["review", "Comunicación"], ["pepis", "Tentaciones"], ["stretch", "Estiramiento"], ["thanks", "Agradecimiento"]];
export type RoutineCfg = { off?: string[]; custom?: [string, string][]; /** Rutina de Crecimiento elegida: sus pasos se muestran en lugar de los demás. */ guia?: string };
export type Routines = { am?: RoutineCfg; /** Tarde: solo existe si se sigue una rutina de Crecimiento. */ md?: RoutineCfg; pm?: RoutineCfg; stretchMin?: number };
export const stepOn = (r: RoutineCfg | undefined, id: string) => !r?.off?.includes(id);
/** El paso está elegido y tiene contenido: sin la función de comunicación o sin nada que evitar, no se muestra. */
export const pasoActivo = (c: { routine?: Routines; features?: Record<string, boolean>; pepis: unknown[] }, r: Momento, id: string) => stepOn(c.routine?.[r], id) && (id !== "review" || c.features?.comunicacion !== false) && (id !== "pepis" || c.pepis.length > 0);
/** Saneado: solo ids conocidos, pasos propios únicos y acotados, estiramiento 1–30 min. */
export function cleanRoutines(x: any): Routines {
  const one = (k: Momento, r: any, known: [string, string][]): RoutineCfg => {
    const ids = new Set(known.map(([k]) => k)), seen = new Set<string>(), custom: [string, string][] = [];
    for (const c of Array.isArray(r?.custom) ? r.custom : []) { const k = String(c?.[0] ?? "").slice(0, 30).replace(/[^\w-]/g, ""), l = String(c?.[1] ?? "").slice(0, 80).trim(); if (k && l && !seen.has(k) && !ids.has(k) && custom.length < 6) { seen.add(k); custom.push([k, l]); } }
    return { off: (Array.isArray(r?.off) ? r.off : []).filter((k: unknown) => typeof k === "string" && ids.has(k)), custom, ...(guiaDe(k, r?.guia) && { guia: r.guia }) };
  };
  return { am: one("am", x?.am, AM_STEPS), md: one("md", { guia: x?.md?.guia }, []), pm: one("pm", x?.pm, PM_STEPS), stretchMin: Math.min(30, Math.max(1, Math.round(+x?.stretchMin || 5))) };
}
