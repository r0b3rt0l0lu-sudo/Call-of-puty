import { SAAS_DEFAULT, TONO_BASE, cleanConfig } from "./saas";
import { cleanRoutines } from "./routines";
import type { AppConfig } from "./runtime";

type P = [string, string];
const H = (l: [string, string, number][]) => ({ habits: l.map(([k, t]) => [k, t] as P), weights: Object.fromEntries(l.map(([k, , w]) => [k, w])) });

/** El perfil elegido ya responde a esta pregunta del Coach. */
const dedica = (o: string) => ({ tone: TONO_BASE, perfil: { ocupacion: [o] } });

export type Profile = { id: string; emoji: string; name: string; desc: string; cfg: Partial<AppConfig> };
/** Puntos de partida del onboarding: el usuario puede cambiarlo todo después. */
export const PROFILES: Profile[] = [
  { id: "estudiante", emoji: "🎓", name: "Estudiante", desc: "Clases, exámenes y constancia.", cfg: { ...H([["estudio", "Estudio", 3], ["repaso", "Repaso del día", 2], ["ejercicio", "Ejercicio", 2], ["sueno", "Dormir bien", 2], ["agua", "Beber agua", 1]]), tiempo: [0, 120, 120, 120, 120, 120, 0], tentName: "Tropiezos", pepis: [["movil", "📱", "Móvil mientras estudio"], ["procr", "⏳", "Procrastinar"], ["noche", "🌙", "Trasnochar"]], routine: cleanRoutines({ stretchMin: 3 }), tabs: ["/semana", "/calendario", "/examenes"], ai: dedica("estudios") } },
  { id: "opositor", emoji: "📖", name: "Opositor", desc: "Horas de estudio, repasos y constancia a largo plazo.", cfg: { ...H([["estudio", "Horas de estudio", 3], ["repaso", "Repaso espaciado", 3], ["test", "Test o simulacro", 2], ["ejercicio", "Ejercicio", 2], ["desconexion", "Desconexión", 1]]), tiempo: [0, 240, 240, 240, 240, 240, 120], tentName: "Tentaciones", pepis: [["movil", "📱", "Móvil y redes"], ["procr", "⏳", "Procrastinar"], ["ansiedad", "😰", "Preocupación excesiva"]], routine: cleanRoutines({}), tabs: ["/semana", "/calendario", "/examenes"], ai: dedica("oposicion") } },
  { id: "deportista", emoji: "🏋️", name: "Deporte y salud", desc: "Entrenamiento, alimentación, sueño y recuperación.", cfg: { ...H([["ejercicio", "Entrenamiento", 3], ["comida", "Alimentación equilibrada", 2], ["sueno", "Dormir bien", 3], ["estiramiento", "Estiramientos", 1], ["agua", "Beber agua", 1]]), gymDays: [1, 2, 3, 4, 5], tentName: "Tropiezos", pepis: [["comer", "🍔", "Comer en exceso"], ["salto", "🛋️", "Omitir el entrenamiento"], ["alcohol", "🍺", "Alcohol"]], routine: cleanRoutines({ pm: { off: ["review"] }, stretchMin: 10 }), tabs: ["/semana", "/calendario", "/progreso"] } },
  { id: "profesional", emoji: "💼", name: "Trabajo y proyectos", desc: "Concentración, proyectos y vida equilibrada.", cfg: { ...H([["foco", "Trabajo profundo", 3], ["ejercicio", "Ejercicio", 2], ["lectura", "Lectura", 2], ["meditacion", "Meditar", 1], ["agua", "Beber agua", 1]]), tentName: "Distracciones", pepis: [["movil", "📱", "Distracciones"], ["correo", "📧", "Revisar el correo sin pausa"], ["tarde", "🌙", "Trabajar de noche"]], routine: cleanRoutines({}), tabs: ["/crecimiento", "/semana", "/calendario"] } },
  { id: "bienestar", emoji: "🌿", name: "Bienestar", desc: "Calma, descanso y hábitos sencillos.", cfg: { ...H([["meditacion", "Meditar", 2], ["sueno", "Dormir bien", 2], ["ejercicio", "Actividad física", 2], ["cuidado", "Cuidado personal", 1], ["agua", "Beber agua", 1]]), tentName: "Tentaciones", pepis: [["movil", "📱", "Uso excesivo del móvil"], ["duro", "😤", "Exigirme demasiado"]], routine: cleanRoutines({ pm: { off: ["review"] }, stretchMin: 5 }), goalsWindow: [6, 11], partes: ["habitos", "manana", "entreno", "diario", "noche"], tabs: ["/crecimiento", "/semana", "/progreso"] } },
  { id: "familia", emoji: "🏡", name: "Familia y casa", desc: "La familia, el hogar y tiempo propio.", cfg: { ...H([["familia", "Tiempo en familia", 3], ["mio", "Tiempo para mí", 2], ["ejercicio", "Actividad física", 2], ["sueno", "Dormir bien", 2], ["orden", "Casa en orden", 1]]), habitIcons: { familia: "corazon", mio: "estrella", orden: "escoba" }, tentName: "Tropiezos", pepis: [["paciencia", "😤", "Perder la paciencia"], ["movil", "📱", "Móvil en la mesa"], ["olvido", "🫥", "Dejarme para el final"]], routine: cleanRoutines({}), goalsWindow: [6, 10] } },
  { id: "libre", emoji: "✨", name: "Empezar de cero", desc: "Cinco hábitos de base y el resto, a elegir en Crecimiento.", cfg: {} },
];
/** Config completa y saneada de un perfil. */
export const profileConfig = (id: string): AppConfig => cleanConfig({ ...SAAS_DEFAULT, ...(PROFILES.find((p) => p.id === id)?.cfg ?? {}) });
