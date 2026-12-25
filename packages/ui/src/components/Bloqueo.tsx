"use client";
// Bloqueo: qué se pausa y a qué horas. Es la misma pantalla dentro de Ritmia (apps/saas/app/bloqueo) y en la app de Android sin conexión (apps/android/web); quien guarda y decide es siempre Android.
import { useEffect, useRef, useState } from "react";
import { ud } from "@midia/core";
import Cristal from "./Cristal";
import Interruptor from "./Interruptor";
import Objeto3D from "./Objeto3D";
import { refracta } from "../lib/refraccion";

export type Franja = { id: string; dias: number; de: number; a: number; activa: boolean };
export type App = { id: string; n: string; i?: string; web?: string };
export type Lista = { on: App[]; horas: Franja[]; hasta: string | null; parte: number; falta: number };
export type Cual = "reels" | "apps";
export type Estado = { permiso: boolean; dia: number; minuto: number; reels: Lista; apps: Lista; /** Instagram y YouTube, si están instaladas, estén elegidas o no. */ cortos: App[] };
/** Lo que se le pide a Android. Los cambios no devuelven nada: el estado nuevo llega por `e`. */
export type Android = { elige(l: Cual, app: string, on: boolean): void; horario(l: Cual, viejo: string, nuevo: string): void; /** Llama a `f` con las apps instaladas; puede hacerlo varias veces, cada una con más. */ pideApps(f: (l: App[]) => void): void; permiso(): void; ficha(): void; /** Solo donde no hay barra de secciones. */ sal?(): void };

export const YT = "com.google.android.youtube";
const IG = "com.instagram.android", DIAS = [["L", "Lunes"], ["M", "Martes"], ["X", "Miércoles"], ["J", "Jueves"], ["V", "Viernes"], ["S", "Sábado"], ["D", "Domingo"]];
const hm = (m: number) => `${String((m / 60) | 0).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`, min = (s: string) => +s.slice(0, 2) * 60 + +s.slice(3);
const hora = (m: number) => `${((m % 1440) / 60) | 0}:${String(m % 60).padStart(2, "0")}`;
const diceDias = (d: number) => (d === 127 ? "Todos los días" : d === 31 ? "De lunes a viernes" : d === 96 ? "Sábados y domingos" : mayus(DIAS.filter((_, i) => d >> i & 1).map(([, n]) => n.slice(0, 3).toLowerCase()).join(", ")));
const diceHoras = (de: number, a: number) => (de === a ? (de ? `24 horas desde las ${hora(de)}` : "Todo el día") : `De ${hora(de)} a ${hora(a)}${a < de && a > 0 ? " del día siguiente" : ""}`);
export const mayus = (s: string) => s[0].toUpperCase() + s.slice(1);
export const quedan = (m: number) => { const d = (m / 1440) | 0, h = ((m % 1440) / 60) | 0, n = m % 60; return (d + h + n === 1 ? "Queda " : "Quedan ") + (d ? `${d} d${h ? ` y ${h} h` : ""}` : h ? `${h} h${n ? ` y ${n} min` : ""}` : `${n} min`); };
const Linea = ({ d }: { d: string }) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
const DER = "m9 5 7 7-7 7", IZQ = "M19 12H5M11 6l-6 6 6 6";
export const Icono = ({ a }: { a: App }) => (a.i ? <img className="bq-i" src={a.i} alt="" /> : <span className="bq-i" />);

/** Las horas de hoy en que esta lista bloquea, con la hora actual en oro. */
function Riel({ l, e }: { l: Lista; e: Estado }) {
  const t = l.horas.flatMap((f) => { const hoy = f.dias >> e.dia & 1, ayer = f.dias >> (e.dia + 6) % 7 & 1, pasa = f.a <= f.de; return [...(hoy ? [[f.de, pasa ? 1440 : f.a]] : []), ...(ayer && pasa && f.a ? [[0, f.a]] : [])]; });
  return <><div className="riel" role="img" aria-label={t.length ? "Hoy: " + t.map(([a, b]) => `de ${hm(a)} a ${hm(b % 1440)}`).join(", ") : "Hoy no hay pausas"}>{t.map(([a, b], i) => <i key={i} style={{ left: `${a / 14.4}%`, width: `${(b - a) / 14.4}%` }} />)}<b style={{ left: `${e.minuto / 14.4}%` }} /></div>
    <div className="riel-h" aria-hidden>{["0", "6", "12", "18", "24"].map((h) => <span key={h}>{h}</span>)}</div></>;
}

function Horas({ l, e, abre }: { l: Lista; e: Estado; abre: (f: Franja | null) => void }) {
  return <section className="panel"><h2>Horario</h2><p className="lb">Las pausas de hoy. La marca dorada es la hora actual.</p><Riel l={l} e={e} />
    <div className="franjas">{l.horas.map((f) => <button key={f.id} type="button" className="ar fila" onClick={() => abre(f)}><Objeto3D kind={f.a <= f.de && f.de !== f.a ? "luna" : "sol"} level={f.activa ? 1 : 0} size={56} /><span className="ar-t"><b>{diceDias(f.dias)}</b><span className="lb">{diceHoras(f.de, f.a)}{f.activa ? ". Ahora" : ""}</span></span><Linea d={DER} /></button>)}
      {!l.horas.length && <p className="lb" style={{ padding: "16px 20px 0" }}>Sin horario no se bloquea nada.</p>}</div>
    <button type="button" className="b b-tonal" onClick={() => abre(null)}>Añadir horario</button></section>;
}

function HojaHoras({ f, guarda, cierra }: { f: Franja | null; guarda: (nuevo: string) => void; cierra: () => void }) {
  const [dias, setDias] = useState(f?.dias ?? 127), [de, setDe] = useState(f?.de ?? 960), [a, setA] = useState(f?.a ?? 1200), id = `${dias},${de},${a}`;
  const hora = (t: string, v: number, pon: (n: number) => void) => <label>{t}<b aria-hidden>{hm(v)}</b><input type="time" required value={hm(v)} onChange={(e) => e.target.value && pon(min(e.target.value))} /></label>;
  return <Cristal label={f ? "Cambiar horario" : "Añadir horario"} cierra="Cancelar" onClose={cierra}><h2>{f ? "Cambiar horario" : "Añadir horario"}</h2>
    <div className="bq-d" role="group" aria-label="Días">{DIAS.map(([c, n], i) => <button key={n} type="button" aria-label={n} aria-pressed={!!(dias >> i & 1)} onClick={() => setDias(dias ^ (1 << i))}>{c}</button>)}</div>
    <div className="bq-t">{hora("Empieza", de, setDe)}{hora("Termina", a, setA)}</div>
    <p className="bd" role="status">{dias ? `${diceDias(dias)}. ${diceHoras(de, a)}.` : ud("Elija al menos un día.", "Elige al menos un día.")}</p>
    <div className="bq-f">{f && <button type="button" className="b bq-q" onClick={() => guarda("")}>Quitar</button>}<button type="button" className="b" disabled={!dias} onClick={() => guarda(id)}>Guardar</button></div></Cristal>;
}

function HojaApps({ on, pide, elige, cierra }: { on: App[]; pide: Android["pideApps"]; elige: (id: string, on: boolean) => void; cierra: () => void }) {
  const [l, setL] = useState<App[] | null>(null), [q, setQ] = useState(""), llano = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const antes = useRef(new Set(on.map((a) => a.id))).current; // las ya elegidas, arriba; sin moverse mientras se marca
  const tit = useRef<HTMLHeadingElement>(null); // el foco va al título: en el buscador abriría el teclado y taparía la lista
  useEffect(() => { tit.current!.focus(); let vivo = true; pide((x) => vivo && setL([...x].sort((a, b) => +antes.has(b.id) - +antes.has(a.id)))); return () => { vivo = false; }; }, []);
  const v = l?.filter((a) => llano(a.n).includes(llano(q.trim())));
  return <Cristal label="Elegir apps" cierra="Listo" onClose={cierra}><h2 ref={tit} tabIndex={-1}>Elegir apps</h2><input type="search" placeholder="Buscar" aria-label="Buscar una app" value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="bq-l" aria-busy={!v}>{v ? v.map((a) => { const s = on.some((x) => x.id === a.id); return <div key={a.id} className="ar" onClick={() => elige(a.id, !s)}><Icono a={a} /><span className="ar-t"><b>{a.n}</b></span><Interruptor on={s} label={a.n} onChange={() => elige(a.id, !s)} /></div>; }) : <p className="status">Cargando las apps…</p>}
      {v && !v.length && <p className="status">Ninguna app se llama así.</p>}</div></Cristal>;
}

const HojaPermiso = ({ android, cierra }: { android: Android; cierra: () => void }) => <Cristal label="Permiso de accesibilidad" cierra="Ahora no" onClose={cierra}><h2>Permiso de accesibilidad</h2>
  <p className="bd">Ritmia lo necesita para saber qué pantalla está abierta y cerrarla. Recibe avisos de las apps que {ud("usted elija", "tú elijas")} aquí y, si tienen web, también del navegador, donde lee la dirección de la página abierta. No lee mensajes ni contraseñas, no guarda lo que ve y no lo envía a nadie.</p>
  <p className="bd">{ud("En Ajustes, busque «Bloqueo de Ritmia» y actívelo.", "En Ajustes, busca «Bloqueo de Ritmia» y actívalo.")} A veces está en «Aplicaciones instaladas».</p>
  <details className="mas"><summary>Android dice que está restringido</summary><p>{ud("Abra la ficha de la app, toque los tres puntos de arriba y elija «Permitir ajustes restringidos». Después vuelva a intentarlo.", "Abre la ficha de la app, toca los tres puntos de arriba y elige «Permitir ajustes restringidos». Después vuelve a intentarlo.")}</p><button type="button" className="b b-out" onClick={() => android.ficha()}>Abrir la ficha de la app</button></details>
  <button type="button" className="b" onClick={() => { cierra(); android.permiso(); }}>Aceptar y abrir Ajustes</button></Cristal>;

/** Qué está en pausa o qué falta, en una frase para Hoy. */
export function resumen(e: Estado): { t: string; d: string; lv: number; /** Lo que está en pausa. */ apps: App[] } {
  const en = (["reels", "apps"] as const).filter((k) => e[k].on.length), ya = e.permiso ? en.filter((k) => e[k].hasta) : [], cortos = nombreCortos(e);
  if (!en.length) return { t: "Bloqueo", d: ud("Elija qué apps y vídeos cortos pausar", "Elige qué apps y vídeos cortos pausar"), lv: 0.12, apps: [] };
  if (!e.permiso) return { t: "Bloqueo", d: "Falta un permiso para que funcione", lv: 0.12, apps: [] };
  if (!ya.length) return { t: "Bloqueo", d: "Nada en pausa ahora", lv: 0.12, apps: [] };
  const l = e[ya[0]], igual = ya.every((k) => e[k].hasta === l.hasta), nom = (k: Cual) => (k === "apps" ? (e.apps.on.length === 1 ? e.apps.on[0].n : `${e.apps.on.length} apps`) : cortos);
  return { t: (ya.length > 1 ? `${nom("reels").replace(" y ", ", ")} y ${nom("apps")}` : nom(ya[0])) + " en pausa", d: igual ? mayus(l.hasta!) : ya.map((k) => `${nom(k)}, ${e[k].hasta}`).join(". "), lv: Math.max(0.12, l.parte), apps: [...new Map(ya.flatMap((k) => e[k].on).map((a) => [a.id, a])).values()] };
}
const nombreCortos = (e: Estado) => (e.reels.on.length > 1 ? "Reels y Shorts" : e.reels.on[0]?.id === YT ? "Shorts" : "Reels");

export default function Bloqueo({ e, android }: { e: Estado; android: Android }) {
  const [p, setP] = useState(0), [hoja, setHoja] = useState<"permiso" | "apps" | { f: Franja | null } | null>(null), barra = useRef<HTMLDivElement>(null);
  useEffect(() => refracta(barra.current!), []);
  const cual: Cual = p ? "apps" : "reels", l = e[cual], hay = l.on.length > 0, enPausa = e.permiso && hay && !!l.hasta, que = p ? "Apps en pausa" : nombreCortos(e) + " en pausa";
  const elige = (id: string, on: boolean) => { android.elige(cual, id, on); if (on && !e.permiso && !p) setHoja("permiso"); }, cierra = () => setHoja(null);
  const corto = (id: string, n: string, donde: string, o: string) => { const on = e.reels.on.some((a) => a.id === id); return <div className={"hcell" + (on ? " on" : "")}><button type="button" role="switch" aria-checked={on} className="hobj" onClick={() => elige(id, !on)}><Objeto3D kind={o} level={on ? 1 : 0} size={104} inv={on} /><b>{n}</b><small>{donde}</small></button><span className={"sw" + (on ? " on" : "")} style={{ ["--p" as string]: on ? 1 : 0 }} aria-hidden><i /></span>{e.cortos.filter((a) => a.id === id).map((a) => <Icono key={id} a={a} />)}</div>; };
  return <main className="bq"><header className="dh">{android.sal && <button type="button" className="ib" aria-label="Cerrar Bloqueo" onClick={() => android.sal!()}><Linea d={IZQ} /></button>}<span className="ti">Bloqueo</span></header>
    <div className="bq-h"><div aria-live="polite"><h1 className="hl">{!e.permiso ? "Falta un permiso" : enPausa ? que : hay ? "Nada en pausa ahora" : p ? ud("Elija qué apps pausar", "Elige qué apps pausar") : ud("Elija qué vídeos pausar", "Elige qué vídeos pausar")}</h1>
      <p className="bd">{!e.permiso ? "Sin él, Android no deja cerrar otras apps." : enPausa ? <>{mayus(l.hasta!)}{l.falta > 0 && <><br />{quedan(l.falta)}</>}</> : hay ? "Se activará solo a su hora." : ud("Solo se cierran en el horario que usted ponga.", "Solo se cierran en el horario que tú pongas.")}</p>
      {!e.permiso && <button type="button" className="b" onClick={() => setHoja("permiso")}>Dar permiso</button>}</div>
      <Objeto3D kind="candado" level={enPausa ? Math.max(0.12, l.parte) : 0} size={148} /></div>
    <div ref={barra} className="partes cristal" role="group" aria-label="Qué se bloquea" style={{ ["--i" as string]: p }}><span className="bub" aria-hidden />
      {([["claqueta", "Reels y Shorts", "reels"], ["movil", "Apps enteras", "apps"]] as const).map(([o, t, k], i) => <button key={k} type="button" aria-pressed={p === i} onClick={() => { setP(i); scrollTo({ top: 0, behavior: "smooth" }); }}><Objeto3D kind={o} level={e[k].on.length ? 1 : 0} size={46} inv={p === i} />{t}</button>)}</div>
    <div className="parte"><div key={p} style={{ ["--ir" as string]: p ? 1 : -1 }}>
      {p ? <section className="panel"><h2>Apps enteras</h2>
        {hay ? <><p className="lb">No se podrán abrir en su horario, tampoco su web en el navegador.</p><div className="bq-a">{l.on.map((a) => <div key={a.id} className="ar"><Icono a={a} /><span className="ar-t"><b>{a.n}</b>{a.web && <span className="lb">También {a.web}</span>}</span><Interruptor on label={a.n} onChange={() => elige(a.id, false)} /></div>)}</div></>
          : <div className="bq-v"><Objeto3D kind="movil" level={0} size={92} /><p className="bd">{ud("Todavía no hay ninguna. Las que elija no se podrán abrir en su horario.", "Todavía no hay ninguna. Las que elijas no se podrán abrir en su horario.")}</p></div>}
        <button type="button" className="b b-tonal" style={{ width: "100%", marginTop: 16 }} onClick={() => setHoja("apps")}>{hay ? "Cambiar apps" : "Elegir apps"}</button></section>
        : <><div className="hgrid">{corto(IG, "Reels", "Instagram", "carrete")}{corto(YT, "Shorts", "YouTube", "corto")}</div><section className="panel"><p className="lb">Se cierra solo el vídeo corto, {ud("también el que le manden por mensaje o abra en el navegador.", "también el que te manden por mensaje o abras en el navegador.")} El resto sigue funcionando.</p></section></>}
      <Horas l={l} e={e} abre={(f) => setHoja({ f })} /></div></div>
    {hoja === "permiso" ? <HojaPermiso android={android} cierra={cierra} /> : hoja === "apps" ? <HojaApps on={e.apps.on} pide={android.pideApps} elige={elige} cierra={() => { cierra(); if (e.apps.on.length && !e.permiso) setTimeout(() => setHoja("permiso")); }} /> : hoja && <HojaHoras f={hoja.f} cierra={cierra} guarda={(n) => { android.horario(cual, hoja.f?.id ?? "", n); cierra(); }} />}
  </main>;
}
