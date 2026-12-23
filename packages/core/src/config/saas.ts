import type { AppConfig } from "./runtime";
import { cleanRoutines } from "./routines";
import { cleanIcons } from "./icons";
import { cleanGoals, cleanMins } from "./goals";
import { cleanPerfil } from "./cuestionario";
import { cleanSetup } from "./setup";
import { cleanPrevia } from "./original";
// Preset NEUTRO de la versión SaaS: nada personal. El onboarding lo reemplaza y el usuario puede editarlo todo.
export const TENT_NAMES = ["Tentaciones", "Tropiezos", "Distracciones", "Excesos"]; // propuestas para el antiguo "pepis"
export const HABIT_SUGGESTIONS: [string, string][] = [["ejercicio", "Ejercicio"], ["estudio", "Estudio o trabajo profundo"], ["lectura", "Lectura"], ["agua", "Beber agua"], ["cuidado", "Cuidado personal"], ["meditacion", "Meditar"], ["sueno", "Dormir bien"], ["idioma", "Practicar un idioma"], ["social", "Hablar con un ser querido"]];
export const QUESTION_SUGGESTIONS: [string, string][] = [["ayuda", "¿He ayudado a alguien?"], ["amable", "¿He sido amable?"], ["sincero", "¿He dicho la verdad?"], ["agobio", "¿He mantenido la calma?"], ["culpa", "¿He evitado culpar a otros?"], ["mensaje", "¿He dedicado un mensaje especial a alguien?"], ["momento", "¿He disfrutado de un buen momento?"], ["rutina", "¿He seguido mi rutina?"], ["mejor", "¿He mejorado respecto a ayer?"]];
/** Partes de Hoy, en su orden de serie: [clave, objeto, texto]. Hábitos siempre está y va primero; Tarde solo se ve con una rutina elegida. */
export const PARTES = [["habitos", "diana", "Hábitos"], ["manana", "sol", "Mañana"], ["tarde", "ocaso", "Tarde"], ["tareas", "lapiz", "Tareas"], ["registro", "reloj", "Registro"], ["diario", "libro", "Diario"], ["noche", "luna", "Noche"]] as const;
/** Pantallas que pueden ir en la barra inferior, entre Hoy y Más: [ruta, nombre, texto corto de la barra]. */
export const PANTALLAS: [string, string, string][] = [["/crecimiento", "Crecimiento", "Crecimiento"], ["/semana", "Semana", "Semana"], ["/calendario", "Calendario", "Calendario"], ["/coach", "Coach", "Coach"], ["/calendario?p=revision", "Revisión semanal", "Revisión"], ["/progreso", "Progreso", "Progreso"], ["/examenes", "Exámenes", "Exámenes"], ["/tutor", "Tutor de idiomas", "Tutor"], ["/foco", "Cronómetro", "Cronómetro"]];
export const TABS_BASE = ["/crecimiento", "/semana", "/calendario"];
/** Una hora de lunes a viernes, hasta que cada persona ponga la suya. */
export const TIEMPO_BASE = [0, 60, 60, 60, 60, 60, 0];
/** El cronómetro distrae a algunas personas: solo está si se activa. */
export const conCrono = (f?: Record<string, boolean>) => !f || (f.crono === true && f.horas !== false);
/** Pantallas disponibles: las ayudas apagadas no aparecen. */
export const pantallas = (f?: Record<string, boolean>) => PANTALLAS.filter(([h]) => (h === "/foco" ? conCrono(f) : f?.[h.slice(1)] !== false));
export const LANGS = ["inglés", "alemán", "francés", "italiano", "portugués", "otro"];
export const NIVELES = ["A1", "A2", "B1", "B2", "C1"];
const num = (v: unknown, d: number, lo: number, hi: number) => (v == null || !Number.isFinite(+(v as number)) ? d : Math.min(hi, Math.max(lo, Math.round(+(v as number)))));
const cleanPartes = (v: unknown) => (Array.isArray(v) ? ["habitos", ...new Set(v.filter((k) => k !== "habitos" && PARTES.some(([p]) => p === k)))] as string[] : undefined);
const cleanTabs = (v: unknown, f: Record<string, boolean>) => { const ok = pantallas(f).map(([h]) => h), mias = (Array.isArray(v) ? v : []).map((h) => (h === "/rachas" || h === "/historia" ? "/progreso" : h)); return [...new Set([...mias, ...TABS_BASE, ...ok])].filter((h) => ok.includes(h)).slice(0, 3) as string[]; };
export const TONO_BASE = "formal y respetuoso", TONO_TU = "cercano y directo";
export const SAAS_DEFAULT: AppConfig = {
  habits: [["ejercicio", "Ejercicio"], ["estudio", "Estudio o trabajo profundo"], ["lectura", "Lectura"], ["agua", "Beber agua"], ["cuidado", "Cuidado personal"]],
  weights: { ejercicio: 3, estudio: 3, lectura: 2, agua: 1, cuidado: 1 },
  questions: QUESTION_SUGGESTIONS.slice(0, 7),
  moods: [[1, "😞", "Muy mal"], [2, "🙁", "Mal"], [3, "😐", "Normal"], [4, "🙂", "Bien"], [5, "😄", "Muy bien"]],
  imps: { 1: { n: "Baja", s: "!" }, 2: { n: "Media", s: "!!" }, 3: { n: "Alta", s: "!!!" } },
  glasses: 8,
  pepis: [["t1", "😤", "Exigirme demasiado"], ["t2", "🍔", "Comer en exceso"], ["t3", "📱", "Uso excesivo del móvil"]],
  virtues: [["valentia", "Valentía"], ["disciplina", "Disciplina"], ["confianza", "Confianza"], ["resiliencia", "Resiliencia"], ["constancia", "Constancia"]],
  promises: [["lie", "¿Me comprometo hoy a decir la verdad?"], ["gossip", "¿Me comprometo a no hablar mal de nadie?"], ["tempt", "¿Me comprometo a evitar lo que me perjudica?"]],
  thanksLabel: "Agradecimiento",
  goalsWindow: [6, 8],
  lang: { name: "inglés" }, ai: { tone: TONO_BASE }, gymDays: [1, 3, 5], tentName: "Tentaciones", tiempo: TIEMPO_BASE, features: { tutor: true }, onboarded: false, routine: cleanRoutines({}),
};
/** Los textos de fábrica anteriores, más informales, se cambian por los nuevos; lo que escribió el usuario no se toca. */
const ANTES: Record<string, string> = { "¿Has sido sincero?": "¿He dicho la verdad?", "¿Has evitado agobiarte?": "¿He mantenido la calma?", "¿Has evitado echar la culpa a otros?": "¿He evitado culpar a otros?", "¿Has estado mejor que ayer?": "¿He mejorado respecto a ayer?", "¿Has ayudado a alguien?": "¿He ayudado a alguien?", "¿Has sido amable?": "¿He sido amable?", "¿Has dedicado un mensaje especial a alguien?": "¿He dedicado un mensaje especial a alguien?", "¿Has disfrutado un buen momento?": "¿He disfrutado de un buen momento?", "¿Has seguido tu rutina?": "¿He seguido mi rutina?",
  "¿Prometes ser sincero hoy?": "¿Me comprometo hoy a decir la verdad?", "¿Prometes no hablar mal de nadie?": "¿Me comprometo a no hablar mal de nadie?", "¿Prometes evitar tus tentaciones?": "¿Me comprometo a evitar lo que me perjudica?", "Mentir": "Faltar a la verdad", "Ser muy duro conmigo": "Exigirme demasiado", "Comer de más": "Comer en exceso", "Demasiado móvil": "Uso excesivo del móvil", "Gremlins": "Tentaciones", "Fugas": "Tentaciones", "Dragones": "Tentaciones", "Agradecer": "Agradecimiento" };
const nuevo = (l: string) => ANTES[l] ?? l;
/** Saneado de una config que viene del cliente/BD: forma mínima válida, textos acotados, ids únicos. */
export function cleanConfig(x: any): AppConfig {
  const pairs = (v: any, d: [string, string][], n = 20): [string, string][] => { const seen = new Set<string>(); const o: [string, string][] = []; for (const r of Array.isArray(v) ? v : []) { const k = String(r?.[0] ?? "").slice(0, 30).replace(/[^\w-]/g, "") , l = nuevo(String(r?.[1] ?? "").slice(0, 80).trim()); if (k && l && !seen.has(k) && o.length < n) { seen.add(k); o.push([k, l]); } } return o.length ? o : d; };
  const habits = pairs(x?.habits, SAAS_DEFAULT.habits, 60), pepisIn = pairs(x?.pepis?.map?.((p: any) => [p[0], `${p[1]}|${p[2]}`]), []).map(([k, v]) => [k, ...v.split("|")] as [string, string, string]);
  const pepis = Array.isArray(x?.pepis) ? pepisIn.filter(([k]) => k !== "liar").map(([k, e, l]) => [k, (e || "•").slice(0, 4), nuevo((l || k).slice(0, 80))] as [string, string, string]) : SAAS_DEFAULT.pepis;
  const weights = Object.fromEntries(habits.map(([k]) => [k, Math.min(3, Math.max(1, Math.round(+x?.weights?.[k] || 2)))]));
  const features = { ...Object.fromEntries(["tutor", "horas", "examenes", "comunicacion"].map((k) => [k, x?.features?.[k] !== false])), crono: x?.features?.crono === true }, desde = num(x?.goalsWindow?.[0], 6, 0, 22);
  return { ...SAAS_DEFAULT, promises: pairs(x?.promises, SAAS_DEFAULT.promises, 6), glasses: num(x?.glasses, 8, 1, 20), meta: num(x?.meta, 8, 5, 10), horas: { am: num(x?.horas?.am, 5, 3, 14), pm: num(x?.horas?.pm, 20, 15, 23) }, goalsWindow: [desde, num(x?.goalsWindow?.[1], Math.max(8, desde + 1), desde + 1, 24)],
    partes: cleanPartes(x?.partes), tabs: cleanTabs(x?.tabs, features), rejilla: ["grande", "compacta"].includes(x?.rejilla) ? x.rejilla : undefined, habits, weights, questions: pairs(x?.questions, SAAS_DEFAULT.questions, 15), pepis, virtues: pairs(x?.virtues, SAAS_DEFAULT.virtues, 7),
    thanksLabel: nuevo(String(x?.thanksLabel ?? "Agradecimiento").slice(0, 40)) || "Agradecimiento", lang: { name: String(x?.lang?.name ?? "inglés").slice(0, 30) || "inglés", nivel: NIVELES.includes(x?.lang?.nivel) ? x.lang.nivel : "B1" }, objetivosDia: num(x?.objetivosDia, 3, 1, 3), tiempo: TIEMPO_BASE.map((m, i) => num(x?.tiempo?.[i], m, 0, 720)), vistos: [...new Set<string>((Array.isArray(x?.vistos) ? x.vistos : []).map((v: unknown) => String(v).slice(0, 50)))].slice(-60), cambio: /^\d{4}-\d{2}-\d{2}$/.test(String(x?.cambio)) ? x.cambio : undefined, previa: cleanPrevia(x?.previa), trato: x?.trato === "tu" ? "tu" : "usted", ai: { tone: !x?.ai?.tone || (!x.trato && x.ai.tone === TONO_TU) ? TONO_BASE : String(x.ai.tone).slice(0, 80), about: String(x?.ai?.about ?? "").slice(0, 600), perfil: cleanPerfil(x?.ai?.perfil) },
    gymDays: (Array.isArray(x?.gymDays) ? x.gymDays : []).map(Number).filter((d: number) => d >= 0 && d <= 6).slice(0, 7), tentName: nuevo(String(x?.tentName ?? "Tentaciones").slice(0, 30)), features, onboarded: !!x?.onboarded, setup: cleanSetup(x?.setup), habitMin: cleanMins(x?.habitMin, habits.map(([k]) => k)), habitGoals: cleanGoals(x?.habitGoals, habits.map(([k]) => k)), habitIcons: cleanIcons(x?.habitIcons, habits.map(([k]) => k)), routine: cleanRoutines(x?.routine) };
}
