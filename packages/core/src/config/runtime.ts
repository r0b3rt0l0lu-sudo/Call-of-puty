import { BASE } from "./base";
export type AppConfig = typeof BASE & { lang?: { name: string; nivel?: string }; objetivosDia?: number; /** Minutos efectivos previstos cada día de la semana, empezando por el domingo. */ tiempo?: number[]; /** Ofertas ya contestadas con «Conservar» o «Ahora no». */ vistos?: string[]; /** Día del último cambio de ajustes. */ cambio?: string; /** Lo que había antes de activar la rutina original; solo existe mientras está activa. */ previa?: Partial<AppConfig>; trato?: "usted" | "tu"; ai?: { tone: string; about?: string; perfil?: Record<string, string[]> }; meta?: number; horas?: { am: number; pm: number }; partes?: string[]; tabs?: string[]; rejilla?: "grande" | "compacta"; gymDays?: number[]; /** Deportes con sus días y horas; de aquí sale `gymDays` cuando hay alguno. */ entrenos?: import("./entrenos").Entreno[]; /** Actividad de los días sin entreno. */ suave?: string; tentName?: string; features?: Record<string, boolean>; habitIcons?: Record<string, string>; habitGoals?: Record<string, import("./goals").HabitGoal>; habitMin?: Record<string, string>; onboarded?: boolean; setup?: import("./setup").Setup; compromiso?: import("./setup").Compromiso; bloqueo?: import("./setup").AjusteBloqueo; routine?: import("./routines").Routines };
/** Configuración viva de la app. Empieza neutra; cada app pone la suya con setConfig antes de pintar (la personal, su preset; la SaaS, la del usuario). */
export const C: AppConfig = { ...BASE };
/** Listas de ids con identidad estable: se mutan en sitio para que los `const H = habitIds` de nivel de módulo sigan vigentes. */
export const habitIds: string[] = [], questionIds: string[] = [];
const sync = () => { habitIds.splice(0, Infinity, ...C.habits.map(([k]) => k)); questionIds.splice(0, Infinity, ...(C.partes && !C.partes.includes("diario") ? [] : C.questions.map(([k]) => k))); // sin Diario no se pueden contestar: no cuentan en la nota
};
sync();
export const setConfig = (c: Partial<AppConfig>) => { Object.assign(C, c); sync(); };
/** Texto según el trato elegido; de usted mientras no se diga otra cosa. Usar al pintar, nunca en constantes de módulo: la config llega después. */
export const ud = (usted: string, tu: string) => (C.trato === "tu" ? tu : usted);
/** Idioma que se practica: personal = alemán fijo; SaaS = el elegido en el onboarding. */
export const langName = () => C.lang?.name ?? "alemán";
export const langIcon = () => (C.lang ? "🗣️" : "🇩🇪");
export const tentName = () => C.tentName ?? "Tentaciones";
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
