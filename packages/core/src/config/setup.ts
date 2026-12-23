import { fromIso, isoDate } from "../dates";
import type { AppConfig } from "./runtime";

type Paso = { id: string; title: string; why: string; /** Pantalla propia; sin ella, `id` = apartado de Personalizar (?p=). */ href?: string; boton?: string; /** Solo se ofrece si se cumple: así no se pregunta dos veces lo que ya se dijo al entrar. */ si?: (c: AppConfig) => boolean };
/** Lo que la entrada deja para después: un paso cada vez, repartidos en los primeros días. El trato y el tono no están: se eligen al entrar. */
export const SETUP_STEPS: Paso[] = [
  { id: "idioma", title: "El idioma y el nivel", why: "El Tutor propone palabras y ejercicios a partir de estos dos datos.", si: (c) => c.features?.tutor !== false && !c.previa },
  { id: "tutoriales", title: "Ritmia en vídeos breves", why: "Uno por sección, de menos de un minuto. El primero explica la nota del día.", href: "/tutoriales", boton: "Ver los vídeos" },
  { id: "coach", title: "Doce preguntas para el Coach", why: "Un toque por respuesta y todas opcionales. Con ellas los consejos dejan de ser genéricos." },
  { id: "preguntas", title: "Las preguntas de cada noche", why: "Son preguntas de sí o no para cerrar el día. Hay unas de ejemplo que se pueden cambiar o quitar.", si: (c) => !c.previa && c.partes?.includes("diario") !== false },
  { id: "rutinas", title: "Las rutinas de mañana y noche", why: "Qué pasos incluir al empezar y al acabar el día, o una rutina ya preparada de Crecimiento.", si: (c) => !c.previa && !c.routine?.am?.guia && !c.routine?.pm?.guia },
  { id: "tentaciones", title: "Lo que conviene evitar", why: "Móvil, excesos en la comida… La aplicación cuenta los días en que se han evitado.", si: (c) => !c.previa },
];
export type Setup = { start: string; done: string[] };
export const cleanSetup = (x: any): Setup | undefined => /^\d{4}-\d{2}-\d{2}$/.test(String(x?.start)) ? { start: x.start, done: [...new Set<string>((Array.isArray(x.done) ? x.done : []).map(String))].filter((d) => SETUP_STEPS.some((s) => s.id === d)) } : undefined;

/** Dos pasos disponibles al empezar y dos más cada día. Devuelve el siguiente sin ver, entre los que encajan con esa persona. */
export function setupState(c: AppConfig, today: string) {
  const s = c.setup; if (!s) return null;
  const days = Math.max(0, Math.round((fromIso(today).getTime() - fromIso(s.start).getTime()) / 864e5)), l = SETUP_STEPS.filter((p) => p.si?.(c) !== false);
  return { next: l.slice(0, 2 + 2 * days).find((p) => !s.done.includes(p.id)) ?? null, done: l.filter((p) => s.done.includes(p.id)).length, total: l.length };
}
export const newSetup = (d = new Date()): Setup => ({ start: isoDate(d), done: [] });
