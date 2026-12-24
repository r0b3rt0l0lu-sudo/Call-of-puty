import { guiaDe, type Momento } from "./crecimiento";
/** Pasos de las rutinas y su título. La SaaS deja activar/desactivar cada uno y añadir pasos propios; personal usa todos. */
export const AM_STEPS: [string, string][] = [["plan", "Escribir el día"], ["metas", "Un objetivo sobre cada cosa que se evita"], ["goals", "Objetivos del día"]];
export const PM_STEPS: [string, string][] = [["auto", "Autosugestión"], ["pepis", "Tentaciones"], ["review", "Comunicación"], ["facetas", "Puntuar las facetas del 1 al 5"], ["stretch", "Estiramiento"], ["thanks", "Agradecimiento"]];
/** Pasos de la rutina original que cada persona decide si activa. */
export const OPCIONALES = { am: ["plan", "metas"], md: [] as string[], pm: ["facetas"] };
const ES_OPC = new Set([...OPCIONALES.am, ...OPCIONALES.pm]);
export type RoutineCfg = { off?: string[]; /** Pasos opcionales activados. */ on?: string[]; custom?: [string, string][]; /** Rutina de Crecimiento elegida: sus pasos se muestran en lugar de los demás. */ guia?: string };
export type Routines = { am?: RoutineCfg; /** Tarde: solo existe si se sigue una rutina de Crecimiento. */ md?: RoutineCfg; pm?: RoutineCfg; stretchMin?: number };
export const stepOn = (r: RoutineCfg | undefined, id: string) => (ES_OPC.has(id) ? !!r?.on?.includes(id) : !r?.off?.includes(id));
/** Activa o quita un paso, sea de serie u opcional. */
export const ponPaso = (r: RoutineCfg = {}, id: string, on: boolean): RoutineCfg => { const k = ES_OPC.has(id) ? "on" : "off", l = (r[k] ?? []).filter((x) => x !== id); return { ...r, [k]: (k === "on") === on ? [...l, id] : l }; };
/** El paso está elegido y tiene contenido: sin la función de comunicación o sin nada que evitar, no se muestra. */
export const pasoActivo = (c: { routine?: Routines; features?: Record<string, boolean>; pepis: unknown[] }, r: Momento, id: string) => stepOn(c.routine?.[r], id) && (id !== "review" || c.features?.comunicacion !== false) && ((id !== "pepis" && id !== "metas") || c.pepis.length > 0);
/** Saneado: con `original`, a quien aún no ha decidido sobre los pasos opcionales se le activan. Solo ids conocidos, pasos propios únicos y acotados, estiramiento 1–30 min. */
export function cleanRoutines(x: any, original = false): Routines {
  const one = (k: Momento, r: any, known: [string, string][]): RoutineCfg => {
    const ids = new Set(known.map(([k]) => k)), seen = new Set<string>(), custom: [string, string][] = [];
    for (const c of Array.isArray(r?.custom) ? r.custom : []) { const k = String(c?.[0] ?? "").slice(0, 30).replace(/[^\w-]/g, ""), l = String(c?.[1] ?? "").slice(0, 80).trim(); if (k && l && !seen.has(k) && !ids.has(k) && custom.length < 6) { seen.add(k); custom.push([k, l]); } }
    const on = Array.isArray(r?.on) ? OPCIONALES[k].filter((id) => r.on.includes(id)) : original ? OPCIONALES[k] : undefined;
    return { ...(on && k !== "md" && { on }), off: (Array.isArray(r?.off) ? r.off : []).filter((k: unknown) => typeof k === "string" && ids.has(k)), custom, ...(guiaDe(k, r?.guia) && { guia: r.guia }) };
  };
  return { am: one("am", x?.am, AM_STEPS), md: one("md", { guia: x?.md?.guia }, []), pm: one("pm", x?.pm, PM_STEPS), stretchMin: Math.min(30, Math.max(1, Math.round(+x?.stretchMin || 5))) };
}
