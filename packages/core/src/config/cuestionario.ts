import type { AppConfig } from "./runtime";

/** Cuestionario del Coach: un toque por respuesta y todas opcionales. `q` = [de usted, de tú]; `n` = respuestas que admite (1 si no se indica). `t` = cómo se llama el dato para la IA y en el resumen. */
export type Pregunta = { id: string; t: string; q: [string, string]; n?: number; ops: [string, string][] };
export const CUESTIONARIO: Pregunta[] = [
  { id: "objetivo", t: "Objetivos", q: ["¿Qué desea conseguir?", "¿Qué quieres conseguir?"], n: 3, ops: [["trabajo", "Rendir mejor en el trabajo"], ["estudios", "Aprobar estudios u oposición"], ["forma", "Ponerme en forma"], ["salud", "Cuidar mi salud"], ["estres", "Reducir el estrés"], ["familia", "Más tiempo para la familia"], ["orden", "Organizarme mejor"], ["proyecto", "Impulsar un proyecto propio"]] },
  { id: "ocupacion", t: "Ocupación", q: ["¿A qué dedica la mayor parte del día?", "¿A qué dedicas la mayor parte del día?"], ops: [["empleo", "Trabajo por cuenta ajena"], ["negocio", "Negocio propio o dirección"], ["estudios", "Estudios"], ["oposicion", "Oposición"], ["cuidados", "Familia y hogar"], ["busqueda", "Búsqueda de empleo"], ["jubilacion", "Jubilación"]] },
  { id: "jornada", t: "Horario", q: ["¿Cómo es su horario?", "¿Cómo es tu horario?"], ops: [["manana", "De mañana"], ["partido", "Mañana y tarde"], ["tarde", "De tarde"], ["noche", "De noche"], ["turnos", "Por turnos"], ["flexible", "Flexible"]] },
  { id: "energia", t: "Momento de mayor energía", q: ["¿Cuándo rinde mejor?", "¿Cuándo rindes mejor?"], ops: [["temprano", "A primera hora"], ["media", "A media mañana"], ["tarde", "Por la tarde"], ["noche", "Por la noche"], ["varia", "Depende del día"]] },
  { id: "tiempo", t: "Tiempo libre en un día normal", q: ["¿De cuánto tiempo libre dispone al día?", "¿De cuánto tiempo libre dispones al día?"], ops: [["15", "Menos de media hora"], ["45", "Entre media hora y una hora"], ["90", "Entre una y dos horas"], ["120", "Más de dos horas"]] },
  { id: "sueno", t: "Sueño habitual", q: ["¿Cuántas horas suele dormir?", "¿Cuántas horas sueles dormir?"], ops: [["5", "Menos de 6"], ["6", "Entre 6 y 7"], ["7", "Entre 7 y 8"], ["8", "Más de 8"]] },
  { id: "actividad", t: "Ejercicio actual", q: ["¿Cuánto ejercicio hace ahora?", "¿Cuánto ejercicio haces ahora?"], ops: [["0", "Casi ninguno"], ["2", "Uno o dos días por semana"], ["4", "Tres o cuatro días"], ["5", "Cinco días o más"]] },
  { id: "freno", t: "Lo que más dificulta cumplir", q: ["¿Qué le impide cumplir lo que se propone?", "¿Qué te impide cumplir lo que te propones?"], n: 3, ops: [["tiempo", "Falta de tiempo"], ["cansancio", "Cansancio"], ["movil", "El móvil y las distracciones"], ["posponer", "Posponer las tareas"], ["exceso", "Demasiados objetivos a la vez"], ["motivacion", "Falta de motivación"], ["imprevistos", "Imprevistos"], ["perfeccion", "Perfeccionismo"]] },
  { id: "hogar", t: "Personas a su cargo", q: ["¿Tiene personas a su cargo?", "¿Tienes personas a tu cargo?"], n: 3, ops: [["nadie", "No"], ["pequenos", "Hijos pequeños"], ["mayores", "Hijos mayores"], ["dependientes", "Personas mayores o dependientes"]] },
  { id: "fallo", t: "Ayuda preferida cuando falla", q: ["Si un día no cumple, ¿qué le ayuda más?", "Si un día no cumples, ¿qué te ayuda más?"], ops: [["facil", "Un plan más sencillo"], ["causa", "Entender la causa"], ["exigencia", "Que me exijan"], ["animo", "Que me animen"]] },
  { id: "respuesta", t: "Respuestas preferidas", q: ["¿Cómo prefiere las respuestas?", "¿Cómo prefieres las respuestas?"], ops: [["breves", "Breves"], ["pasos", "Con pasos concretos"], ["razon", "Con el porqué explicado"]] },
  { id: "evitar", t: "Temas que NO debe tratar salvo que la persona pregunte", q: ["¿Hay temas que el Coach deba evitar?", "¿Hay temas que el Coach deba evitar?"], n: 4, ops: [["ninguno", "Ninguno"], ["peso", "Peso y alimentación"], ["dinero", "Dinero"], ["pareja", "Familia y pareja"], ["fe", "Religión"]] },
];
/** Respuestas que dejan sin sentido a las demás de su pregunta. */
export const SOLA = ["nadie", "ninguno"];
/** Marca o desmarca una respuesta respetando el máximo (al pasarse, sale la más antigua). */
export const responde = (p: Pregunta, cur: string[] = [], id: string): string[] =>
  cur.includes(id) ? cur.filter((x) => x !== id) : (p.n ?? 1) === 1 || SOLA.includes(id) ? [id] : [...cur.filter((x) => !SOLA.includes(x)), id].slice(-p.n!);
/** Saneado: solo preguntas y respuestas de la lista; lo demás no llega a la IA. */
export const cleanPerfil = (x: any): Record<string, string[]> => Object.fromEntries(CUESTIONARIO.map((p) => [p.id, (Array.isArray(x?.[p.id]) ? [...new Set<string>(x[p.id])] : []).filter((r) => p.ops.some(([k]) => k === r)).slice(0, p.n ?? 1)] as const).filter(([, l]) => l.length));
/** Con esta respuesta la pregunta ya está completa: se pasa sola a la siguiente. */
export const cierra = (p: Pregunta, r: string[]) => r.length > 0 && ((p.n ?? 1) === 1 || SOLA.includes(r[0]));
export const textoDe = (p: Pregunta, r: string[] = []) => r.map((k) => p.ops.find(([x]) => x === k)![1]).join(", ");
/** Lo que se adjunta a cada consulta a la IA: trato, tono, respuestas del cuestionario y texto libre. Recibe una config ya saneada. */
export const iaCtx = (c: AppConfig) => ({ trato: c.trato, tone: c.ai?.tone, about: [...CUESTIONARIO.filter((p) => c.ai?.perfil?.[p.id]).map((p) => `${p.t}: ${textoDe(p, c.ai!.perfil![p.id])}.`), c.ai?.about].filter(Boolean).join(" ") });
