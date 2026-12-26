// Datos inventados con los que se graban los tutoriales: jueves 19 de noviembre de 2026 y nueve semanas registradas antes.
export const HOY = "2026-11-19";
const suma = (iso, n) => { const d = new Date(iso + "T12:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const LUNES = suma(HOY, -3);
/** Segundos de uso de las apps elegidas en las cuatro últimas semanas, como los da Android: bajan en la última. */
export const HISTORIA = { ini: suma(HOY, -40), dias: Object.fromEntries(Array.from({ length: 28 }, (_, i) => [suma(HOY, -i), i < 5 ? 1500 + i * 200 : 3600 + (i % 4) * 900])) };
const CFG = {
  habits: [["foco", "Trabajo profundo"], ["ejercicio", "Ejercicio"], ["lectura", "Lectura"], ["meditacion", "Meditar"], ["agua", "Beber agua"]], weights: { foco: 3, ejercicio: 2, lectura: 2, meditacion: 1, agua: 1 },
  questions: [["ayuda", "¿He ayudado a alguien?"], ["amable", "¿He sido amable?"], ["agobio", "¿He mantenido la calma?"], ["momento", "¿He disfrutado de un buen momento?"]],
  glasses: 8, pepis: [["movil", "📱", "Distracciones"], ["tarde", "🌙", "Trabajar de noche"]], tentName: "Distracciones", goalsWindow: [6, 11], gymDays: [1, 3, 5], tiempo: [0, 120, 120, 120, 120, 90, 0], meta: 8, trato: "usted", onboarded: true,
  lang: { name: "inglés", nivel: "B1" }, features: { tutor: false, horas: true, examenes: true, comunicacion: true, crono: false }, cambio: HOY, setup: { videos: true, revisado: HOY },
};
/** Lo que hay guardado en el navegador al empezar cada vídeo. `cfg` y `hoy` cambian los ajustes y el día en curso. */
export function semilla({ cfg = {}, hoy = {}, extra = {} } = {}) {
  const o = { cfg: { ...CFG, ...cfg } };
  for (let i = 1; i <= 63; i++) {
    const iso = suma(HOY, -i), dow = new Date(iso + "T12:00Z").getUTCDay(), azar = (n) => ((i * 7919 + n * 104729) % 97) / 97, bien = i < 12 || azar(1) > 0.35, h = { foco: dow % 6 ? bien : azar(6) > 0.7, ejercicio: dow !== 4 && azar(2) > 0.25, lectura: i < 9 || azar(3) > 0.4, meditacion: azar(4) > 0.35, agua: azar(5) > 0.3 };
    o["day:" + iso] = { habits: h, water: h.agua ? 8 : 5, pages: h.lectura ? 12 + (i % 9) : 0, mood: bien ? 4 + (i % 2) : 3, answers: { ayuda: azar(7) > 0.4 ? "si" : "no", amable: "si", agobio: bien ? "si" : "no", momento: azar(8) > 0.3 ? "si" : "no" }, pepi: { movil: azar(9) > 0.8 ? "fall" : "ok", tarde: azar(10) > 0.85 ? "fall" : "ok" },
      tasks: [{ text: "Revisar el correo", done: true, imp: 1 }, { text: "Preparar la reunión", done: bien, imp: 2 }], hours: dow % 6 ? { ep: 1.5 + (i % 3) * 0.5, et: 2.5 + (i % 3) * 0.5, tt: 2 } : {}, hw: CFG.weights, carried: true, carriedKeys: [] };
  }
  o["day:" + HOY] = { tasks: [{ text: "Enviar el informe", done: false, imp: 3 }, { text: "Llamar a Marta", done: false, imp: 1 }], hw: CFG.weights, carried: true, carriedKeys: [], ...hoy };
  o["weeks:" + LUNES] = { cats: { rutinarios: [{ text: "Entrenar tres días", done: true }, { text: "Leer 60 páginas", done: false }] }, big: [{ text: "Presentar el proyecto", done: false }] };
  o["weeks:" + suma(LUNES, -7)] = { cats: { rutinarios: [{ text: "Entrenar tres días", done: true }, { text: "Acostarme antes de las once", done: true }] }, big: [{ text: "Terminar la propuesta", done: true }] };
  for (const [k, v] of Object.entries(extra)) o[k] = v;
  return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
}
