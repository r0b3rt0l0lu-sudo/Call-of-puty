import type { AppConfig } from "./runtime";
import { cleanRoutines } from "./routines";
import type { Entreno } from "./entrenos";
import { cleanConfig } from "./saas";
/** La rutina con la que nació la aplicación, para activarla de un toque. Usa los ids de serie: así se conservan las rachas y lo ya registrado. */
export const ORIGINAL = {
  habits: [["ejercicio", "Deporte"], ["estudio", "Estudio"], ["idioma", "Alemán"], ["lectura", "Lectura"], ["agua", "Beber 2 litros de agua"], ["cuidado", "Cuidado de la piel"], ["social", "Comunicación humana"]],
  weights: { ejercicio: 3, estudio: 3, idioma: 2, lectura: 2, social: 2, agua: 1, cuidado: 1 }, habitIcons: { cuidado: "gota", social: "corazon" }, habitGoals: {}, habitMin: {}, glasses: 8,
  questions: [["ayuda", "¿He ayudado a dos personas?"], ["amable", "¿He sido amable?"], ["sincero", "¿He dicho la verdad?"], ["agobio", "¿He mantenido la calma?"], ["culpa", "¿He evitado culpar a otros?"], ["mensaje", "¿He dedicado un mensaje especial a alguien?"], ["momento", "¿He creado un momento especial?"], ["evitado", "¿He evitado lo que me había propuesto?"], ["palabra", "¿He aprendido una palabra nueva?"], ["rutina", "¿He mejorado mi rutina?"], ["mejor", "¿He mejorado respecto a ayer?"]],
  tentName: "Personalidades", pepis: [["t1", "•", "Exigirme demasiado"], ["t2", "•", "Comer en exceso"], ["t3", "•", "Uso excesivo del móvil"], ["t4", "•", "Ceder a los impulsos"], ["t5", "•", "Faltar a la verdad"]],
  routine: cleanRoutines({ am: { guia: "escrito", custom: [["promesa", "Prometer: decir la verdad, no hablar mal de nadie y evitar las tentaciones"]] }, pm: { guia: "balance" }, stretchMin: 5 }), thanksLabel: "Dar gracias a Dios",
  goalsWindow: [6, 8], objetivosDia: 3, horas: { am: 5, pm: 20 }, gymDays: [1, 3, 5], entrenos: [] as Entreno[], suave: "caminar", meta: 8, partes: undefined, lang: { name: "alemán", nivel: "B1" }, features: { tutor: true, horas: true, examenes: true, comunicacion: true },
} satisfies Partial<AppConfig>;
const CLAVES = Object.keys(ORIGINAL) as (keyof AppConfig)[], solo = (c: AppConfig) => Object.fromEntries(CLAVES.map((k) => [k, c[k]])) as Partial<AppConfig>;
/** Lo que había antes, saneado. */
export const cleanPrevia = (x: unknown) => (x && typeof x === "object" ? solo(cleanConfig(x)) : undefined);
/** Al activarla se guarda lo anterior, que vuelve tal cual al desactivarla. Las funciones que no trae (el cronómetro) se quedan como estén. */
export const conOriginal = (c: AppConfig, on: boolean): AppConfig =>
  on === !!c.previa ? c : cleanConfig(on ? { ...c, ...ORIGINAL, features: { ...c.features, ...ORIGINAL.features }, previa: solo(c) } : { ...c, ...c.previa, previa: undefined });
