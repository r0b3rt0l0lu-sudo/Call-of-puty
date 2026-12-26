// Pantallas «Bloqueo» (sin conexión) y «app en pausa» de la app de Android. La primera es la misma que la sección de Ritmia; hablan con Pantalla.java, que guarda y decide.
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import Bloqueo, { gastado, Icono, YT, mayus, quedan, type Android as Pide, type App, type Cual, type Estado as Base } from "@midia/ui/components/Bloqueo";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { refracta } from "@midia/ui/lib/refraccion";

type Estado = Base & { oscuro: boolean; app?: App & { lista: Cual; nav: boolean } };
declare const Android: { estado(): string; elige(l: Cual, app: string, on: boolean): string; horario(l: Cual, viejo: string, nuevo: string): string; tope(l: Cual, app: string, min: number): string; estudio(l: Cual, on: boolean): string; suena(): void; pideApps(): void; permiso(): void; ficha(): void; sal(): void; sigue(): void; ritmia(): void };
declare global { interface Window { refresca(): void; apps(l: App[]): void; atras(): boolean; barras(a: number, b: number): void } }

/** Lo que se ve al abrir una app en pausa. El candado se llena con el tiempo que lleva la pausa. */
function Parada({ e }: { e: Estado }) {
  const barra = useRef<HTMLDivElement>(null), a = e.app!, x = e[a.lista].on.find((o) => o.id === a.id), l = x?.fin ? e[a.lista].tras! : e[a.lista], n = a.lista === "reels" ? (a.id === YT ? "Los Shorts están" : "Los Reels están") : `${a.nav ? a.web : a.n} está`; useEffect(() => refracta(barra.current!), []);
  return <main className="pa"><div className="pa-c"><Objeto3D kind={x?.fin ? "reloj" : "candado"} level={l.hasta ? Math.max(0.12, l.parte) : 1} size={a.i ? 188 : 216} />{a.i && <Icono a={a} />}
    <h1 className="hl">{n} en pausa</h1>{x?.fin && <p className="bd">{gastado(x)}</p>}<p className="bd">{l.hasta ? mayus(l.hasta) : "La pausa ha terminado"}</p>{l.falta > 0 && <p className="ti">{quedan(l.falta)}</p>}{!!e.voz && <button type="button" className="b b-tonal pa-v" onClick={() => Android.suena()}>Oír su mensaje</button>}</div>
    <div ref={barra} className="pa-b cristal"><button type="button" className="b" onClick={() => Android.sal()}>Volver al inicio</button><button type="button" className="b b-text" onClick={() => (a.nav ? Android.sigue() : Android.ritmia())}>{a.nav ? "Abrir otra página" : "Abrir Ritmia"}</button></div></main>;
}

function Raiz() {
  const [e, setE] = useState<Estado>(() => JSON.parse(Android.estado())), pon = (j: string) => setE(JSON.parse(j));
  document.documentElement.dataset.theme = e.oscuro ? "dark" : "light";
  useEffect(() => { window.refresca = () => pon(Android.estado()); const t = setInterval(() => !document.hidden && window.refresca(), 20_000); return () => clearInterval(t); }, []);
  const [android] = useState<Pide>(() => ({ elige: (...x) => pon(Android.elige(...x)), horario: (...x) => pon(Android.horario(...x)), tope: (...x) => pon(Android.tope(...x)), estudio: (...x) => pon(Android.estudio(...x)), suena: () => Android.suena(), pideApps: (f) => { window.apps = f; Android.pideApps(); }, permiso: () => Android.permiso(), ficha: () => Android.ficha(), sal: () => Android.sal(), ritmia: () => Android.ritmia() }));
  return e.app ? <Parada e={e} /> : <Bloqueo e={e} android={android} />;
}
window.barras = (a, b) => { document.documentElement.style.setProperty("--st", a + "px"); document.documentElement.style.setProperty("--sb", b + "px"); };
/** «Atrás» de Android: cierra la hoja abierta. Devuelve si había una. */
window.atras = () => { const d = document.querySelector<HTMLDialogElement>("dialog[open]"); d?.close(); return !!d; };
createRoot(document.getElementById("raiz")!).render(<Raiz />);
