import { addDays, fromIso, isoDate } from "../dates";

/** Lo que el onboarding corto deja para después: una pregunta por paso, repartidas en los primeros días. `id` = apartado de Personalizar (?p=). */
export const SETUP_STEPS = [
  { id: "coach", title: "Doce preguntas para el Coach", why: "Un toque por respuesta y todas opcionales. Con ellas los consejos dejan de ser genéricos." },
  { id: "preguntas", title: "Las preguntas de cada noche", why: "Son preguntas de sí o no para cerrar el día. Hay unas de ejemplo que se pueden cambiar o quitar." },
  { id: "rutinas", title: "Las rutinas de mañana y noche", why: "Qué pasos incluir al empezar y al acabar el día. Admite pasos propios." },
  { id: "tentaciones", title: "Lo que conviene evitar", why: "Móvil, excesos en la comida… La aplicación cuenta los días en que se han evitado." },
  { id: "semana", title: "Las áreas de la semana", why: "Trabajo, salud, familia… Cada semana tendrá un objetivo en cada una." },
  { id: "idioma", title: "Idiomas", why: "Para quien estudia alguno: activa el Tutor y el registro de minutos. Si no, todo eso queda oculto." },
  { id: "ia", title: "El trato y el tono", why: "De usted o de tú, y un Coach formal, motivador o exigente." },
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
export const LEVELS = ["Básico", "Cómodo", "A medida"];
export const newSetup = (d = new Date()): Setup => ({ start: isoDate(d), done: [] });
