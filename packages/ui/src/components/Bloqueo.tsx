"use client";
// Bloqueo: qué se pausa, a qué horas y tras cuánto uso. Es la misma pantalla dentro de Ritmia (apps/saas/app/bloqueo) y en la app de Android sin conexión (apps/android/web); quien guarda y decide es siempre Android.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { afloja, duracion, type Historia, protege, RESTA, RESTA_PASE, ud, type Proteccion } from "@midia/core";
import Cabecera from "./Cabecera";
import Cristal from "./Cristal";
import Interruptor from "./Interruptor";
import Objeto3D from "./Objeto3D";
import { refracta } from "../lib/refraccion";

export type Franja = { id: string; dias: number; de: number; a: number; activa: boolean };
export type App = { id: string; n: string; i?: string; web?: string; /** Minutos al día (0, sin tope), segundos usados hoy y si se han agotado. */ tope?: number; uso?: number; fin?: boolean };
type Pausa = { hasta: string | null; parte: number; falta: number };
export type Lista = Pausa & { on: App[]; horas: Franja[]; /** La pausa de las apps que han agotado su tiempo. No está en la app 1.5, que no lo cuenta. */ tras?: Pausa; /** Se cierran también mientras corre el cronómetro. No está hasta la app 1.8. */ estudio?: boolean };
export type Cual = "reels" | "apps";
export type Estado = { permiso: boolean; dia: number; minuto: number; reels: Lista; apps: Lista; /** Instagram y YouTube, si están instaladas, estén elegidas o no. */ cortos: App[]; /** Segundos que dura su mensaje grabado; 0, si no hay. */ voz?: number; /** Hay un cronómetro en marcha. */ sesion?: boolean; historia?: Historia };
/** Lo que se le pide a Android. Los cambios no devuelven nada: el estado nuevo llega por `e`. */
export type Android = { elige(l: Cual, app: string, on: boolean): void; horario(l: Cual, viejo: string, nuevo: string): void; /** 0 lo quita. */ tope(l: Cual, app: string, min: number): void; estudio(l: Cual, on: boolean): void; /** Guarda el mensaje (webm en base64); vacío lo borra. Solo en Ritmia, que es donde se graba. */ voz?(audio: string, seg: number): void; suena(): void; /** Llama a `f` con las apps instaladas; puede hacerlo varias veces, cada una con más. */ pideApps(f: (l: App[]) => void): void; permiso(): void; ficha(): void; /** Solo donde no hay barra de secciones. */ sal?(): void; /** Abre Ritmia. Solo sin conexión: allí no se puede aflojar, porque el precio se paga en la cuenta. */ ritmia?(): void };
/** Lo que cuesta aflojar, que está en la cuenta y no en Android. `firma`: la del compromiso, o null si no la hay. `pases`: veces que aún puede conservarla con la opción dura. */
export type Precio = { duro: boolean; pases: number; objetivo: string; firma: ReactNode; cobra(como: "puntos" | "firma" | "pase"): Promise<void>; pon(duro: boolean): Promise<void> };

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
      {!l.horas.length && <p className="lb" style={{ padding: "16px 20px 0" }}>No hay pausas por horario.</p>}</div>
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
  <p className="bd">Ritmia lo necesita para saber qué pantalla está abierta y cerrarla. Recibe avisos de las apps que {ud("usted elija", "tú elijas")} aquí y, si tienen web, también del navegador, donde lee la dirección de la página abierta. No lee mensajes ni contraseñas. Solo guarda, en este móvil, los minutos de uso de cada día, hasta diez semanas, y no envía nada a nadie.</p>
  <p className="bd">{ud("En Ajustes, busque «Bloqueo de Ritmia» y actívelo.", "En Ajustes, busca «Bloqueo de Ritmia» y actívalo.")} A veces está en «Aplicaciones instaladas».</p>
  <details className="mas"><summary>Android dice que está restringido</summary><p>{ud("Abra la ficha de la app, toque los tres puntos de arriba y elija «Permitir ajustes restringidos». Después vuelva a intentarlo.", "Abre la ficha de la app, toca los tres puntos de arriba y elige «Permitir ajustes restringidos». Después vuelve a intentarlo.")}</p><button type="button" className="b b-out" onClick={() => android.ficha()}>Abrir la ficha de la app</button></details>
  <button type="button" className="b" onClick={() => { cierra(); android.permiso(); }}>Aceptar y abrir Ajustes</button></Cristal>;

/** Para la pantalla de pausa de Android. */
export const gastado = (a: App) => `${ud("Ha usado", "Has usado")} ${duracion(a.tope!)} hoy.`;
/** El tiempo de hoy de cada app elegida. */
function Topes({ l, cual, abre }: { l: Lista; cual: Cual; abre: (a: App) => void }) {
  return <section className="panel"><h2>Tiempo al día</h2><p className="lb">Al agotarlo, se bloquea hasta medianoche.</p>
    <div className="franjas">{l.on.map((a) => { const t = a.tope ?? 0, u = Math.min(t, ((a.uso ?? 0) / 60) | 0); return <button key={a.id} type="button" className="ar fila" onClick={() => abre(a)}><Icono a={a} /><span className="ar-t"><b>{nombre(cual, a)}</b><span className="lb">{!t ? "Sin límite" : a.fin ? `${mayus(duracion(t))}. Agotado` : `${u ? duracion(u) : "0 min"} de ${duracion(t)}`}</span>{t > 0 && <span className={"tope" + (a.fin ? " fin" : "")} aria-hidden><i style={{ width: `${Math.min(100, (a.uso ?? 0) / t / 0.6)}%` }} /></span>}</span><Linea d={DER} /></button>; })}</div></section>;
}

const RATOS = [15, 30, 60, 120], salto = (m: number, s: 1 | -1) => Math.max(5, Math.min(720, m + s * (m + (s < 0 ? -1 : 0) < 60 ? 5 : 15)));
function HojaTope({ a, n, guarda, cierra }: { a: App; n: string; guarda: (min: number) => void; cierra: () => void }) {
  const [m, setM] = useState(a.tope || 30), usado = ((a.uso ?? 0) / 60) | 0;
  const mas = (s: 1 | -1) => <button type="button" className="tp-b" aria-label={s > 0 ? "Más tiempo" : "Menos tiempo"} disabled={salto(m, s) === m} onClick={() => setM(salto(m, s))}><Linea d={s > 0 ? "M5 12h14M12 5v14" : "M5 12h14"} /></button>;
  return <Cristal label={`Tiempo al día de ${n}`} cierra="Cancelar" onClose={cierra}><h2>{n} al día</h2>
    <div className="tp"><Objeto3D kind="reloj" level={Math.max(0.06, 1 - usado / m)} size={132} />{mas(-1)}<output aria-live="polite">{duracion(m)}</output>{mas(1)}</div>
    <div className="tp-r" role="group" aria-label="Tiempos habituales">{RATOS.map((r) => <button key={r} type="button" aria-pressed={r === m} onClick={() => setM(r)}>{duracion(r)}</button>)}</div>
    <p className="bd">Solo cuenta mientras está en pantalla{a.web || a.id === IG || a.id === YT ? ", también en el navegador" : ""}.{usado >= m ? ` Hoy ya lleva ${duracion(usado)}: se bloqueará al guardar.` : usado ? ` Hoy lleva ${duracion(usado)}.` : ""}</p>
    <div className="bq-f">{!!a.tope && <button type="button" className="b bq-q" onClick={() => guarda(0)}>Quitar</button>}<button type="button" className="b" onClick={() => guarda(m)}>Guardar</button></div></Cristal>;
}

const FALLO = () => <p className="msg" role="alert">No se ha podido guardar. {ud("Compruebe la conexión e inténtelo de nuevo.", "Comprueba la conexión e inténtalo de nuevo.")}</p>;
/** Antes de aflojar: qué cuesta. Con la opción dura, tocar la firma descubre cómo conservarla, mientras queden pases. */
function HojaAflojar({ q, precio: ya, ritmia, hace, cierra }: { q: string; precio?: Precio; ritmia?: () => void; hace: () => void; cierra: () => void }) {
  const [p] = useState(ya), [pase, setPase] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState(false); // `p` no cambia mientras se cobra
  const paga = async (como: "puntos" | "firma" | "pase") => { setBusy(true); setErr(false); try { await p!.cobra(como); hace(); cierra(); } catch { setErr(true); setBusy(false); } };
  const quita = (como: "puntos" | "firma" | "pase", t: string) => <button type="button" className="b bq-q" style={{ width: "100%", marginTop: 6 }} disabled={busy} aria-busy={busy} onClick={() => paga(como)}>{t}</button>;
  const t = !p ? "Esto se cambia en Ritmia" : p.duro ? ud("Perderá su firma", "Perderás tu firma") : `Cuesta ${RESTA} puntos`;
  return <Cristal label={t} cierra="Dejarlo como está" onClose={cierra}><h2>{t}</h2><p className="ti">{q}</p>
    {!p ? <><p className="bd">Aflojar el bloqueo tiene un precio, y se paga en {ud("su", "tu")} cuenta. {ud("Abra Ritmia para hacerlo.", "Abre Ritmia para hacerlo.")}</p><button type="button" className="b" style={{ width: "100%", marginTop: 6 }} onClick={ritmia}>Abrir Ritmia</button></>
      : p.duro ? <><p className="bd">{ud("Eligió la opción dura. Si sigue, su firma desaparecerá del compromiso y tendrá que firmarlo de nuevo.", "Elegiste la opción dura. Si sigues, tu firma desaparecerá del compromiso y tendrás que firmarlo de nuevo.")}</p>
        <div className="bq-k"><p className="lb">{p.objetivo}</p>{p.pases > 0 ? <button type="button" aria-label={ud("Su firma", "Tu firma")} aria-expanded={pase} onClick={() => setPase(true)}>{p.firma}</button> : p.firma}</div>
        {pase && <div role="status"><p className="bd">{ud("Puede conservarla", "Puedes conservarla")} a cambio de {RESTA_PASE} puntos de la nota de hoy. {p.pases > 1 ? `Solo se puede ${p.pases} veces.` : "Es la última vez."}</p></div>}
        {pase && quita("pase", `Aflojar y perder ${RESTA_PASE} puntos`)}{quita("firma", "Aflojar y perder la firma")}</>
      : <><p className="bd">Se restarán de la nota de hoy y no se recuperan.</p>{quita("puntos", `Aflojar y perder ${RESTA} puntos`)}</>}{err && <FALLO />}</Cristal>;
}
/** Elegir la opción dura: se explica antes, porque dejarla también cuesta. */
function HojaDura({ precio: p, cierra }: { precio: Precio; cierra: () => void }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState(false), pon = async () => { setBusy(true); setErr(false); try { await p.pon(true); cierra(); } catch { setErr(true); setBusy(false); } };
  return <Cristal label="Opción dura" cierra="Ahora no" onClose={cierra}><h2>Opción dura</h2>
    {p.firma ? <><p className="bd">{ud("Se juega la firma de su compromiso. Si afloja el bloqueo, desaparecerá y tendrá que firmar de nuevo.", "Te juegas la firma de tu compromiso. Si aflojas el bloqueo, desaparecerá y tendrás que firmar de nuevo.")}</p><div className="bq-k"><p className="lb">{p.objetivo}</p>{p.firma}</div><p className="bd">Volver a la opción normal cuenta como aflojar.</p><button type="button" className="b" style={{ width: "100%", marginTop: 6 }} disabled={busy} aria-busy={busy} onClick={pon}>Elegir la opción dura</button></>
      : <><p className="bd">{ud("Lo que se juega es la firma de su compromiso, y ahora no hay ninguna. Fírmelo y vuelva aquí.", "Lo que te juegas es la firma de tu compromiso, y ahora no hay ninguna. Fírmalo y vuelve aquí.")}</p><a className="b" style={{ width: "100%", marginTop: 6 }} href="/compromiso">Firmar mi compromiso</a></>}{err && <FALLO />}</Cristal>;
}
const MAX_VOZ = 20;
/** Grabar el mensaje. El megáfono se llena con lo que lleva. */
function HojaVoz({ hay, guarda, cierra }: { hay: boolean; guarda: (audio: string, seg: number) => void; cierra: () => void }) {
  const [seg, setSeg] = useState(0), [url, setUrl] = useState(""), [err, setErr] = useState(""), [graba, setGraba] = useState(false), rec = useRef<MediaRecorder | null>(null), oye = useRef<HTMLAudioElement>(null), vivo = useRef(true);
  const para = () => { if (rec.current?.state === "recording") rec.current.stop(); };
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; para(); }; }, []);
  useEffect(() => { if (!graba) return; const ini = Date.now(), t = setInterval(() => { const s = (Date.now() - ini) / 1000; setSeg(Math.min(MAX_VOZ, s)); if (s >= MAX_VOZ) para(); }, 100); return () => clearInterval(t); }, [graba]);
  const empieza = async () => {
    setErr(""); setUrl(""); setSeg(0);
    try {
      const mic = await navigator.mediaDevices.getUserMedia({ audio: true }); if (!vivo.current) return mic.getTracks().forEach((t) => t.stop());
      const r = new MediaRecorder(mic, { mimeType: "audio/webm;codecs=opus", audioBitsPerSecond: 24000 }), l: Blob[] = []; rec.current = r;
      r.ondataavailable = (x) => l.push(x.data); r.onstop = () => { mic.getTracks().forEach((t) => t.stop()); if (!vivo.current) return; setGraba(false); const f = new FileReader(); f.onload = () => vivo.current && setUrl(String(f.result)); f.readAsDataURL(new Blob(l, { type: "audio/webm" })); };
      r.start(); setGraba(true);
    } catch (x) { setErr((x as Error).name === "NotAllowedError" ? ud("No hay permiso para usar el micrófono. Actívelo en los ajustes de Chrome.", "No hay permiso para usar el micrófono. Actívalo en los ajustes de Chrome.") : "No se ha podido abrir el micrófono."); }
  };
  const corto = !!url && seg < 1;
  return <Cristal label="Grabar mi mensaje" cierra="Cancelar" onClose={cierra}><h2>Mi mensaje</h2><p className="bd">{ud("Dígase por qué quiere dejar esa app y qué prefiere hacer.", "Dite por qué quieres dejar esa app y qué prefieres hacer.")} Hasta {MAX_VOZ} segundos. Se queda en este móvil.</p>
    <div className="tp"><Objeto3D kind="megafono" level={Math.max(0.06, seg / MAX_VOZ)} size={132} /><output className="tp-s" role="timer" aria-live="off">{Math.floor(seg)} s</output></div>
    {url && <audio ref={oye} src={url} />}{(err || corto) && <p className="msg" role="alert">{err || "Es demasiado corto."}</p>}
    {graba ? <button type="button" className="b" style={{ width: "100%", marginTop: 6 }} onClick={para}>Terminar</button> : url && !corto ? <><div className="bq-f"><button type="button" className="b b-out" onClick={() => { oye.current!.currentTime = 0; void oye.current!.play(); }}>Escuchar</button><button type="button" className="b b-out" onClick={empieza}>Repetir</button></div><button type="button" className="b" style={{ width: "100%", marginTop: 8 }} onClick={() => { guarda(url.split(",")[1], Math.max(1, Math.round(seg))); cierra(); }}>Guardar</button></>
      : <button type="button" className="b" style={{ width: "100%", marginTop: 6 }} onClick={empieza}>Empezar a grabar</button>}
    {hay && !graba && !url && <button type="button" className="b bq-q" style={{ width: "100%", marginTop: 6 }} onClick={() => { guarda("", 0); cierra(); }}>Borrar mi mensaje</button>}</Cristal>;
}
function SiAfloja({ precio: p, elige }: { precio: Precio; elige: (duro: boolean) => void }) {
  const op = (duro: boolean, o: string, t: string, d: string) => <button type="button" role="radio" aria-checked={p.duro === duro} className="ar fila bq-o" onClick={() => p.duro !== duro && elige(duro)}><Objeto3D kind={o} level={p.duro === duro ? 1 : 0} size={56} /><span className="ar-t"><b>{t}</b><span className="lb">{d}</span></span></button>;
  return <section className="panel"><h2 id="bq-af">{ud("Si lo afloja", "Si lo aflojas")}</h2><p className="lb">Quitar una app, alargar su tiempo, acortar el horario o abrirlas al estudiar.</p>
    <div className="franjas" role="radiogroup" aria-labelledby="bq-af">{op(false, "escudo", "Normal", `Un aviso y ${RESTA} puntos menos en la nota de hoy.`)}{op(true, "yunque", "Dura", ud("Pierde la firma de su compromiso.", "Pierdes la firma de tu compromiso."))}</div></section>;
}

/** Lo que está en pausa de una lista: todo durante su horario; fuera de él, lo que ha agotado su tiempo. */
const pausa = (l: Lista): (Pausa & { apps: App[] }) | null => { if (l.hasta && l.on.length) return { ...l, apps: l.on }; const fin = l.on.filter((a) => a.fin); return fin.length ? { ...l.tras!, apps: fin } : null; };
/** Qué está en pausa o qué falta, en una frase para Hoy. */
export function resumen(e: Estado): { t: string; d: string; lv: number; /** Lo que está en pausa. */ apps: App[] } {
  const en = (["reels", "apps"] as const).filter((k) => e[k].on.length), ya = e.permiso ? en.flatMap((k) => { const x = pausa(e[k]); return x ? [{ k, x }] : []; }) : [];
  if (!en.length) return { t: "Bloqueo", d: ud("Elija qué apps y vídeos cortos pausar", "Elige qué apps y vídeos cortos pausar"), lv: 0.12, apps: [] };
  if (!e.permiso) return { t: "Bloqueo", d: "Falta un permiso para que funcione", lv: 0.12, apps: [] };
  if (!ya.length) {
    const [q] = en.flatMap((k) => e[k].on.filter((a) => a.tope && a.uso).map((a) => ({ n: nombre(k, a), m: Math.ceil(a.tope! - a.uso! / 60) }))).sort((a, b) => a.m - b.m); // a la que menos le queda, de las usadas hoy
    return { t: "Bloqueo", d: q ? `${q.m === 1 ? "Queda" : "Quedan"} ${duracion(q.m)} de ${q.n} por hoy` : "Nada en pausa ahora", lv: 0.12, apps: [] };
  }
  const { x } = ya[0], igual = ya.every((y) => y.x.hasta === x.hasta), nom = (y: (typeof ya)[number]) => (y.k === "reels" ? nombreCortos(y.x.apps) : nombreApps(y.x.apps));
  return { t: (ya.length > 1 ? `${nom(ya[0]).replace(" y ", ", ")} y ${nom(ya[1])}` : nom(ya[0])) + " en pausa", d: igual ? mayus(x.hasta!) : ya.map((y) => `${nom(y)}, ${y.x.hasta}`).join(". "), lv: Math.max(0.12, x.parte), apps: [...new Map(ya.flatMap((y) => y.x.apps).map((a) => [a.id, a])).values()] };
}
const unir = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} o ${l.at(-1)}` : l[0]);
const nombre = (k: Cual, a: App) => (k === "apps" ? a.n : a.id === YT ? "Shorts" : "Reels");
const nombreCortos = (l: App[]) => (l.length > 1 ? "Reels y Shorts" : l[0]?.id === YT ? "Shorts" : "Reels"), nombreApps = (l: App[]) => (l.length === 1 ? l[0].n : `${l.length} apps`);

/** `precio` falta en la pantalla sin conexión. */
export default function Bloqueo({ e, android, precio, pie }: { e: Estado; android: Android; precio?: Precio; /** Lo que sale de la cuenta y no de Android. */ pie?: ReactNode }) {
  const [p, setP] = useState(0), [hoja, setHoja] = useState<"permiso" | "apps" | { f: Franja | null } | { a: App } | "dura" | "voz" | null>(null), barra = useRef<HTMLDivElement>(null);
  useEffect(() => refracta(barra.current!), []);
  const cual: Cual = p ? "apps" : "reels", l = e[cual], hay = l.on.length > 0, x = e.permiso ? pausa(l) : null, topes = l.on.some((a) => a.tope), causas = [l.horas.length > 0 && "a su hora", topes && "al agotar el tiempo", l.estudio && "al estudiar"].filter((x) => x) as string[];
  // Se compara con lo que había al abrir la pantalla: corregir lo que se acaba de poner no cuesta.
  const [suelta, setSuelta] = useState<{ q: string; hace: () => void } | null>(null), ult = useRef({ e, duro: !!precio?.duro }), base = useRef<{ reels: Proteccion; apps: Proteccion; duro: boolean }>(null!);
  ult.current = { e, duro: !!precio?.duro }; const fija = () => { const { e, duro } = ult.current; base.current = { reels: e.reels, apps: e.apps, duro }; }; if (!base.current) fija();
  useEffect(() => { const f = () => { if (document.hidden) fija(); }; document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f); }, []);
  const cambia = (luego: Proteccion, q: string, hace: () => void) => (afloja(base.current[cual], luego, e.dia * 1440 + e.minuto) ? setSuelta({ q, hace: () => { base.current = { ...base.current, [cual]: luego }; hace(); } }) : hace());
  const elige = (id: string, on: boolean) => { const a = l.on.find((x) => x.id === id); cambia({ ...l, on: on ? [...l.on, { id }] : l.on.filter((x) => x.id !== id) }, a ? `Quitar ${nombre(cual, a)} del bloqueo` : "", () => { android.elige(cual, id, on); if (on && !e.permiso && !p) setHoja("permiso"); }); }, cierra = () => setHoja(null);
  const tope = (a: App, m: number) => { cierra(); cambia({ ...l, on: l.on.map((x) => (x.id === a.id ? { ...x, tope: m } : x)) }, m ? `${nombre(cual, a)}: de ${a.tope ? duracion(a.tope) : "sin límite"} a ${duracion(m)} al día` : `${nombre(cual, a)}, sin límite de tiempo`, () => android.tope(cual, a.id, m)); };
  const horario = (f: Franja | null, n: string) => { cierra(); const [dias, de, a] = n.split(",").map(Number), resto = l.horas.filter((x) => x.id !== f?.id); cambia({ ...l, horas: n ? [...resto, { dias, de, a }] : resto }, n ? `${diceDias(dias)}. ${diceHoras(de, a)}` : `Quitar el horario: ${diceHoras(f!.de, f!.a).toLowerCase()}`, () => android.horario(cual, f?.id ?? "", n)); };
  const estudia = (on: boolean) => cambia({ ...l, estudio: on }, "No cerrar al estudiar", () => android.estudio(cual, on));
  const dureza = (duro: boolean) => { if (duro) return setHoja("dura"); const pon = () => precio!.pon(false).catch(() => {}); if (base.current.duro && (protege(e.reels) || protege(e.apps))) setSuelta({ q: "Volver a la opción normal", hace: () => { base.current.duro = false; pon(); } }); else pon(); };
  const corto = (id: string, n: string, donde: string, o: string) => { const on = e.reels.on.some((a) => a.id === id); return <div className={"hcell" + (on ? " on" : "")}><button type="button" role="switch" aria-checked={on} className="hobj" onClick={() => elige(id, !on)}><Objeto3D kind={o} level={on ? 1 : 0} size={104} inv={on} /><b>{n}</b><small>{donde}</small></button><span className={"sw" + (on ? " on" : "")} style={{ ["--p" as string]: on ? 1 : 0 }} aria-hidden><i /></span>{e.cortos.filter((a) => a.id === id).map((a) => <Icono key={id} a={a} />)}</div>; };
  return <main className="bq"><Cabecera>{android.sal && <button type="button" className="ib" aria-label="Cerrar Bloqueo" onClick={() => android.sal!()}><Linea d={IZQ} /></button>}<span className="hl">Bloqueo</span></Cabecera>
    <div className="bq-h"><div aria-live="polite"><h1 className="hl">{!e.permiso ? "Falta un permiso" : x ? (p ? nombreApps : nombreCortos)(x.apps) + " en pausa" : hay ? "Nada en pausa ahora" : p ? ud("Elija qué apps pausar", "Elige qué apps pausar") : ud("Elija qué vídeos pausar", "Elige qué vídeos pausar")}</h1>
      <p className="bd">{!e.permiso ? "Sin él, Android no deja cerrar otras apps." : x ? <>{mayus(x.hasta!)}{x.falta > 0 && <><br />{quedan(x.falta)}</>}</> : hay ? (causas.length ? `Se activará ${unir(causas)}.` : l.tras ? ud("Ponga un horario o un tiempo al día.", "Pon un horario o un tiempo al día.") : ud("Ponga un horario.", "Pon un horario.")) : l.tras ? "Por horario, por tiempo de uso o por ambos." : ud("Solo se cierran en el horario que usted ponga.", "Solo se cierran en el horario que tú pongas.")}</p>
      {!e.permiso && <button type="button" className="b" onClick={() => setHoja("permiso")}>Dar permiso</button>}</div>
      <Objeto3D kind="candado" level={x ? Math.max(0.12, x.parte) : 0} size={148} /></div>
    <div ref={barra} className="partes cristal" role="group" aria-label="Qué se bloquea" style={{ ["--i" as string]: p }}><span className="bub" aria-hidden />
      {([["claqueta", "Reels y Shorts", "reels"], ["movil", "Apps enteras", "apps"]] as const).map(([o, t, k], i) => <button key={k} type="button" aria-pressed={p === i} onClick={() => { setP(i); scrollTo({ top: 0, behavior: "smooth" }); }}><Objeto3D kind={o} level={e[k].on.length ? 1 : 0} size={46} inv={p === i} />{t}</button>)}</div>
    <div className="parte"><div key={p} style={{ ["--ir" as string]: p ? 1 : -1 }}>
      {p ? <section className="panel"><h2>Apps enteras</h2>
        {hay ? <><p className="lb">Durante la pausa no se podrán abrir, tampoco su web en el navegador.</p><div className="bq-a">{l.on.map((a) => <div key={a.id} className="ar"><Icono a={a} /><span className="ar-t"><b>{a.n}</b>{a.web && <span className="lb">También {a.web}</span>}</span><Interruptor on label={a.n} onChange={() => elige(a.id, false)} /></div>)}</div></>
          : <div className="bq-v"><Objeto3D kind="movil" level={0} size={92} /><p className="bd">{ud("Todavía no hay ninguna. Las que elija no se podrán abrir durante la pausa.", "Todavía no hay ninguna. Las que elijas no se podrán abrir durante la pausa.")}</p></div>}
        <button type="button" className="b b-tonal" style={{ width: "100%", marginTop: 16 }} onClick={() => setHoja("apps")}>{hay ? "Cambiar apps" : "Elegir apps"}</button></section>
        : <><div className="hgrid">{corto(IG, "Reels", "Instagram", "carrete")}{corto(YT, "Shorts", "YouTube", "corto")}</div><section className="panel"><p className="lb">Se cierra solo el vídeo corto, {ud("también el que le manden por mensaje o abra en el navegador.", "también el que te manden por mensaje o abras en el navegador.")} El resto sigue funcionando.</p></section></>}
      {hay && l.tras && <Topes l={l} cual={cual} abre={(a) => setHoja({ a })} />}
      <Horas l={l} e={e} abre={(f) => setHoja({ f })} />
      {hay && l.estudio !== undefined && <section className="panel"><h2>{ud("Mientras estudia", "Mientras estudias")}</h2><p className="lb">Se cierran desde que {ud("pone", "pones")} en marcha el cronómetro hasta que lo {ud("termina", "terminas")}. Las pausas no las abren.</p>
        <div className="franjas"><div className="ar fila"><Objeto3D kind="libro" level={l.estudio ? 1 : 0} size={56} /><span className="ar-t"><b>Cerrar al estudiar</b><span className="lb">{l.estudio ? l.hasta && e.sesion ? "Sesión en marcha" : "También con el cronómetro de trabajo" : "Desactivado"}</span></span><Interruptor on={l.estudio} label="Cerrar al estudiar" onChange={estudia} /></div></div>
        {l.estudio && precio && <a className="b b-tonal" href="/foco">{e.sesion ? "Ver la sesión" : "Empezar a estudiar"}</a>}</section>}
      {android.voz && e.voz !== undefined && <section className="panel"><h2>{ud("Su propia voz", "Tu propia voz")}</h2><div className="bq-v"><Objeto3D kind="megafono" level={e.voz ? 1 : 0} size={92} /><p className="bd">{e.voz ? `${ud("Oirá su mensaje", "Oirás tu mensaje")} de ${e.voz} s al abrir algo en pausa, salvo con el móvil en silencio.` : ud("Grábese un mensaje y lo oirá al abrir algo en pausa.", "Grábate un mensaje y lo oirás al abrir algo en pausa.")}</p></div>
        <div className="bq-f">{!!e.voz && <button type="button" className="b b-out" onClick={() => android.suena()}>Escuchar</button>}<button type="button" className="b b-tonal" onClick={() => setHoja("voz")}>{e.voz ? "Cambiar" : "Grabar mi mensaje"}</button></div></section>}
      {pie}
      {precio && <SiAfloja precio={precio} elige={dureza} />}</div></div>
    {hoja === "voz" ? <HojaVoz hay={!!e.voz} guarda={android.voz!} cierra={cierra} /> : hoja === "dura" ? <HojaDura precio={precio!} cierra={cierra} /> : hoja === "permiso" ? <HojaPermiso android={android} cierra={cierra} /> : hoja === "apps" ? <HojaApps on={e.apps.on} pide={android.pideApps} elige={elige} cierra={() => { cierra(); if (e.apps.on.length && !e.permiso) setTimeout(() => setHoja("permiso")); }} /> : hoja && "a" in hoja ? <HojaTope a={hoja.a} n={nombre(cual, hoja.a)} cierra={cierra} guarda={(m) => tope(hoja.a, m)} /> : hoja && <HojaHoras f={hoja.f} cierra={cierra} guarda={(n) => horario(hoja.f, n)} />}
    {suelta && <HojaAflojar {...suelta} precio={precio} ritmia={android.ritmia} cierra={() => setSuelta(null)} />}
  </main>;
}
