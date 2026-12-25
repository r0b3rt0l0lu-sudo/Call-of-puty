import { guiaDe, type Momento } from "./crecimiento";
/** Pasos de las rutinas y su título. La SaaS deja activar/desactivar cada uno y añadir pasos propios; personal usa todos. */
export const AM_STEPS: [string, string][] = [["plan", "Escribir el día"], ["metas", "Un objetivo sobre cada cosa que se evita"], ["jura", "Juramento de sinceridad"], ["goals", "Objetivos del día"]];
/** Lo que se promete por la mañana y se comprueba por la noche junto a la personalidad de la mentira (`MENTIRA`). Los ids son los de la rutina anterior. */
export const JURAMENTO: [string, string][] = [["lie", "Prometo no decir ninguna mentira hoy"], ["gossip", "Prometo no decir de nadie, a sus espaldas, nada que no le diría a la cara"], ["tempt", "Prometo evitar la tentación de mentir"]];
export const MENTIRA = "t5";
export const PM_STEPS: [string, string][] = [["auto", "Autosugestión"], ["review", "Comunicación"], ["pepis", "Tentaciones"], ["facetas", "Puntuar las facetas del 1 al 5"], ["stretch", "Estiramiento"], ["thanks", "Agradecimiento"]];
/** Pasos que nadie ve hasta que los activa, sueltos o con una rutina de Crecimiento. */
export const OPCIONALES = { am: ["plan", "metas", "jura"], md: [] as string[], pm: ["facetas"] };
const ES_OPC = new Set([...OPCIONALES.am, ...OPCIONALES.pm]);
export type RoutineCfg = { off?: string[]; /** Pasos opcionales activados. */ on?: string[]; custom?: [string, string][]; /** Rutina de Crecimiento elegida: sus pasos se muestran en lugar de los demás. */ guia?: string };
export type Routines = { am?: RoutineCfg; /** Tarde: solo existe si se sigue una rutina de Crecimiento. */ md?: RoutineCfg; pm?: RoutineCfg; /** Personalidades que añadió «El día por escrito»: se van con ella si no se les ha cambiado el nombre. */ suma?: string[]; stretchMin?: number };
export const stepOn = (r: RoutineCfg | undefined, id: string) => (ES_OPC.has(id) ? !!r?.on?.includes(id) : !r?.off?.includes(id));
/** Activa o quita un paso, sea de serie u opcional. */
export const ponPaso = (r: RoutineCfg = {}, id: string, on: boolean): RoutineCfg => { const k = ES_OPC.has(id) ? "on" : "off", l = (r[k] ?? []).filter((x) => x !== id); return { ...r, [k]: (k === "on") === on ? [...l, id] : l }; };
/** Sin nada que evitar no hay a qué poner objetivos, ni juramento sin la personalidad de la mentira. */
export const tieneDatos = (pepis: unknown[], id: string) => (id === "jura" ? pepis.some((x) => (x as string[])[0] === MENTIRA) : (id !== "pepis" && id !== "metas") || pepis.length > 0);
/** El paso está elegido y tiene contenido: sin la función de comunicación o sin nada que evitar, no se muestra. */
export const pasoActivo = (c: { routine?: Routines; features?: Record<string, boolean>; pepis: unknown[] }, r: Momento, id: string) => stepOn(c.routine?.[r], id) && (id !== "review" || c.features?.comunicacion !== false) && tieneDatos(c.pepis, id);
/** Saneado: solo ids conocidos, pasos propios únicos y acotados, estiramiento 1–30 min. */
export function cleanRoutines(x: any): Routines {
  const one = (k: Momento, r: any, known: [string, string][]): RoutineCfg => {
    const ids = new Set(known.map(([k]) => k)), seen = new Set<string>(), custom: [string, string][] = [];
    for (const c of Array.isArray(r?.custom) ? r.custom : []) { const k = String(c?.[0] ?? "").slice(0, 30).replace(/[^\w-]/g, ""), l = String(c?.[1] ?? "").slice(0, 80).trim(); if (k && l && !seen.has(k) && !ids.has(k) && !(k === "promesa" && r.guia === "escrito") && custom.length < 6) { seen.add(k); custom.push([k, l]); } }
    const on = Array.isArray(r?.on) ? OPCIONALES[k].filter((id) => r.on.includes(id)) : undefined;
    return { ...(on && k !== "md" && { on }), off: (Array.isArray(r?.off) ? r.off : []).filter((k: unknown) => typeof k === "string" && ids.has(k)), custom, ...(guiaDe(k, r?.guia) && { guia: r.guia }) };
  };
  return { am: one("am", x?.am, AM_STEPS), md: one("md", { guia: x?.md?.guia }, []), pm: one("pm", x?.pm, PM_STEPS), ...(Array.isArray(x?.suma) && { suma: x.suma.map(String).slice(0, 5) }), stretchMin: Math.min(30, Math.max(1, Math.round(+x?.stretchMin || 5))) };
}
