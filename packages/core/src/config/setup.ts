import { addDays } from "../dates";
import { PASES } from "../logic/aflojar";
import { answered } from "../logic/nota";
import type { Days } from "../types";
import type { AppConfig } from "./runtime";

/** `videos`: ya se han ofrecido. `revisado`: día en que se terminó «A su medida» o la última puesta al día. `pausa`: día en que se pulsó «Más adelante». */
export type Setup = { videos?: boolean; revisado?: string; pausa?: string; /** Primer día en la disposición sencilla. Sin él, disposición total: así quien ya usaba la app no nota nada. */ light?: string; /** Día en que se cerró la recomendación de pasar a la total. */ aviso?: string };
/** Respuestas del cuestionario que cambian con el tiempo: son las que se repasan en la puesta al día. */
export const MUDAN = ["objetivo", "jornada", "tiempo", "sueno", "actividad", "freno"];
const DIAS_USO = 3, CADA = 30, ESPERA = 14, dia = (v: unknown) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v) : undefined);
export const cleanSetup = (x: any): Setup => ({ videos: x?.videos === true || undefined, revisado: dia(x?.revisado), pausa: dia(x?.pausa), light: dia(x?.light), aviso: dia(x?.aviso) });
/** Lo que Hoy OFRECE: los vídeos al empezar, «A su medida» tras tres días con algo registrado y la puesta al día cada mes. Los dos últimos se abren cuando se quiera, desde Más o Personalizar. */
export function setupState(c: AppConfig, days: Days, today: string): "videos" | "medida" | "al-dia" | "compromiso" | null {
  if (days[today]?.pausa === true) return null;
  if (c.setup?.light) return null; // durante la adaptación guía otra tarjeta (config/fase.ts)
  const s = c.setup ?? {}, hs = c.habits.map(([k]) => k), qs = c.questions.map(([k]) => k);
  if (s.pausa && today < addDays(s.pausa, ESPERA)) return null;
  if (c.compromiso && (c.compromiso.rota || today >= renuevaDesde(c.compromiso))) return "compromiso";
  if (s.revisado) return today >= addDays(s.revisado, CADA) ? "al-dia" : null;
  if (Object.values(days).filter((d) => answered(d, hs, qs)).length >= DIAS_USO) return "medida";
  return s.videos ? null : "videos";
}
/** ¿Empezó ya el cuestionario? No cuenta lo respondido al entrar: la ocupación y, quien firmó un compromiso, también el objetivo. */
export const empezado = (c: AppConfig) => Object.keys(c.ai?.perfil ?? {}).length > (c.compromiso ? 2 : 1);
/** Lo que la persona escribió y firmó al entrar. `firma`: trazo SVG dibujado con el dedo, o `t:` y el nombre escrito. Es simbólica. */
export type Compromiso = { texto: string; firma: string; fecha: string; /** Día en que se perdió la firma por aflojar el bloqueo con la opción dura; `firma` queda vacía hasta que se firme de nuevo. */ rota?: string; /** Los anteriores, del más reciente al más antiguo. */ antes?: Anterior[] };
export type Anterior = { texto: string; fecha: string; hasta: string; hechos: number; dias: number };
export const CADA_COMPROMISO = 90;
export const renuevaDesde = (k: Compromiso) => addDays(k.fecha, CADA_COMPROMISO);
const nat = (v: unknown) => Math.min(9999, Math.max(0, Math.round(+(v as number)) || 0));
const cleanAntes = (l: unknown): Anterior[] => (Array.isArray(l) ? l : []).map((x) => ({ texto: String(x?.texto ?? "").trim().slice(0, 160), fecha: dia(x?.fecha) ?? "", hasta: dia(x?.hasta) ?? "", hechos: nat(x?.hechos), dias: nat(x?.dias) })).filter((x) => x.texto && x.fecha && x.hasta).slice(0, 8);
export const MAX_FIRMA = 6000;
const TRAZO = /^(M\d{1,3} \d{1,3}(L\d{1,3} \d{1,3})*)+$/;
export const cleanCompromiso = (x: any): Compromiso | undefined => {
  const texto = String(x?.texto ?? "").trim().slice(0, 160), f = String(x?.firma ?? ""), antes = cleanAntes(x?.antes), rota = dia(x?.rota), firma = rota ? "" : f.startsWith("t:") ? f.slice(0, 42) : f.length <= MAX_FIRMA && TRAZO.test(f) ? f : "";
  return texto && (firma || rota) && /^\d{4}-\d{2}-\d{2}$/.test(String(x?.fecha)) ? { texto, firma, fecha: x.fecha, ...(rota && { rota }), ...(antes.length > 0 && { antes }) } : undefined;
};
/** El precio de aflojar el bloqueo. `duro`: la firma, así que sin ella no hay opción dura. `pases`: veces que se ha evitado perderla; no se reinicia. */
export type AjusteBloqueo = { duro?: true; pases?: number };
export const cleanBloqueo = (x: any, k?: Compromiso): AjusteBloqueo | undefined => { const pases = Math.min(PASES, nat(x?.pases)), duro = x?.duro === true && !!k?.firma; return duro || pases ? { ...(duro && { duro }), ...(pases && { pases }) } : undefined; };
