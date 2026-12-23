import { addDays } from "../dates";
import { answered } from "../logic/nota";
import type { Days } from "../types";
import type { AppConfig } from "./runtime";

/** `videos`: ya se han ofrecido. `revisado`: día en que se terminó «A su medida» o la última puesta al día. `pausa`: día en que se pulsó «Más adelante». */
export type Setup = { videos?: boolean; revisado?: string; pausa?: string };
/** Respuestas del cuestionario que cambian con el tiempo: son las que se repasan en la puesta al día. */
export const MUDAN = ["objetivo", "jornada", "tiempo", "sueno", "actividad", "freno"];
const DIAS_USO = 3, CADA = 30, ESPERA = 14, dia = (v: unknown) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v) : undefined);
export const cleanSetup = (x: any): Setup => ({ videos: x?.videos === true || undefined, revisado: dia(x?.revisado), pausa: dia(x?.pausa) });
/** Lo que Hoy OFRECE: los vídeos al empezar, «A su medida» tras tres días con algo registrado y la puesta al día cada mes. Los dos últimos se abren cuando se quiera, desde Más o Personalizar. */
export function setupState(c: AppConfig, days: Days, today: string): "videos" | "medida" | "al-dia" | null {
  const s = c.setup ?? {}, hs = c.habits.map(([k]) => k), qs = c.questions.map(([k]) => k);
  if (s.pausa && today < addDays(s.pausa, ESPERA)) return null;
  if (s.revisado) return today >= addDays(s.revisado, CADA) ? "al-dia" : null;
  if (Object.values(days).filter((d) => answered(d, hs, qs)).length >= DIAS_USO) return "medida";
  return s.videos ? null : "videos";
}
