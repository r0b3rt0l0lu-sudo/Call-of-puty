"use client";
import { setConfig } from "@midia/core";
// Preset de la versión PERSONAL. Vive aquí, y no en packages/core, para que no viaje en el JavaScript de Ritmia (apps/saas).
setConfig({
  tentName: "Pepis",
  habits: [["deporte", "Deporte"], ["estudio", "Estudio"], ["aleman", "Alemán"], ["lectura", "Lectura"], ["agua", "Beber 2 l de agua"], ["skincare", "Skin-care"], ["comunicacion", "Comunicación humana"]],
  weights: { estudio: 3, deporte: 3, aleman: 2, lectura: 2, comunicacion: 2, skincare: 1, agua: 1 },
  questions: [["ayuda", "¿Has ayudado a 2 personas?"], ["amable", "¿Has sido amable?"], ["sincero", "¿Has sido sincero?"], ["agobio", "¿Has evitado agobiarte?"], ["culpa", "¿Has evitado echar la culpa a otros?"], ["mensaje", "¿Has dedicado un mensaje especial a alguien?"], ["momento", "¿Has creado un momento especial?"], ["pepis", "¿Has cumplido los pepis y pepos?"], ["palabra", "¿Has aprendido una palabra nueva?"], ["rutina", "¿Has mejorado tu rutina?"], ["mejor", "¿Has sido mejor que ayer?"]],
  moods: [[1, "😞", "Muy mal"], [2, "🙁", "Mal"], [3, "😐", "Normal"], [4, "🙂", "Bien"], [5, "😄", "Genial"]],
  imps: { 1: { n: "Baja", s: "!" }, 2: { n: "Media", s: "!!" }, 3: { n: "Alta", s: "!!!" } },
  glasses: 8,
  pepis: [["pepo", "😤", "Ser muy duro"], ["food", "🍔", "Comer demasiado"], ["scroll", "📱", "Demasiado móvil"], ["xxx", "🔞", "XXX"], ["liar", "🤥", "Mentir"]],
  virtues: [["valentia", "Valentía"], ["disciplina", "Disciplina"], ["confianza", "Confianza"], ["resiliencia", "Resiliencia"], ["constancia", "Constancia"]],
  promises: [["lie", "¿Prometes no mentir hoy?"], ["gossip", "¿Prometes no hablar mal de nadie?"], ["tempt", "¿Prometes evitar tus tentaciones?"]],
  thanksLabel: "Da gracias a Dios",
  goalsWindow: [6, 8],
  tabs: ["/progreso", "/examenes", "/coach"], // Crecimiento solo existe en Ritmia
});
/** Envuelve la app: al importarse deja puesta la configuración antes de pintar nada. */
export default function Preset({ children }: { children: React.ReactNode }) { return <>{children}</>; }
