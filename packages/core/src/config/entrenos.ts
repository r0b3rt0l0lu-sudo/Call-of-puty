import { addDays, fromIso, mondayOf } from "../dates";
import type { Day, Days } from "../types";
import type { AppConfig } from "./runtime";

/** Un deporte del catálogo. `focos`: lo que se puede trabajar ese día, para elegirlo sin escribir. */
export type Deporte = { id: string; t: string; o: string; focos: string[] };
const FUERZA = ["Cuerpo entero", "Tren superior", "Tren inferior", "Pecho y tríceps", "Espalda y bíceps", "Pierna", "Hombro"], EQUIPO = ["Entrenamiento", "Partido", "Técnica", "Físico"];
export const DEPORTES: Deporte[] = [
  { id: "gimnasio", t: "Gimnasio", o: "pesa", focos: [...FUERZA, "Cardio"] },
  { id: "fuerza", t: "Fuerza", o: "rusa", focos: FUERZA },
  { id: "atletismo", t: "Atletismo", o: "crono", focos: ["Series", "Fondo", "Técnica", "Velocidad", "Saltos", "Lanzamientos", "Competición"] },
  { id: "correr", t: "Correr", o: "zapatilla", focos: ["Suave", "Series", "Tirada larga", "Cuestas"] },
  { id: "bici", t: "Ciclismo", o: "bici", focos: ["Suave", "Fondo", "Intervalos", "Montaña"] },
  { id: "natacion", t: "Natación", o: "nado", focos: ["Técnica", "Fondo", "Series"] },
  { id: "futbol", t: "Fútbol", o: "balon", focos: EQUIPO },
  { id: "baloncesto", t: "Baloncesto", o: "canasto", focos: EQUIPO },
  { id: "raqueta", t: "Pádel o tenis", o: "raqueta", focos: ["Clase", "Partido", "Técnica"] },
  { id: "combate", t: "Artes marciales", o: "guante", focos: ["Técnica", "Combate", "Físico"] },
  { id: "yoga", t: "Yoga o pilates", o: "esterilla", focos: ["Suave", "Fuerza", "Flexibilidad"] },
  { id: "baile", t: "Baile", o: "bola", focos: ["Clase", "Ensayo", "Técnica"] },
  { id: "senderismo", t: "Senderismo", o: "bota", focos: ["Ruta corta", "Ruta larga"] },
  { id: "escalada", t: "Escalada", o: "montana", focos: ["Bloque", "Cuerda", "Fuerza"] },
  { id: "otro", t: "Otro deporte", o: "bandera", focos: EQUIPO },
];
/** Actividad breve para los días sin entreno: [id, nombre, cuánto, objeto]. */
export const SUAVES: [string, string, string, string][] = [
  ["flexiones", "Flexiones", "3 series de 10", "paralelas"], ["sentadillas", "Sentadillas", "3 series de 15", "muelle"], ["caminar", "Caminar", "30 minutos", "huella"],
  ["estirar", "Estirar", "10 minutos", "acordeon"], ["comba", "Saltar a la comba", "5 minutos", "cuerda"], ["escaleras", "Subir escaleras", "10 minutos", "escalera"], ["descanso", "Descansar", "Sin ejercicio", "almohada"],
];
/** Lo previsto un día de la semana, en minutos desde las 0:00. Sin `de`, no tiene hora fija. */
export type Hueco = { de?: number; a?: number; foco?: string };
export type Entreno = { dep: string; /** Por día de la semana, con el domingo en 0. */ dias: Record<string, Hueco> };
/** Lo que toca un día, listo para pintar. */
export type Toca = Hueco & { id: string; t: string; o: string; /** Actividad breve de un día sin entreno. */ suave?: string };

export const HORA_SERIE: Hueco = { de: 18 * 60, a: 19 * 60 };
const MAX = 24 * 60;
/** Saneado: deportes conocidos y sin repetir, solo con días válidos; una hora incompleta o al revés se descarta. */
export function cleanEntrenos(x: unknown): Entreno[] {
  const out: Entreno[] = [];
  for (const e of Array.isArray(x) ? x : []) {
    const dep = DEPORTES.find((d) => d.id === e?.dep), dias: Record<string, Hueco> = {}; if (!dep || out.some((y) => y.dep === dep.id)) continue;
    for (let i = 0; i < 7; i++) { const h = e.dias?.[i]; if (!h || typeof h !== "object") continue; const { de, a, foco } = h;
      dias[i] = { ...(Number.isInteger(de) && Number.isInteger(a) && de >= 0 && a > de && a <= MAX && { de, a }), ...(dep.focos.includes(foco) && { foco }) }; }
    if (Object.keys(dias).length) out.push({ dep: dep.id, dias });
  }
  return out;
}
export const diasEntreno = (l: Entreno[]) => [0, 1, 2, 3, 4, 5, 6].filter((d) => l.some((e) => e.dias[d]));
export const cleanSuave = (x: unknown) => (SUAVES.some(([k]) => k === x) ? (x as string) : "caminar");

/** Deporte o actividad breve por su id. */
export function actividad(id: string): Toca | undefined {
  const d = DEPORTES.find((x) => x.id === id), s = SUAVES.find(([k]) => k === id);
  return d ? { id, t: d.t, o: d.o } : s && { id, t: s[1], o: s[3], suave: s[2] };
}
type Plan = Pick<AppConfig, "entrenos" | "suave">;
/** Lo que toca ese día, por hora. Si ese día se ha cambiado a mano, manda el cambio. Vacío mientras no haya nada configurado. */
export function entrenosDe(c: Plan, iso: string, d?: Day): Toca[] {
  if (!c.entrenos?.length) return [];
  const w = fromIso(iso).getDay(), de = (e: Entreno): Toca => ({ ...actividad(e.dep)!, ...e.dias[w] }), hoy = c.entrenos.filter((e) => e.dias[w]).map(de), otro = typeof d?.entreno === "string" ? actividad(d.entreno) : undefined;
  if (otro) return [hoy.find((x) => x.id === otro.id) ?? otro];
  return hoy.length ? hoy.sort((a, b) => (a.de ?? MAX) - (b.de ?? MAX)) : [actividad(cleanSuave(c.suave))!];
}
/** El hábito que se marca al entrenar, si la persona lo tiene. */
export const habitoEntreno = (ids: string[]) => ids.find((k) => k === "ejercicio" || k === "deporte");
/** ¿Está hecha esa actividad? El hábito marcado las da todas por hechas. */
export const hechoDe = (d: Day | undefined, ids: string[], id: string) => { const k = habitoEntreno(ids); return (!!k && !!d?.habits?.[k]) || !!(d?.entrenos as Record<string, boolean> | undefined)?.[id]; };
/** Entrenos hechos en la semana de `iso`. Con un plan, la actividad breve de los demás días no cuenta como entreno. */
export const entrenosHechos = (c: Plan, days: Days, iso: string, ids: string[]) => { const mon = mondayOf(iso);
  return Array.from({ length: 7 }, (_, i) => addDays(mon, i)).filter((x) => { const l = entrenosDe(c, x, days[x]), k = habitoEntreno(ids); return l.length ? !l[0].suave && l.some((e) => hechoDe(days[x], ids, e.id)) : !!k && !!days[x]?.habits?.[k]; }).length; };

/** «Gimnasio y atletismo» */
export const juntos = (l: string[]) => l.map((t, i) => (i ? t.charAt(0).toLowerCase() + t.slice(1) : t)).join(" y ");
export const hm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
/** «Pierna, de 18:00 a 19:30» */
export const detalleDe = (x: Toca) => x.suave ?? [x.foco, x.de != null ? `de ${hm(x.de)} a ${hm(x.a!)}` : ""].filter(Boolean).join(", ").replace(/^./, (c) => c.toUpperCase());
