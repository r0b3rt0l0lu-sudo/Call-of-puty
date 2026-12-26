import { addDays, isoDate, type Days } from "@midia/core";
import { useSyncExternalStore } from "react";
import type { Android, App, Estado } from "@midia/ui/components/Bloqueo";
import { loadDays, setIn } from "@midia/ui/lib/store";
import { leeCrono } from "@midia/ui/lib/tiempo";
import { pinta } from "./pintaWidget";
import { dice, estado, nombres, WIDGETS, type IdWidget } from "./widgets";

// Habla con la app de Android (apps/android) por el puerto que Chrome entrega a la página. Fuera de esa app no hay puerto y nada de esto se ejecuta.
const puerto = () => (window as unknown as { __puente?: MessagePort }).__puente;
export const enApp = () => !!puerto();
let days: Days = {}, puestos = new Set<string>(), t: ReturnType<typeof setTimeout>, cola = Promise.resolve();

const manda = (o: object) => puerto()?.postMessage(JSON.stringify(o));

// Bloqueo: Android guarda y decide; aquí llega su estado y salen los cambios. Las apps instaladas llegan por tandas, porque un mensaje no puede ser muy grande.
let bq: Estado | null = null, instaladas: App[] = [], alLlegar: ((l: App[]) => void) | null = null;
const abre = (que: string) => { location.href = `intent://${que}#Intent;scheme=ritmia;package=app.ritmia.movil;end`; };
export const android: Android = { elige: (lista, app, on) => manda({ t: "elige", lista, app, on }), horario: (lista, viejo, nuevo) => manda({ t: "horario", lista, viejo, nuevo }), tope: (lista, app, min) => manda({ t: "tope", lista, app, min }), estudio: (lista, on) => manda({ t: "estudio", lista, on }), voz: (audio, seg) => manda({ t: "voz", audio, seg }), suena: () => manda({ t: "suena" }), pideApps: (f) => { instaladas = []; alLlegar = f; manda({ t: "apps" }); }, permiso: () => abre("ajustes/permiso"), ficha: () => abre("ajustes/ficha") };
/** La pantalla de Bloqueo que va dentro de la app, por si la conexión falla. */
export const abreBloqueo = () => abre("bloqueo");
const oyeEstado = (f: () => void) => {
  const pide = () => { if (!document.hidden) manda({ t: "estado" }); }, t = setInterval(pide, 20_000); // también al volver de Ajustes
  pide(); addEventListener("bloqueo", f); addEventListener("puente", pide); document.addEventListener("visibilitychange", pide);
  return () => { clearInterval(t); removeEventListener("bloqueo", f); removeEventListener("puente", pide); document.removeEventListener("visibilitychange", pide); };
};
/** El estado de Bloqueo, al día mientras se mira; null fuera de la app de Android o hasta que contesta. */
export const useBloqueo = () => useSyncExternalStore(oyeEstado, () => bq, () => null);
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
  const abre = () => { const p = puerto(); if (!p) return; p.onmessage = (e) => { const m = JSON.parse(e.data); if (m.estado) { bq = m.estado; dispatchEvent(new Event("bloqueo")); } if (m.apps) { instaladas = [...instaladas, ...m.apps]; alLlegar?.(instaladas); } if (Array.isArray(m.puestos)) { puestos = new Set([...puestos, ...m.puestos]); todos(); } }; manda({ t: "hola" }); crono(); loadDays().then((x) => { days = x; todos(); }, () => {}); };
  const dia = (e: Event) => { if (!puerto()) return; const { date, path, value } = (e as CustomEvent).detail; days = structuredClone(days); setIn((days[date] ??= {}), path, value); todos(); };
  const crono = () => manda({ t: "sesion", ini: leeCrono()?.ini ?? 0 }); // Bloqueo cierra apps mientras corre
  const oye: [string, (e: Event) => void][] = [["puente", abre], ["dia", dia], ["cfg", todos], ["widgets", todos], ["crono", crono]];
  oye.forEach(([k, f]) => addEventListener(k, f)); abre(); return () => oye.forEach(([k, f]) => removeEventListener(k, f));
}
/** Al cerrar la sesión no queda nada de la persona en la pantalla de inicio. */
export const borra = () => { days = {}; manda({ t: "borra" }); };
