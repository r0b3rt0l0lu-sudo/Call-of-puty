import { addDays, isoDate, type Days } from "@midia/core";
import { loadDays, setIn } from "@midia/ui/lib/store";
import { pinta } from "./pintaWidget";
import { dice, estado, nombres, WIDGETS, type IdWidget } from "./widgets";

// Habla con la app de Android (apps/android) por el puerto que Chrome entrega a la página. Fuera de esa app no hay puerto y nada de esto se ejecuta.
const puerto = () => (window as unknown as { __puente?: MessagePort }).__puente;
export const enApp = () => !!puerto();
/** Enlace a la pantalla de Bloqueo, que es de Android. Solo la tiene la app desde la 1.3, que lo dice al saludar. */
export const BLOQUEO = "intent://bloqueo#Intent;scheme=ritmia;package=app.ritmia.movil;end";
let bloqueo = false;
export const hayBloqueo = () => bloqueo;
export const oyeBloqueo = (f: () => void) => { addEventListener("bloqueo", f); return () => removeEventListener("bloqueo", f); };
let days: Days = {}, puestos = new Set<string>(), t: ReturnType<typeof setTimeout>, cola = Promise.resolve();

const manda = (o: object) => puerto()?.postMessage(JSON.stringify(o));
async function envia(id: IdWidget) {
  const hoy = isoDate(new Date());
  for (const [cual, dia] of [["hoy", hoy], ["luego", addDays(hoy, 1)]] as const) { // «luego»: el día siguiente en blanco, para que el widget cambie a medianoche sin abrir Ritmia
    const e = estado(days, dia, nombres()), cv = await pinta(id, e);
    manda({ t: "img", id, cual, hoy, dice: dice(id, e), hecho: id === "siguiente" ? e.sig?.k ?? "" : "", img: cv.toDataURL("image/webp", 0.92).split(",")[1] });
  }
}
/** En fila: dos dibujos a la vez se pisarían el lienzo 3D compartido. */
const enFila = (f: () => Promise<void>) => (cola = cola.then(f).catch(() => {}));
const todos = () => { clearTimeout(t); t = setTimeout(() => WIDGETS.forEach(({ id }) => puestos.has(id) && enFila(() => envia(id))), 700); };
/** Manda la imagen y pide a Android que ofrezca ponerlo en la pantalla de inicio. Va por enlace y no por el puerto: Android solo deja abrir el aviso a la aplicación que está delante, que es Chrome. */
export const anade = (id: IdWidget) => enFila(async () => { await envia(id); puestos.add(id); location.href = `intent://poner/${id}#Intent;scheme=ritmia;package=app.ritmia.movil;end`; });

/** Con la sesión abierta y la configuración cargada: mantiene los widgets al día. Devuelve cómo pararlo. */
export function enciende() {
  const abre = () => { const p = puerto(); if (!p) return; p.onmessage = (e) => { const m = JSON.parse(e.data); if (m.bloqueo) { bloqueo = true; dispatchEvent(new Event("bloqueo")); } if (Array.isArray(m.puestos)) { puestos = new Set([...puestos, ...m.puestos]); todos(); } }; manda({ t: "hola" }); loadDays().then((x) => { days = x; todos(); }, () => {}); };
  const dia = (e: Event) => { if (!puerto()) return; const { date, path, value } = (e as CustomEvent).detail; days = structuredClone(days); setIn((days[date] ??= {}), path, value); todos(); };
  const oye: [string, (e: Event) => void][] = [["puente", abre], ["dia", dia], ["cfg", todos], ["widgets", todos]];
  oye.forEach(([k, f]) => addEventListener(k, f)); abre(); return () => oye.forEach(([k, f]) => removeEventListener(k, f));
}
/** Al cerrar la sesión no queda nada de la persona en la pantalla de inicio. */
export const borra = () => { days = {}; manda({ t: "borra" }); };
