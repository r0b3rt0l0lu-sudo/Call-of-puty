import { addDays, fromIso } from "../dates";
import type { Days } from "../types";
import { C, type AppConfig } from "./runtime";
import { profileConfig } from "./profiles";
import { ESENCIAL, OBJETIVOS, HABITOS, TECNICAS, alternaTecnica, idTecnica } from "./crecimiento";
import { soloEsencial } from "./adapta";
import { cleanConfig } from "./saas";

/** Disposición sencilla de los primeros días. No hay camino de vuelta: al pasar a la total se borra `light` y nada la vuelve a poner. */
export const enLight = (c: AppConfig = C) => !!c.setup?.light;
export const DIAS_LIGHT = 3;
const pasados = (c: AppConfig, today: string) => Math.max(0, Math.round((fromIso(today).getTime() - fromIso(c.setup!.light!).getTime()) / 864e5));
export const diaLight = (c: AppConfig, today: string) => Math.min(DIAS_LIGHT, pasados(c, today) + 1);
/** Cumplidos los tres días se recomienda la total; quien lo aplaza vuelve a verlo a los tres. */
export const vencido = (c: AppConfig, today: string) => pasados(c, today) >= DIAS_LIGHT;
export const recomienda = (c: AppConfig, today: string) => vencido(c, today) && !(c.setup!.aviso && today < addDays(c.setup!.aviso, DIAS_LIGHT));
export const aTotal = (c: AppConfig): AppConfig => ({ ...c, setup: { ...c.setup, light: undefined, aviso: undefined } });

export type PasoLight = { id: string; dia: number; t: [string, string]; d: string; href?: string; b?: string; ok: boolean };
/** Dos descubrimientos al día. Se dan por hechos con lo registrado o, si solo hay que mirar, al visitar la pantalla. */
export function guiaLight(c: AppConfig, days: Days, vistas: string[]): PasoLight[] {
  const ds = Object.entries(days).filter(([k]) => k >= c.setup!.light!).map(([, d]) => d), hay = (f: (d: any) => unknown) => ds.some((d) => !!f(d)), ve = (k: string) => !c.partes || c.partes.includes(k);
  return ([
    { id: "habito", dia: 1, t: ["Cumpla su primer hábito", "Cumple tu primer hábito"], d: "Al tocarlo se llena, y la nota del día sube.", ok: hay((d) => Object.values(d.habits ?? {}).some(Boolean)) },
    ve("tareas") && { id: "tarea", dia: 1, t: ["Apunte algo que hacer hoy", "Apunta algo que hacer hoy"], d: "Una tarea basta. También cuenta en la nota.", href: "/?p=tareas", b: "Apuntar", ok: hay((d) => d.tasks?.length) },
    ve("manana") && { id: "rutina", dia: 2, t: ["Conozca su rutina de mañana", "Conoce tu rutina de mañana"], d: "Pocos pasos, uno por pantalla.", href: "/?p=manana", b: "Abrir", ok: vistas.includes("manana") },
    ve("diario") && { id: "diario", dia: 2, t: ["Cierre el día con el diario", "Cierra el día con el diario"], d: "Unas líneas y cómo se ha sentido el día.", href: "/?p=diario", b: "Escribir", ok: hay((d) => d.journal?.trim() || d.mood || Object.keys(d.answers ?? {}).length) },
    { id: "progreso", dia: 3, t: ["Mire cómo van sus días", "Mira cómo van tus días"], d: "La semana, el calendario y las rachas están en Progreso.", href: "/progreso", b: "Ver", ok: vistas.includes("progreso") },
    { id: "crecimiento", dia: 3, t: ["Descubra qué más puede mejorar", "Descubre qué más puedes mejorar"], d: "Hábitos, rutinas, técnicas y retos ya preparados.", href: "/crecimiento", b: "Ver", ok: vistas.includes("crecimiento") },
  ] as (PasoLight | false)[]).filter((p): p is PasoLight => !!p);
}

/** Id del hábito que nace del compromiso: es el que más pesa en la nota. */
export const HABITO_OBJ = "compromiso";
export type Entrada = { perfil: string; objetivo: string; texto: string; diario: string; habitos: string[]; firma: string; hoy: string };
/** Hábitos que se ofrecen al entrar: primero los del objetivo y después los del perfil. [id, objeto o vacío, nombre] */
export function habitosEntrada(perfil: string, objetivo: string): [string, string, string][] {
  const g = (OBJETIVOS.find((o) => o.id === objetivo) ?? ESENCIAL).grupo.slice(0, 4).map((id) => [...HABITOS, ...TECNICAS].find((x) => x.id === id)!), c = profileConfig(perfil);
  let x = c; for (const t of g) x = { ...x, ...alternaTecnica(x, t) };
  return [...g.map((t): [string, string, string] => [idTecnica(t), t.o, t.t]), ...x.habits.filter(([k]) => !k.startsWith("cr-")).map(([k, l]): [string, string, string] => [k, x.habitIcons?.[k] ?? "", l])];
}
const PERFIL: Record<string, string> = { sueno: "salud", cuidado: "salud", calma: "estres", movimiento: "forma", relaciones: "familia" }; // lo que ya se ha dicho no se vuelve a preguntar
export function configEntrada(e: Entrada): AppConfig {
  let c = soloEsencial(profileConfig(e.perfil));
  for (const t of [...HABITOS, ...TECNICAS]) if (e.habitos.includes(idTecnica(t))) c = { ...c, ...alternaTecnica(c, t) };
  const o = OBJETIVOS.find((x) => x.id === e.objetivo), habits = c.habits.filter(([k]) => e.habitos.includes(k)), texto = e.texto.trim(), p = PERFIL[e.objetivo];
  return cleanConfig({ ...c, onboarded: true, features: { ...c.features, tutor: false }, setup: { light: e.hoy }, compromiso: { texto, firma: e.firma, fecha: e.hoy },
    habits: [[HABITO_OBJ, e.diario.trim()], ...habits], weights: { ...Object.fromEntries(habits.map(([k]) => [k, Math.min(2, c.weights[k] ?? 2)])), [HABITO_OBJ]: 3 }, habitIcons: { ...c.habitIcons, [HABITO_OBJ]: o?.o ?? "estrella" },
    ai: { ...c.ai, about: `Objetivo principal: ${texto}`, perfil: { ...c.ai?.perfil, ...(p && { objetivo: [p] }) } } });
}
