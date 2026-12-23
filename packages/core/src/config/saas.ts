import type { AppConfig } from "./runtime";
import { cleanRoutines } from "./routines";
import { cleanIcons } from "./icons";
import { cleanGoals, cleanMins } from "./goals";
import { cleanSetup } from "./setup";
// Preset NEUTRO de la versión SaaS: nada personal. El onboarding lo reemplaza y el usuario puede editarlo todo.
export const TENT_NAMES = ["Tentaciones", "Tropiezos", "Gremlins", "Fugas", "Dragones"]; // propuestas para el antiguo "pepis" (elegible en el onboarding)
export const HABIT_SUGGESTIONS: [string, string][] = [["ejercicio", "Ejercicio"], ["estudio", "Estudio o trabajo profundo"], ["lectura", "Lectura"], ["agua", "Beber agua"], ["cuidado", "Cuidado personal"], ["meditacion", "Meditar"], ["sueno", "Dormir bien"], ["idioma", "Practicar un idioma"], ["social", "Hablar con alguien querido"]];
export const QUESTION_SUGGESTIONS: [string, string][] = [["ayuda", "¿Has ayudado a alguien?"], ["amable", "¿Has sido amable?"], ["sincero", "¿Has sido sincero?"], ["agobio", "¿Has evitado agobiarte?"], ["culpa", "¿Has evitado echar la culpa a otros?"], ["mensaje", "¿Has dedicado un mensaje especial a alguien?"], ["momento", "¿Has disfrutado un buen momento?"], ["rutina", "¿Has seguido tu rutina?"], ["mejor", "¿Has estado mejor que ayer?"]];
/** Partes de Hoy, en su orden de serie: [clave, objeto, texto]. Hábitos siempre está y va primero. */
export const PARTES = [["habitos", "diana", "Hábitos"], ["manana", "sol", "Mañana"], ["tareas", "lapiz", "Tareas"], ["registro", "reloj", "Registro"], ["diario", "libro", "Diario"], ["noche", "luna", "Noche"]] as const;
/** Pantallas que pueden ir en la barra inferior, entre Hoy y Más: [ruta, nombre, texto corto de la barra]. */
export const PANTALLAS: [string, string, string][] = [["/semana", "Semana", "Semana"], ["/calendario", "Calendario", "Calendario"], ["/coach", "Coach", "Coach"], ["/calendario?p=revision", "Revisión semanal", "Revisión"], ["/rachas", "Rachas", "Rachas"], ["/historia", "Historia", "Historia"], ["/examenes", "Exámenes", "Exámenes"], ["/tutor", "Tutor de idiomas", "Tutor"], ["/resumen", "Resumen de hoy", "Resumen"], ["/foco", "Foco", "Foco"]];
export const TABS_BASE = ["/semana", "/calendario", "/coach"];
/** Pantallas disponibles: las ayudas apagadas no aparecen. */
export const pantallas = (f?: Record<string, boolean>) => PANTALLAS.filter(([h]) => f?.[h.slice(1)] !== false);
const num = (v: unknown, d: number, lo: number, hi: number) => (v == null || !Number.isFinite(+(v as number)) ? d : Math.min(hi, Math.max(lo, Math.round(+(v as number)))));
const cleanPartes = (v: unknown) => (Array.isArray(v) ? ["habitos", ...new Set(v.filter((k) => k !== "habitos" && PARTES.some(([p]) => p === k)))] as string[] : undefined);
const cleanTabs = (v: unknown, f: Record<string, boolean>) => { const ok = pantallas(f).map(([h]) => h); return [...new Set([...(Array.isArray(v) ? v : []), ...TABS_BASE, ...ok])].filter((h) => ok.includes(h)).slice(0, 3) as string[]; };
export const SAAS_DEFAULT: AppConfig = {
  habits: [["ejercicio", "Ejercicio"], ["estudio", "Estudio o trabajo profundo"], ["lectura", "Lectura"], ["agua", "Beber agua"], ["cuidado", "Cuidado personal"]],
  weights: { ejercicio: 3, estudio: 3, lectura: 2, agua: 1, cuidado: 1 },
  questions: QUESTION_SUGGESTIONS.slice(0, 7),
  moods: [[1, "😞", "Muy mal"], [2, "🙁", "Mal"], [3, "😐", "Normal"], [4, "🙂", "Bien"], [5, "😄", "Genial"]],
  imps: { 1: { n: "Baja", s: "!" }, 2: { n: "Media", s: "!!" }, 3: { n: "Alta", s: "!!!" } },
  glasses: 8,
  pepis: [["t1", "😤", "Ser muy duro conmigo"], ["t2", "🍔", "Comer de más"], ["t3", "📱", "Demasiado móvil"], ["liar", "🤥", "Mentir"]],
  virtues: [["valentia", "Valentía"], ["disciplina", "Disciplina"], ["confianza", "Confianza"], ["resiliencia", "Resiliencia"], ["constancia", "Constancia"]],
  promises: [["lie", "¿Prometes ser sincero hoy?"], ["gossip", "¿Prometes no hablar mal de nadie?"], ["tempt", "¿Prometes evitar tus tentaciones?"]],
  thanksLabel: "Agradecer",
  goalsWindow: [6, 8],
  weekCats: [["trabajo", "💼 Estudio o trabajo"], ["familia", "👨‍👩‍👧 Familia"], ["salud", "🏋️ Salud"], ["amigos", "🤝 Amigos"], ["pareja", "❤️ Pareja"], ["crecimiento", "🌱 Crecimiento"]],
  lang: { name: "inglés" }, ai: { tone: "cercano y directo" }, gymDays: [1, 3, 5], tentName: "Tentaciones", features: { tutor: true, resumen: true }, onboarded: false, routine: cleanRoutines({}),
};
/** Saneado de una config que viene del cliente/BD: forma mínima válida, textos acotados, ids únicos. */
export function cleanConfig(x: any): AppConfig {
  const pairs = (v: any, d: [string, string][], n = 20): [string, string][] => { const seen = new Set<string>(); const o: [string, string][] = []; for (const r of Array.isArray(v) ? v : []) { const k = String(r?.[0] ?? "").slice(0, 30).replace(/[^\w-]/g, "") , l = String(r?.[1] ?? "").slice(0, 80).trim(); if (k && l && !seen.has(k) && o.length < n) { seen.add(k); o.push([k, l]); } } return o.length ? o : d; };
  const habits = pairs(x?.habits, SAAS_DEFAULT.habits, 60), pepisIn = pairs(x?.pepis?.map?.((p: any) => [p[0], `${p[1]}|${p[2]}`]), []).map(([k, v]) => [k, ...v.split("|")] as [string, string, string]);
  const pepis = Array.isArray(x?.pepis) ? pepisIn.map(([k, e, l]) => [k, (e || "•").slice(0, 4), (l || k).slice(0, 80)] as [string, string, string]) : SAAS_DEFAULT.pepis;
  const weights = Object.fromEntries(habits.map(([k]) => [k, Math.min(3, Math.max(1, Math.round(+x?.weights?.[k] || 2)))]));
  const features = Object.fromEntries(["tutor", "resumen", "paginas", "horas"].map((k) => [k, x?.features?.[k] !== false])), desde = num(x?.goalsWindow?.[0], 6, 0, 22);
  return { ...SAAS_DEFAULT, promises: pairs(x?.promises, SAAS_DEFAULT.promises, 6), glasses: num(x?.glasses, 8, 1, 20), meta: num(x?.meta, 8, 5, 10), horas: { am: num(x?.horas?.am, 5, 3, 14), pm: num(x?.horas?.pm, 20, 15, 23) }, goalsWindow: [desde, num(x?.goalsWindow?.[1], Math.max(8, desde + 1), desde + 1, 24)],
    partes: cleanPartes(x?.partes), tabs: cleanTabs(x?.tabs, features), rejilla: ["grande", "compacta"].includes(x?.rejilla) ? x.rejilla : undefined, habits, weights, questions: pairs(x?.questions, SAAS_DEFAULT.questions, 15), pepis, virtues: pairs(x?.virtues, SAAS_DEFAULT.virtues, 7), weekCats: pairs(x?.weekCats, SAAS_DEFAULT.weekCats, 8),
    thanksLabel: String(x?.thanksLabel ?? "Agradecer").slice(0, 40) || "Agradecer", lang: { name: String(x?.lang?.name ?? "inglés").slice(0, 30) || "inglés" }, ai: { tone: String(x?.ai?.tone ?? SAAS_DEFAULT.ai!.tone).slice(0, 80), about: String(x?.ai?.about ?? "").slice(0, 300) },
    gymDays: (Array.isArray(x?.gymDays) ? x.gymDays : []).map(Number).filter((d: number) => d >= 0 && d <= 6).slice(0, 7), tentName: String(x?.tentName ?? "Tentaciones").slice(0, 30), features, onboarded: !!x?.onboarded, setup: cleanSetup(x?.setup), habitMin: cleanMins(x?.habitMin, habits.map(([k]) => k)), habitGoals: cleanGoals(x?.habitGoals, habits.map(([k]) => k)), habitIcons: cleanIcons(x?.habitIcons, habits.map(([k]) => k)), routine: cleanRoutines(x?.routine) };
}
