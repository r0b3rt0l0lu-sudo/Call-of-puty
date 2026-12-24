import { addDays } from "../dates";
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
export function setupState(c: AppConfig, days: Days, today: string): "videos" | "medida" | "al-dia" | null {
  if (c.setup?.light) return null; // durante la adaptación guía otra tarjeta (config/fase.ts)
  const s = c.setup ?? {}, hs = c.habits.map(([k]) => k), qs = c.questions.map(([k]) => k);
  if (s.pausa && today < addDays(s.pausa, ESPERA)) return null;
  if (s.revisado) return today >= addDays(s.revisado, CADA) ? "al-dia" : null;
  if (Object.values(days).filter((d) => answered(d, hs, qs)).length >= DIAS_USO) return "medida";
  return s.videos ? null : "videos";
}
/** ¿Empezó ya el cuestionario? No cuenta lo respondido al entrar: la ocupación y, quien firmó un compromiso, también el objetivo. */
export const empezado = (c: AppConfig) => Object.keys(c.ai?.perfil ?? {}).length > (c.compromiso ? 2 : 1);
/** Lo que la persona escribió y firmó al entrar. `firma`: trazo SVG dibujado con el dedo, o `t:` y el nombre escrito. Es simbólica. */
export type Compromiso = { texto: string; firma: string; fecha: string };
export const MAX_FIRMA = 6000;
const TRAZO = /^(M\d{1,3} \d{1,3}(L\d{1,3} \d{1,3})*)+$/;
export const cleanCompromiso = (x: any): Compromiso | undefined => {
  const texto = String(x?.texto ?? "").trim().slice(0, 160), f = String(x?.firma ?? ""), firma = f.startsWith("t:") ? f.slice(0, 42) : f.length <= MAX_FIRMA && TRAZO.test(f) ? f : "";
  return texto && firma && /^\d{4}-\d{2}-\d{2}$/.test(String(x?.fecha)) ? { texto, firma, fecha: x.fecha } : undefined;
};
