import { addDays, fromIso, isoDate } from "../dates";

/** Lo que el onboarding corto deja para después: una pregunta por paso, repartidas en los primeros días. `step` = índice en el asistente. */
export const SETUP_STEPS = [
  { id: "preguntas", step: 1, title: "Tus preguntas de cada noche", why: "Son las de sí/no que verás antes de dormir. Ya tienes unas de ejemplo; quita o cambia las que no te sirvan." },
  { id: "rutinas", step: 6, title: "Tus rutinas de mañana y noche", why: "Elige qué pasos quieres al empezar y al acabar el día. Puedes añadir los tuyos." },
  { id: "tentaciones", step: 2, title: "Lo que quieres evitar", why: "Apunta lo que se te cuela (móvil, comer de más…) y la app contará tus días limpios." },
  { id: "semana", step: 3, title: "Las áreas de tu semana", why: "Trabajo, salud, familia… Cada semana pondrás un objetivo en cada una." },
  { id: "idioma", step: 4, title: "Idioma y días de gimnasio", why: "Para que el Tutor y los indicadores usen tu idioma y tus días de entreno." },
  { id: "ia", step: 5, title: "Cómo te habla el Coach", why: "Elige el tono: cercano, exigente, con humor… y qué ayudas de IA quieres." },
] as const;
export type Setup = { start: string; done: string[] };
export const cleanSetup = (x: any): Setup | undefined => /^\d{4}-\d{2}-\d{2}$/.test(String(x?.start)) ? { start: x.start, done: [...new Set<string>((Array.isArray(x.done) ? x.done : []).map(String))].filter((d) => SETUP_STEPS.some((s) => s.id === d)) } : undefined;

/** Dos pasos disponibles al empezar y dos más cada día (los seis, al tercer día). Devuelve el siguiente sin hacer y el nivel. */
export function setupState(s: Setup | undefined, today: string) {
  if (!s) return null;
  const days = Math.max(0, Math.round((fromIso(today).getTime() - fromIso(s.start).getTime()) / 864e5));
  const open = SETUP_STEPS.slice(0, 2 + 2 * days).filter((p) => !s.done.includes(p.id));
  const n = s.done.length, level = n >= SETUP_STEPS.length ? 3 : n >= 2 ? 2 : 1;
  return { next: open[0] ?? null, level, done: n, total: SETUP_STEPS.length };
}
export const LEVELS = ["Básico", "Cómodo", "A tu medida"];
export const newSetup = (d = new Date()): Setup => ({ start: isoDate(d), done: [] });
