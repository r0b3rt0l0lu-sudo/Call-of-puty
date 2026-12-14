// Preset de la versión PERSONAL: tus hábitos, preguntas, pepis, virtudes y categorías tal como están hoy.
export const PERSONAL = {
  habits: [["deporte", "Deporte"], ["estudio", "Estudio"], ["aleman", "Alemán"], ["lectura", "Lectura"], ["agua", "Beber 2 l de agua"], ["skincare", "Skin-care"], ["comunicacion", "Comunicación humana"]] as [string, string][],
  weights: { estudio: 3, deporte: 3, aleman: 2, lectura: 2, comunicacion: 2, skincare: 1, agua: 1 } as Record<string, number>,
  questions: [["ayuda", "¿Has ayudado a 2 personas?"], ["amable", "¿Has sido amable?"], ["sincero", "¿Has sido sincero?"], ["agobio", "¿Has evitado agobiarte?"], ["culpa", "¿Has evitado echar la culpa a otros?"], ["mensaje", "¿Has dedicado un mensaje especial a alguien?"], ["momento", "¿Has creado un momento especial?"], ["pepis", "¿Has cumplido los pepis y pepos?"], ["palabra", "¿Has aprendido una palabra nueva?"], ["rutina", "¿Has mejorado tu rutina?"], ["mejor", "¿Has sido mejor que ayer?"]] as [string, string][],
  moods: [[1, "😞", "Muy mal"], [2, "🙁", "Mal"], [3, "😐", "Normal"], [4, "🙂", "Bien"], [5, "😄", "Genial"]] as [number, string, string][],
  imps: { 1: { n: "Baja", s: "!" }, 2: { n: "Media", s: "!!" }, 3: { n: "Alta", s: "!!!" } } as Record<number, { n: string; s: string }>,
  glasses: 8,
  pepis: [["pepo", "😤", "Ser muy duro"], ["food", "🍔", "Comer demasiado"], ["scroll", "📱", "Demasiado móvil"], ["xxx", "🔞", "XXX"], ["liar", "🤥", "Mentir"]] as [string, string, string][],
  virtues: [["valentia", "Valentía"], ["disciplina", "Disciplina"], ["confianza", "Confianza"], ["resiliencia", "Resiliencia"], ["constancia", "Constancia"]] as [string, string][],
  promises: [["lie", "¿Prometes no mentir hoy?"], ["gossip", "¿Prometes no hablar mal de nadie?"], ["tempt", "¿Prometes evitar tus tentaciones?"]] as [string, string][],
  thanksLabel: "Da gracias a Dios",
  goalsWindow: [6, 8] as [number, number],
  weekCats: [["estudio", "📚 Estudio"], ["familia", "👨‍👩‍👧 Familia"], ["deportista", "🏋️ Deportista"], ["amigo", "🤝 Amigo"], ["novio", "❤️ Novio"], ["crecimiento", "🌱 Crecimiento"]] as [string, string][],
};
