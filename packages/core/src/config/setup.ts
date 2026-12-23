import { addDays } from "../dates";
import { answered } from "../logic/nota";
import type { Days } from "../types";
import type { AppConfig } from "./runtime";

/** `done`: pasos ya vistos. `revisado`: día en que se terminó o se puso al día. `pausa`: día en que se pulsó «Más adelante». */
export type Setup = { done: string[]; revisado?: string; pausa?: string };
export type Modo = "completo" | "al-dia";
type Paso = { id: string; /** Solo se recorre si se cumple. */ si?: (c: AppConfig) => boolean; /** Cambia con el tiempo: se repasa en cada puesta al día. */ muda?: boolean };
const suya = (c: AppConfig) => !c.previa; // la rutina del creador ya trae estos ajustes
/** El onboarding completo, en orden. `id` = apartado de Personalizar (?p=). La entrada solo pide el tipo de día; todo lo demás está aquí. */
export const SETUP_STEPS: Paso[] = [
  { id: "ia" }, { id: "coach", muda: true }, { id: "habitos", si: suya, muda: true }, { id: "horario", si: suya, muda: true }, { id: "tiempo", si: suya, muda: true },
  { id: "rutinas", si: suya, muda: true }, { id: "preguntas", si: (c) => suya(c) && c.partes?.includes("diario") !== false }, { id: "tentaciones", si: suya }, { id: "idioma", si: suya }, { id: "hoy" },
];
export const pasosDe = (c: AppConfig, modo: Modo) => SETUP_STEPS.filter((p) => (modo === "completo" || p.muda) && p.si?.(c) !== false).map((p) => p.id);
const DIAS_USO = 3, CADA = 30, ESPERA = 14, dia = (v: unknown) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v) : undefined);
/** Las cuentas del onboarding anterior (llevan `start`) empiezan este de nuevo: allí «Ahora no» también contaba como visto. */
export const cleanSetup = (x: any): Setup => ({ done: x?.start ? [] : [...new Set<string>((Array.isArray(x?.done) ? x.done : []).map(String))].filter((d) => d === "tutoriales" || SETUP_STEPS.some((s) => s.id === d)), revisado: dia(x?.revisado), pausa: dia(x?.pausa) });
/** Al abrir un paso queda visto; con todos vistos, el onboarding está completo. */
export const veSetup = (c: AppConfig, id: string, today: string): Setup => { const s = cleanSetup(c.setup), done = [...new Set([...s.done, id])]; return { ...s, done, revisado: s.revisado ?? (pasosDe(c, "completo").every((p) => done.includes(p)) ? today : undefined) }; };
/** Lo que Hoy ofrece: los vídeos al empezar, el onboarding completo cuando ya se usa la aplicación (tres días con algo registrado) y una puesta al día cada mes. */
export function setupState(c: AppConfig, days: Days, today: string): "tutoriales" | Modo | null {
  const s = cleanSetup(c.setup), hs = c.habits.map(([k]) => k), qs = c.questions.map(([k]) => k);
  if (s.pausa && today < addDays(s.pausa, ESPERA)) return null;
  if (s.revisado) return today >= addDays(s.revisado, CADA) ? "al-dia" : null;
  if (Object.values(days).filter((d) => answered(d, hs, qs)).length >= DIAS_USO) return "completo";
  return s.done.includes("tutoriales") ? null : "tutoriales";
}
