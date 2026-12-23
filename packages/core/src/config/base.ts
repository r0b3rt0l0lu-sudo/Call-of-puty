// Configuración neutra de partida: nada personal, porque viaja en el JavaScript público. El preset de la versión personal está en apps/personal.
export const QUESTION_SUGGESTIONS: [string, string][] = [["ayuda", "¿He ayudado a alguien?"], ["amable", "¿He sido amable?"], ["sincero", "¿He dicho la verdad?"], ["agobio", "¿He mantenido la calma?"], ["culpa", "¿He evitado culpar a otros?"], ["mensaje", "¿He dedicado un mensaje especial a alguien?"], ["momento", "¿He disfrutado de un buen momento?"], ["rutina", "¿He seguido mi rutina?"], ["mejor", "¿He mejorado respecto a ayer?"]];
export const BASE = {
  habits: [["ejercicio", "Ejercicio"], ["estudio", "Estudio o trabajo profundo"], ["lectura", "Lectura"], ["agua", "Beber agua"], ["cuidado", "Cuidado personal"]] as [string, string][],
  weights: { ejercicio: 3, estudio: 3, lectura: 2, agua: 1, cuidado: 1 } as Record<string, number>,
  questions: QUESTION_SUGGESTIONS.slice(0, 7),
  moods: [[1, "😞", "Muy mal"], [2, "🙁", "Mal"], [3, "😐", "Normal"], [4, "🙂", "Bien"], [5, "😄", "Muy bien"]] as [number, string, string][],
  imps: { 1: { n: "Baja", s: "!" }, 2: { n: "Media", s: "!!" }, 3: { n: "Alta", s: "!!!" } } as Record<number, { n: string; s: string }>,
  glasses: 8,
  pepis: [["t1", "😤", "Exigirme demasiado"], ["t2", "🍔", "Comer en exceso"], ["t3", "📱", "Uso excesivo del móvil"]] as [string, string, string][],
  virtues: [["valentia", "Valentía"], ["disciplina", "Disciplina"], ["confianza", "Confianza"], ["resiliencia", "Resiliencia"], ["constancia", "Constancia"]] as [string, string][],
  promises: [["lie", "¿Me comprometo hoy a decir la verdad?"], ["gossip", "¿Me comprometo a no hablar mal de nadie?"], ["tempt", "¿Me comprometo a evitar lo que me perjudica?"]] as [string, string][],
  thanksLabel: "Agradecimiento",
  goalsWindow: [6, 8] as [number, number],
};
