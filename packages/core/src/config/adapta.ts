import type { AppConfig } from "./runtime";
import { AM_STEPS, PM_STEPS, pasoActivo, ponPaso, stepOn } from "./routines";
import { cleanConfig, PARTES, TONO_BASE, TONO_TU } from "./saas";
import { answered } from "../logic/nota";
import { addDays } from "../dates";
import type { Day, Days } from "../types";

type R = "am" | "pm";
const PASOS = { am: AM_STEPS, pm: PM_STEPS };
const paso = (c: AppConfig, r: R, id: string, on: boolean): AppConfig => ({ ...c, routine: { ...c.routine, [r]: ponPaso(c.routine?.[r], id, on) } });
const estudia = (c: AppConfig) => c.habits.some(([k, l]) => /estud|oposi|repaso|examen/i.test(k + l)) || !!c.ai?.perfil?.ocupacion?.some((x) => x === "estudios" || x === "oposicion");

/** Funciones que nacieron de la rutina del autor. Cada persona decide si las conserva; quitarlas solo las oculta: lo registrado no se borra. */
export type Funcion = { id: string; t: string; de: string; on: (c: AppConfig) => boolean; pon: (c: AppConfig, on: boolean) => AppConfig; /** Forma parte de lo que esa persona ha dicho que hace: no se retira en bloque. */ propia?: (c: AppConfig) => boolean };
export const FUNCIONES: Funcion[] = [
  { id: "autosugestion", t: "Autosugestión", de: "Un paso de la noche para leer frases propias", on: (c) => stepOn(c.routine?.pm, "auto"), pon: (c, on) => paso(c, "pm", "auto", on) },
  { id: "comunicacion", t: "Comunicación", de: "Notas de la noche y revisión semanal", on: (c) => c.features?.comunicacion !== false, pon: (c, on) => ({ ...c, features: { ...c.features, comunicacion: on } }) },
  { id: "estudio", t: "Exámenes y sesiones", de: "Temas, fechas y sesiones de estudio", on: (c) => c.features?.examenes !== false, pon: (c, on) => ({ ...c, features: { ...c.features, examenes: on } }), propia: estudia },
];
/** Retira de una vez todas las funciones anteriores, salvo las que esa persona sí hace. */
export const soloEsencial = (c: AppConfig): AppConfig => cleanConfig(FUNCIONES.reduce((x, f) => (f.propia?.(x) ? x : f.pon(x, false)), c));

export type Ajuste = { id: string; t: string; por: string; pon: (c: AppConfig) => AppConfig };
/** Valores de serie o puestos por `ajustes`: si cambia la respuesta, se pueden volver a proponer. */
const HORAS_SERIE = ["6-8", "6-10", "6-11", "9-13", "14-18", "6-14"], DIAS_SERIE = ["1,3,5", "1,2,3,4,5", "1,4"];
/** Cambios que encajan con las doce respuestas del cuestionario y que aún no están hechos. Solo se proponen, y nunca sobre algo que la persona ya haya ajustado a mano. */
export function ajustes(c: AppConfig): Ajuste[] {
  const p = c.ai?.perfil ?? {}, dijo = (id: string, ...ops: string[]) => ops.some((o) => p[id]?.includes(o)), out: Ajuste[] = [];
  const ofrece = (si: boolean, a: Ajuste) => { if (si && !c.vistos?.includes("a:" + a.id)) out.push(a); };
  const franja: [number, number] | null = dijo("jornada", "tarde") ? [9, 13] : dijo("jornada", "noche") ? [14, 18] : dijo("jornada", "turnos", "flexible") ? [6, 14] : null;
  ofrece(!!franja && franja.join("-") !== c.goalsWindow.join("-") && HORAS_SERIE.includes(c.goalsWindow.join("-")), { id: "franja", t: `Escribir los objetivos del día de ${franja?.[0]}:00 a ${franja?.[1]}:00`, por: "Por el horario", pon: (x) => ({ ...x, goalsWindow: franja! }) });
  ofrece((dijo("freno", "exceso") || dijo("tiempo", "15")) && (c.objetivosDia ?? 3) > 1, { id: "uno", t: `Un solo objetivo al día en lugar de ${c.objetivosDia === 2 ? "dos" : "tres"}`, por: dijo("freno", "exceso") ? "Por tener demasiados objetivos a la vez" : "Por el tiempo libre disponible", pon: (x) => ({ ...x, objetivosDia: 1 }) });
  const evita = (id: string, l: string): Ajuste => ({ id, t: `Seguir «${l}» entre lo que se evita`, por: "Por lo que dificulta cumplir", pon: (x) => ({ ...x, pepis: [...x.pepis, [id, "•", l]] }) });
  ofrece(dijo("freno", "movil") && !c.pepis.some(([k, , l]) => /m[oó]vil/i.test(k + l)), evita("movil", "Uso excesivo del móvil"));
  ofrece(dijo("freno", "posponer") && !c.pepis.some(([k, , l]) => /procr|pospon/i.test(k + l)), evita("posponer", "Posponer las tareas"));
  const habito = (id: string, l: string, por: string): Ajuste => ({ id, t: `Añadir el hábito «${l}»`, por, pon: (x) => ({ ...x, habits: [...x.habits, [id, l]], weights: { ...x.weights, [id]: 2 } }) });
  ofrece(dijo("sueno", "5", "6") && !c.habits.some(([k, l]) => /sue[nñ]o|dormir/i.test(k + l)), habito("sueno", "Dormir bien", "Por las horas de sueño"));
  ofrece(dijo("hogar", "pequenos") && !dijo("evitar", "pareja") && !c.habits.some(([k, l]) => /famil/i.test(k + l)), habito("familia", "Tiempo en familia", "Por tener hijos pequeños"));
  ofrece(dijo("objetivo", "estres") && !c.habits.some(([k, l]) => /medit|respir|calma|cr-/i.test(k + l)), habito("meditacion", "Meditar", "Por querer reducir el estrés"));
  const dias = dijo("actividad", "0", "2") ? [1, 4] : dijo("actividad", "5") ? [1, 2, 3, 4, 5] : null, act = [...(c.gymDays ?? [])].sort().join();
  ofrece(!!dias && !c.entrenos?.length && dias.join() !== act && DIAS_SERIE.includes(act), { id: "entreno", t: dias?.length === 2 ? "Entrenar dos días, lunes y jueves" : "Entrenar de lunes a viernes", por: "Por el ejercicio actual", pon: (x) => ({ ...x, gymDays: dias! }) });
  ofrece(dijo("evitar", "peso") && c.pepis.some(([, , l]) => /comer/i.test(l)), { id: "peso", t: "Quitar «Comer en exceso» de lo que se evita", por: "Por los temas que es mejor no tratar", pon: (x) => ({ ...x, pepis: x.pepis.filter(([, , l]) => !/comer/i.test(l)) }) });
  const est = FUNCIONES.find((f) => f.id === "estudio")!;
  ofrece(!!p.ocupacion?.length && est.on(c) && !estudia(c), { id: "estudio", t: "Retirar los exámenes y las sesiones de estudio", por: "Por la ocupación", pon: (x) => est.pon(x, false) });
  ofrece(dijo("ocupacion", "estudios", "oposicion") && !est.on(c), { id: "examenes", t: "Activar los exámenes y las sesiones de estudio", por: "Por la ocupación", pon: (x) => est.pon(x, true) });
  const tono = dijo("fallo", "exigencia") ? "exigente" : dijo("fallo", "animo") ? "suave y motivador" : null;
  ofrece(!!tono && [TONO_BASE, TONO_TU].includes(c.ai?.tone ?? TONO_BASE), { id: "tono", t: `Un Coach ${tono}`, por: "Por la ayuda preferida ante un fallo", pon: (x) => ({ ...x, ai: { ...x.ai, tone: tono! } }) });
  return out;
}

export type Sobra = { id: string; tipo: "parte" | "paso" | "pregunta"; t: string };
const DIAS_USO = 10;
const lleno = (v: unknown): boolean => (v && typeof v === "object" ? Object.values(v).some(lleno) : typeof v === "string" ? !!v.trim() : v === false ? true : !!v); // un «no» también es usarlo
const USO: Record<string, (d: Day, r: any) => unknown> = { plan: (_, r) => r.plan, metas: (_, r) => r.metas, jura: (_, r) => r.promise, facetas: (d) => d.v, goals: (d) => d.goals || d.tasks?.some((t) => t.obj) || undefined, auto: (_, r) => r.auto, review: (d) => d.comm, pepis: (d) => d.pepi, stretch: (_, r) => r.stretch, thanks: (_, r) => r.thanks };
/** Lo primero que nadie ha tocado en los últimos diez días con registro, posteriores al último cambio de ajustes; null si todo se usa o aún es pronto. */
export function sobra(c: AppConfig, days: Days, today: string): Sobra | null {
  const ids = c.habits.map(([k]) => k), qs = c.questions.map(([k]) => k), l: Day[] = [];
  for (let i = 1; i <= 45 && l.length < DIAS_USO; i++) { const iso = addDays(today, -i), d = days[iso]; if (c.cambio && iso < c.cambio) break; if (d && (answered(d, ids, qs) || lleno(d.routine))) l.push(d); }
  if (l.length < DIAS_USO) return null;
  const libre = (x: Sobra) => !c.vistos?.includes(x.id), ve = (k: string) => !c.partes || c.partes.includes(k), nombre = (k: string) => PARTES.find(([x]) => x === k)![2], out: Sobra[] = [];
  const preg = l.some((d) => lleno(d.answers));
  if (ve("diario")) {
    if (!preg && !l.some((d) => lleno(d.journal) || d.mood)) out.push({ id: "parte:diario", tipo: "parte", t: nombre("diario") });
    else if (preg && c.questions.length > 1) out.push(...c.questions.filter(([k]) => !l.some((d) => d.answers?.[k])).map(([k, t]) => ({ id: "pregunta:" + k, tipo: "pregunta" as const, t })));
  }
  for (const [r, parte] of [["am", "manana"], ["pm", "noche"]] as const) {
    if (!ve(parte) || c.routine?.[r]?.guia) continue; // con una rutina de Crecimiento no se ven los pasos de serie
    const on = PASOS[r].filter(([k]) => pasoActivo(c, r, k)), sin = on.filter(([k]) => !l.some((d) => lleno(USO[k](d, (d.routine as any)?.[r] ?? {})))), propios = l.some((d) => lleno((d.routine as any)?.[r]?.custom));
    if (!on.length) continue;
    if (sin.length === on.length && !propios) out.push({ id: "parte:" + parte, tipo: "parte", t: nombre(parte) });
    else out.push(...sin.map(([k, t]) => ({ id: `paso:${r}:${k}`, tipo: "paso" as const, t: k === "pepis" ? c.tentName ?? t : t })));
  }
  return out.find(libre) ?? null;
}
/** Quita lo ofrecido por `sobra`. Se recupera en Personalizar. */
export function retira(c: AppConfig, id: string): AppConfig {
  const [tipo, a, b] = id.split(":");
  if (tipo === "parte") return { ...c, partes: (c.partes ?? PARTES.map(([k]) => k as string)).filter((k) => k !== a) };
  if (tipo === "pregunta") return { ...c, questions: c.questions.filter(([k]) => k !== a) };
  return paso(c, a as R, b, false);
}
