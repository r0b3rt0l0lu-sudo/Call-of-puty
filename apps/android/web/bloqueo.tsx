// Pantallas «Bloqueo» y «app en pausa» de la app de Android. Usan las piezas de Ritmia (packages/ui) y hablan con Pantalla.java, que guarda y decide; aquí solo se enseña y se elige.
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import Cristal from "@midia/ui/components/Cristal";
import Interruptor from "@midia/ui/components/Interruptor";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { refracta } from "@midia/ui/lib/refraccion";

type Franja = { id: string; dias: number; de: number; a: number; tDias: string; tHoras: string; activa: boolean };
type App = { id: string; n: string; i?: string; web?: string };
type Lista = { on: App[]; horas: Franja[]; hasta: string | null; parte: number; falta: number };
type Estado = { permiso: boolean; oscuro: boolean; dia: number; minuto: number; reels: Lista; apps: Lista; app?: App & { lista: Cual; nav: boolean } };
type Cual = "reels" | "apps";
declare const Android: { estado(): string; elige(l: Cual, app: string, on: boolean): string; horario(l: Cual, viejo: string, nuevo: string): string; dice(f: string): string; pideApps(): void; permiso(): void; ficha(): void; sal(): void; sigue(): void; ritmia(): void };
declare global { interface Window { refresca(): void; apps(l: App[]): void; atras(): boolean; barras(a: number, b: number): void } }

const IG = "com.instagram.android", YT = "com.google.android.youtube", DIAS = [["L", "Lunes"], ["M", "Martes"], ["X", "Miércoles"], ["J", "Jueves"], ["V", "Viernes"], ["S", "Sábado"], ["D", "Domingo"]];
const hm = (m: number) => `${String((m / 60) | 0).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`, min = (s: string) => +s.slice(0, 2) * 60 + +s.slice(3);
const mayus = (s: string) => s[0].toUpperCase() + s.slice(1);
const quedan = (m: number) => { const d = (m / 1440) | 0, h = ((m % 1440) / 60) | 0, n = m % 60; return (d + h + n === 1 ? "Queda " : "Quedan ") + (d ? `${d} d${h ? ` y ${h} h` : ""}` : h ? `${h} h${n ? ` y ${n} min` : ""}` : `${n} min`); };
const Linea = ({ d }: { d: string }) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
const DER = "m9 5 7 7-7 7", IZQ = "M19 12H5M11 6l-6 6 6 6";
const Icono = ({ a }: { a: App }) => (a.i ? <img className="bq-i" src={a.i} alt="" /> : <span className="bq-i" />);

/** Las horas de hoy en que esta lista bloquea, con la hora actual en oro. */
function Riel({ l, e }: { l: Lista; e: Estado }) {
  const t = l.horas.flatMap((f) => { const hoy = f.dias >> e.dia & 1, ayer = f.dias >> (e.dia + 6) % 7 & 1, pasa = f.a <= f.de; return [...(hoy ? [[f.de, pasa ? 1440 : f.a]] : []), ...(ayer && pasa && f.a ? [[0, f.a]] : [])]; });
  return <><div className="riel" role="img" aria-label={t.length ? "Hoy: " + t.map(([a, b]) => `de ${hm(a)} a ${hm(b % 1440)}`).join(", ") : "Hoy no hay pausas"}>{t.map(([a, b], i) => <i key={i} style={{ left: `${a / 14.4}%`, width: `${(b - a) / 14.4}%` }} />)}<b style={{ left: `${e.minuto / 14.4}%` }} /></div>
    <div className="riel-h" aria-hidden>{["0", "6", "12", "18", "24"].map((h) => <span key={h}>{h}</span>)}</div></>;
}

function Horas({ l, e, abre }: { l: Lista; e: Estado; abre: (f: Franja | null) => void }) {
  return <section className="panel"><h2>Horario</h2><p className="lb">Las pausas de hoy. La marca dorada es la hora actual.</p><Riel l={l} e={e} />
    <div className="franjas">{l.horas.map((f) => <button key={f.id} type="button" className="ar fila" onClick={() => abre(f)}><Objeto3D kind={f.a <= f.de && f.de !== f.a ? "luna" : "sol"} level={f.activa ? 1 : 0} size={56} /><span className="ar-t"><b>{f.tDias}</b><span className="lb">{f.tHoras}{f.activa ? ". Ahora" : ""}</span></span><Linea d={DER} /></button>)}
      {!l.horas.length && <p className="lb" style={{ padding: "16px 20px 0" }}>Sin horario no se bloquea nada.</p>}</div>
    <button type="button" className="b b-tonal" onClick={() => abre(null)}>Añadir horario</button></section>;
}

function HojaHoras({ f, guarda, cierra }: { f: Franja | null; guarda: (nuevo: string) => void; cierra: () => void }) {
  const [dias, setDias] = useState(f?.dias ?? 127), [de, setDe] = useState(f?.de ?? 960), [a, setA] = useState(f?.a ?? 1200), id = `${dias},${de},${a}`;
  const hora = (t: string, v: number, pon: (n: number) => void) => <label>{t}<b aria-hidden>{hm(v)}</b><input type="time" required value={hm(v)} onChange={(e) => e.target.value && pon(min(e.target.value))} /></label>;
  return <Cristal label={f ? "Cambiar horario" : "Añadir horario"} cierra="Cancelar" onClose={cierra}><h2>{f ? "Cambiar horario" : "Añadir horario"}</h2>
    <div className="bq-d" role="group" aria-label="Días">{DIAS.map(([c, n], i) => <button key={n} type="button" aria-label={n} aria-pressed={!!(dias >> i & 1)} onClick={() => setDias(dias ^ (1 << i))}>{c}</button>)}</div>
    <div className="bq-t">{hora("Empieza", de, setDe)}{hora("Termina", a, setA)}</div>
    <p className="bd" role="status">{dias ? Android.dice(id) : "Elija al menos un día."}</p>
    <div className="bq-f">{f && <button type="button" className="b bq-q" onClick={() => guarda("")}>Quitar</button>}<button type="button" className="b" disabled={!dias} onClick={() => guarda(id)}>Guardar</button></div></Cristal>;
}

function HojaApps({ on, elige, cierra }: { on: App[]; elige: (id: string, on: boolean) => void; cierra: () => void }) {
  const [l, setL] = useState<App[] | null>(null), [q, setQ] = useState(""), llano = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const antes = useRef(new Set(on.map((a) => a.id))).current; // las ya elegidas, arriba; sin moverse mientras se marca
  const tit = useRef<HTMLHeadingElement>(null); // el foco va al título: en el buscador abriría el teclado y taparía la lista
  useEffect(() => { tit.current!.focus(); window.apps = (x) => setL([...x].sort((a, b) => +antes.has(b.id) - +antes.has(a.id))); Android.pideApps(); }, []);
  const v = l?.filter((a) => llano(a.n).includes(llano(q.trim())));
  return <Cristal label="Elegir apps" cierra="Listo" onClose={cierra}><h2 ref={tit} tabIndex={-1}>Elegir apps</h2><input type="search" placeholder="Buscar" aria-label="Buscar una app" value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="bq-l" aria-busy={!v}>{v ? v.map((a) => { const s = on.some((x) => x.id === a.id); return <div key={a.id} className="ar" onClick={() => elige(a.id, !s)}><Icono a={a} /><span className="ar-t"><b>{a.n}</b></span><Interruptor on={s} label={a.n} onChange={() => elige(a.id, !s)} /></div>; }) : <p className="status">Cargando sus apps…</p>}
      {v && !v.length && <p className="status">Ninguna app se llama así.</p>}</div></Cristal>;
}

const HojaPermiso = ({ cierra }: { cierra: () => void }) => <Cristal label="Permiso de accesibilidad" cierra="Ahora no" onClose={cierra}><h2>Permiso de accesibilidad</h2>
  <p className="bd">Ritmia lo necesita para saber qué pantalla está abierta y cerrarla. Recibe avisos de las apps que usted elija aquí y, si tienen web, también del navegador, donde lee la dirección de la página abierta. No lee mensajes ni contraseñas, no guarda lo que ve y no lo envía a nadie.</p>
  <p className="bd">En Ajustes, busque «Bloqueo de Ritmia» y actívelo. A veces está en «Aplicaciones instaladas».</p>
  <details className="mas"><summary>Android dice que está restringido</summary><p>Abra la ficha de la app, toque los tres puntos de arriba y elija «Permitir ajustes restringidos». Después vuelva a intentarlo.</p><button type="button" className="b b-out" onClick={() => Android.ficha()}>Abrir la ficha de la app</button></details>
  <button type="button" className="b" onClick={() => { cierra(); Android.permiso(); }}>Aceptar y abrir Ajustes</button></Cristal>;

function Bloqueo({ e, pon }: { e: Estado; pon: (json: string) => void }) {
  const [p, setP] = useState(0), [hoja, setHoja] = useState<"permiso" | "apps" | { f: Franja | null } | null>(null), barra = useRef<HTMLDivElement>(null);
  useEffect(() => refracta(barra.current!), []);
  const cual: Cual = p ? "apps" : "reels", l = e[cual], hay = l.on.length > 0, enPausa = e.permiso && hay && !!l.hasta, que = p ? "Apps en pausa" : e.reels.on.length > 1 ? "Reels y Shorts en pausa" : e.reels.on[0]?.id === YT ? "Shorts en pausa" : "Reels en pausa";
  const elige = (id: string, on: boolean) => { pon(Android.elige(cual, id, on)); if (on && !e.permiso && !p) setHoja("permiso"); }, cierra = () => setHoja(null);
  const corto = (id: string, n: string, donde: string, o: string) => { const on = e.reels.on.some((a) => a.id === id); return <div className={"hcell" + (on ? " on" : "")}><button type="button" role="switch" aria-checked={on} className="hobj" onClick={() => elige(id, !on)}><Objeto3D kind={o} level={on ? 1 : 0} size={104} inv={on} /><b>{n}</b><small>{donde}</small></button><span className={"sw" + (on ? " on" : "")} style={{ ["--p" as string]: on ? 1 : 0 }} aria-hidden><i /></span></div>; };
  return <main className="bq"><header className="dh"><button type="button" className="ib" aria-label="Cerrar Bloqueo" onClick={() => Android.sal()}><Linea d={IZQ} /></button><span className="ti">Bloqueo</span></header>
    <div className="bq-h"><div aria-live="polite"><h1 className="hl">{!e.permiso ? "Falta un permiso" : enPausa ? que : hay ? "Nada en pausa ahora" : p ? "Elija qué apps pausar" : "Elija qué vídeos pausar"}</h1>
      <p className="bd">{!e.permiso ? "Sin él, Android no deja cerrar otras apps." : enPausa ? <>{mayus(l.hasta!)}{l.falta > 0 && <><br />{quedan(l.falta)}</>}</> : hay ? "Se activará solo a su hora." : "Solo se cierran en el horario que usted ponga."}</p>
      {!e.permiso && <button type="button" className="b" onClick={() => setHoja("permiso")}>Dar permiso</button>}</div>
      <Objeto3D kind="candado" level={enPausa ? Math.max(0.12, l.parte) : 0} size={148} /></div>
    <div ref={barra} className="partes cristal" role="group" aria-label="Qué se bloquea" style={{ ["--i" as string]: p }}><span className="bub" aria-hidden />
      {([["claqueta", "Reels y Shorts", "reels"], ["movil", "Apps enteras", "apps"]] as const).map(([o, t, k], i) => <button key={k} type="button" aria-pressed={p === i} onClick={() => { setP(i); scrollTo({ top: 0, behavior: "smooth" }); }}><Objeto3D kind={o} level={e[k].on.length ? 1 : 0} size={46} inv={p === i} />{t}</button>)}</div>
    <div className="parte"><div key={p} style={{ ["--ir" as string]: p ? 1 : -1 }}>
      {p ? <section className="panel"><h2>Apps enteras</h2>
        {hay ? <><p className="lb">No se podrán abrir en su horario, tampoco su web en el navegador.</p><div className="bq-a">{l.on.map((a) => <div key={a.id} className="ar"><Icono a={a} /><span className="ar-t"><b>{a.n}</b>{a.web && <span className="lb">También {a.web}</span>}</span><Interruptor on label={a.n} onChange={() => elige(a.id, false)} /></div>)}</div></>
          : <div className="bq-v"><Objeto3D kind="movil" level={0} size={92} /><p className="bd">Todavía no hay ninguna. Las que elija no se podrán abrir en su horario.</p></div>}
        <button type="button" className="b b-tonal" style={{ width: "100%", marginTop: 16 }} onClick={() => setHoja("apps")}>{hay ? "Cambiar apps" : "Elegir apps"}</button></section>
        : <><div className="hgrid">{corto(IG, "Reels", "Instagram", "carrete")}{corto(YT, "Shorts", "YouTube", "corto")}</div><section className="panel"><p className="lb">Se cierra solo el vídeo corto, también el que le manden por mensaje o abra en el navegador. El resto sigue funcionando.</p></section></>}
      <Horas l={l} e={e} abre={(f) => setHoja({ f })} /></div></div>
    {hoja === "permiso" ? <HojaPermiso cierra={cierra} /> : hoja === "apps" ? <HojaApps on={e.apps.on} elige={elige} cierra={() => { cierra(); if (e.apps.on.length && !e.permiso) setTimeout(() => setHoja("permiso")); }} /> : hoja && <HojaHoras f={hoja.f} cierra={cierra} guarda={(n) => { pon(Android.horario(cual, hoja.f?.id ?? "", n)); cierra(); }} />}
  </main>;
}

/** Lo que se ve al abrir una app en pausa. El candado se llena con el tiempo que lleva la pausa. */
function Parada({ e }: { e: Estado }) {
  const barra = useRef<HTMLDivElement>(null), a = e.app!, l = e[a.lista], n = a.lista === "reels" ? (a.id === YT ? "Los Shorts están" : "Los Reels están") : `${a.nav ? a.web : a.n} está`; useEffect(() => refracta(barra.current!), []);
  return <main className="pa"><div className="pa-c"><Objeto3D kind="candado" level={l.hasta ? Math.max(0.12, l.parte) : 1} size={216} />
    <h1 className="hl">{n} en pausa</h1><p className="bd">{l.hasta ? mayus(l.hasta) : "La pausa ha terminado"}</p>{l.falta > 0 && <p className="ti">{quedan(l.falta)}</p>}</div>
    <div ref={barra} className="pa-b cristal"><button type="button" className="b" onClick={() => Android.sal()}>Volver al inicio</button><button type="button" className="b b-text" onClick={() => (a.nav ? Android.sigue() : Android.ritmia())}>{a.nav ? "Abrir otra página" : "Abrir Ritmia"}</button></div></main>;
}

function Raiz() {
  const [e, setE] = useState<Estado>(() => JSON.parse(Android.estado())), pon = (j: string) => setE(JSON.parse(j));
  document.documentElement.dataset.theme = e.oscuro ? "dark" : "light";
  useEffect(() => { window.refresca = () => pon(Android.estado()); const t = setInterval(() => !document.hidden && window.refresca(), 20_000); return () => clearInterval(t); }, []);
  return e.app ? <Parada e={e} /> : <Bloqueo e={e} pon={pon} />;
}
window.barras = (a, b) => { document.documentElement.style.setProperty("--st", a + "px"); document.documentElement.style.setProperty("--sb", b + "px"); };
/** «Atrás» de Android: cierra la hoja abierta. Devuelve si había una. */
window.atras = () => { const d = document.querySelector<HTMLDialogElement>("dialog[open]"); d?.close(); return !!d; };
createRoot(document.getElementById("raiz")!).render(<Raiz />);
