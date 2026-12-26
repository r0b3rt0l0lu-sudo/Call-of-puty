/** Aflojar el bloqueo de Android tiene un precio: puntos de la nota de hoy o, con la opción dura, la firma del compromiso. */
export const RESTA = 2, RESTA_PASE = 4, PASES = 2;
/** Lo que protege una lista: las apps con sus minutos al día (0, sin tope) y las franjas (el bit 0 de `dias` es el lunes; si `a` no pasa de `de`, acaba al día siguiente). */
export type Proteccion = { on: { id: string; tope?: number }[]; horas: { dias: number; de: number; a: number }[]; /** Se bloquea también mientras corre el cronómetro. */ estudio?: boolean };
const DIA = 1440, SEMANA = 7 * DIA;
const semana = (h: Proteccion["horas"]) => { const s = new Uint8Array(SEMANA); for (const f of h) for (let d = 0; d < 7; d++) if (f.dias >> d & 1) { const n = f.a > f.de ? f.a - f.de : f.a - f.de + DIA; for (let i = 0; i < n; i++) s[(d * DIA + f.de + i) % SEMANA] = 1; } return s; };
export const protege = (l: Proteccion) => l.on.length > 0 && (l.horas.length > 0 || l.estudio === true || l.on.some((a) => a.tope));
/** ¿Se afloja al pasar de `antes` a `luego`? Cuenta quitar una app, subir o quitar su tope, dejar de bloquear al estudiar, bloquear menos horas a la semana y sacar del horario el minuto en curso. Mover una franja sin acortarla no cuenta. */
export function afloja(antes: Proteccion, luego: Proteccion, ahora: number): boolean {
  if (!protege(antes)) return false;
  if (antes.estudio && !luego.estudio) return true;
  for (const a of antes.on) { const b = luego.on.find((x) => x.id === a.id); if (b ? a.tope && (!b.tope || b.tope > a.tope) : antes.horas.length || antes.estudio || a.tope) return true; }
  const x = semana(antes.horas), y = semana(luego.horas), n = (s: Uint8Array) => s.reduce((t, v) => t + v, 0);
  return n(y) < n(x) || (!!x[ahora] && !y[ahora]);
}
