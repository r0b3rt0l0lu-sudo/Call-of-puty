/** Cronómetro de estudio o trabajo. Guarda instantes, no segundos contados: así sigue bien con la pantalla apagada o la app cerrada. */
export type Crono = { tipo: "estudio" | "trabajo"; /** Día al que se suma, el del comienzo. */ iso: string; ini: number; /** Milisegundos efectivos antes de la última pausa. */ acc: number; /** Desde cuándo corre; null en pausa. */ desde: number | null; /** Última pausa. */ ult: number; /** Sesión de estudio que se cronometra. */ ses?: string; titulo?: string };
export const nuevoCrono = (tipo: Crono["tipo"], iso: string, now: number, ses?: string, titulo?: string): Crono => ({ tipo, iso, ini: now, acc: 0, desde: now, ult: now, ses, titulo });
export const pausa = (c: Crono, now: number): Crono => (c.desde == null ? c : { ...c, acc: c.acc + Math.max(0, now - c.desde), desde: null, ult: now });
export const sigue = (c: Crono, now: number): Crono => (c.desde == null ? { ...c, desde: now } : c);
/** Efectivo: solo mientras corre. Total: del comienzo a la última actividad, con las pausas intermedias. En milisegundos. */
export const mide = (c: Crono, now: number) => { const p = pausa(c, now); return { efectivo: p.acc, total: Math.max(p.acc, p.ult - p.ini) }; };
type H = { /** Minutos previstos para ese día, si se cambian. */ meta?: number; et?: number; ep?: number; tt?: number; at?: number; ap?: number };
const horas = (n: number) => Math.min(24, Math.max(0, Math.round(n * 1e4) / 1e4));
/** Suma (o resta, en negativo) horas al día. El efectivo nunca pasa del total. */
export const sumaHoras = (h: H = {}, total: number, efectivo: number, trabajo = false): H => { const et = horas((h.et ?? 0) + total); return { ...h, et, ep: Math.min(et, horas((h.ep ?? 0) + efectivo)), ...((trabajo || h.tt) && { tt: Math.min(et, horas((h.tt ?? 0) + (trabajo ? total : 0))) }) }; };
/** Lo repartido entre exámenes ya forma parte del día: solo sube las horas si el reparto es mayor que lo registrado. */
export const alMenos = (h: H = {}, min: number): H => sumaHoras(h, Math.max(0, min / 60 - (h.et ?? 0)), Math.max(0, min / 60 - (h.ep ?? 0)));
/** Minutos previstos para un día; `dow` como en getDay(). */
export const objetivoDe = (tiempo: number[] | undefined, iso: string) => tiempo?.[new Date(iso + "T12:00").getDay()] ?? 0;
/** Lo previsto para un día concreto: lo que se decidió ese día o, si no, lo de su día de la semana. */
export const metaDia = (tiempo: number[] | undefined, iso: string, h?: H | null) => h?.meta ?? objetivoDe(tiempo, iso);
export const duracion = (min: number) => { const m = Math.round(min), h = Math.floor(m / 60); return !h ? `${m} min` : m % 60 ? `${h} h ${m % 60} min` : `${h} h`; };
