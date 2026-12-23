import { OBJ_CRECIMIENTO, conFicha } from "./crecimiento";
// Catálogo de iconos de hábito (35 formas) y su validación. Las formas (trazados SVG) viven en packages/ui; aquí solo ids, áreas y textos.
export const ICON_AREAS: [string, string[]][] = [
  ["Cuerpo", ["pesa", "zapatilla", "huella", "bici", "manzana", "vaso", "gota", "pastilla", "diente"]],
  ["Descanso y mente", ["cama", "luna", "hoja", "sol", "movil", "auriculares"]],
  ["Dinero y trabajo", ["reloj", "portatil", "hucha", "billete", "maleta", "diana"]],
  ["Personas", ["bocadillo", "corazon", "telefono"]],
  ["Casa y cuidado", ["olla", "maceta", "escoba"]],
  ["Tiempo propio", ["libro", "lapiz", "nota", "paleta", "estrella", "calendario", "crono", "llama"]],
];
export const ICON_KINDS: string[] = [...ICON_AREAS.flatMap(([, k]) => k), ...OBJ_CRECIMIENTO];
/** Al elegir un icono del catálogo: id del hábito (algunos ids los usa la app: agua, lectura…) y nombre propuesto. */
export const ICON_DEFAULTS: Record<string, [string, string]> = {
  pesa: ["ejercicio", "Ejercicio"], zapatilla: ["correr", "Salir a correr"], huella: ["pasear", "Pasear"], bici: ["bici", "Bicicleta"], manzana: ["fruta", "Alimentación sana"],
  vaso: ["agua", "Beber agua"], gota: ["piel", "Cuidar la piel"], pastilla: ["medicacion", "Tomar la medicación"], diente: ["cuidado", "Cuidado personal"],
  cama: ["cama", "Hacer la cama"], luna: ["sueno", "Dormir bien"], hoja: ["meditacion", "Meditar"], sol: ["sol", "Tomar el sol"], movil: ["pantalla", "Reducir el móvil"], auriculares: ["podcast", "Escuchar un podcast"],
  reloj: ["estudio", "Estudio o trabajo profundo"], portatil: ["trabajo", "Avanzar en mi proyecto"], hucha: ["ahorro", "Ahorrar"], billete: ["gastos", "Revisar mis gastos"], maleta: ["preparar", "Preparar el día siguiente"], diana: ["objetivo", "Objetivo del día"],
  bocadillo: ["idioma", "Practicar un idioma"], corazon: ["gratitud", "Cuidar de un ser querido"], telefono: ["llamar", "Llamar a un ser querido"],
  olla: ["cocinar", "Cocinar en casa"], maceta: ["plantas", "Cuidar las plantas"], escoba: ["orden", "Ordenar la casa"],
  libro: ["lectura", "Lectura"], lapiz: ["escribir", "Escribir"], nota: ["musica", "Practicar música"], paleta: ["crear", "Actividad creativa"], estrella: ["mio", "Tiempo para mí"], calendario: ["planificar", "Planificar el día"], crono: ["foco", "Sesión de foco"], llama: ["constancia", "Constancia diaria"],
};
/** Hábitos sencillos que se eligen en Crecimiento: los del catálogo que no repiten una ficha ni otro de la lista. [icono, id, nombre] */
export const BASICOS: [string, string, string][] = Object.entries(ICON_DEFAULTS).filter(([, [id]]) => !conFicha(id) && !["objetivo", "foco", "constancia"].includes(id)).map(([o, [id, l]]) => [o, id, l]);
const GUESS: [RegExp, string][] = [[/agua|beb/i, "vaso"], [/ejerc|entren|gym|gimn/i, "pesa"], [/estudi|trabaj|foco/i, "reloj"], [/le[ei]|libro|lectur/i, "libro"], [/idioma|ingl|alem|franc/i, "bocadillo"], [/medit|respir/i, "hoja"], [/sue|dorm/i, "luna"], [/corr|run/i, "zapatilla"], [/ahorr/i, "hucha"], [/cuidado|dent/i, "diente"], [/test|simulacro|examen/i, "lapiz"], [/repas/i, "calendario"], [/descone|pantalla|m[oó]vil/i, "movil"]];
/** Icono de un hábito: el elegido, o uno que encaje con su nombre, o la estrella. */
export const iconFor = (id: string, label: string, icons?: Record<string, string>): string => icons?.[id] ?? (ICON_KINDS.includes(id) ? id : GUESS.find(([r]) => r.test(id + " " + label))?.[1] ?? "estrella");
const IMG = /^img:data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
/** Saneado: solo ids de hábitos existentes; valores = forma del catálogo o imagen subida (acotada). */
export function cleanIcons(x: any, ids: string[]): Record<string, string> {
  const o: Record<string, string> = {}; let imgs = 0;
  for (const k of ids) { const v = x?.[k]; if (typeof v !== "string") continue; if (ICON_KINDS.includes(v)) o[k] = v; else if (v.length <= 16000 && IMG.test(v) && imgs < 12) { o[k] = v; imgs++; } }
  return o;
}
