"use client";
import { useEffect, useRef, useState } from "react";
import { C, cleanConfig, isoDate, MAX_FIRMA, ud, type Days } from "@midia/core";
import { Volver } from "@midia/ui/components/Camino";
import Interruptor from "@midia/ui/components/Interruptor";
import { loadDays } from "@midia/ui/lib/store";
import { Firmar } from "../../components/Firma";
import { saveConfig, session } from "../../lib/account";
import { pinta } from "../../lib/pintaWidget";
import { anade, enApp } from "../../lib/puente";
import { dice, estado, nombres, ponNombres, WIDGETS, type Estado } from "../../lib/widgets";

type W = (typeof WIDGETS)[number];
/** El widget tal como quedará, con los datos de hoy. */
function Muestra({ w, e }: { w: W; e: Estado }) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => { let off = false; pinta(w.id, e).then((cv) => { if (!off) caja.current?.replaceChildren(cv); }).catch(() => {}); return () => { off = true; }; }, [w, e]);
  return <div ref={caja} className={"wi" + (w.w === w.h ? " wi-c" : "")} role="img" aria-label={dice(w.id, e)} style={{ aspectRatio: `${w.w}/${w.h}` }} />;
}
/** Quien entró antes de que existiera el compromiso no tiene firma: la hace aquí. */
function Firma({ alFirmar }: { alFirmar: () => void }) {
  const [v, setV] = useState(""), [texto, setTexto] = useState(""), [escribe, setEscribe] = useState(false), [err, setErr] = useState(false), vale = !!texto.trim() && (escribe ? v.trim().length > 3 : v.length > 40 && v.length <= MAX_FIRMA);
  const guarda = async () => { setErr(false); try { const s = await session(); if (!s) throw 0; await saveConfig(s.id, cleanConfig({ ...C, compromiso: { texto: texto.trim(), firma: v, fecha: isoDate(new Date()) } })); alFirmar(); } catch { setErr(true); } };
  return <div className="wi-f"><label>Mi objetivo principal<textarea rows={2} maxLength={160} value={texto} onChange={(e) => setTexto(e.target.value)} /></label>
    {escribe ? <label>Su nombre, como firma<input value={v.slice(2)} maxLength={40} autoComplete="name" onChange={(e) => setV("t:" + e.target.value)} /></label> : <Firmar v={v} onChange={setV} />}
    <div className="gu-b">{!escribe && v && <button type="button" className="b b-text" onClick={() => setV("")}>Borrar</button>}<button type="button" className="b b-text" onClick={() => { setEscribe(!escribe); setV(escribe ? "" : "t:"); }}>{escribe ? "Prefiero dibujarla" : "Prefiero escribir mi nombre"}</button></div>
    <button type="button" className="b" disabled={!vale} onClick={guarda}>Firmar</button><p className="lb">Es una firma simbólica, sin valor legal.</p>{err && <p className="msg" role="alert">No se ha podido guardar la firma. Inténtelo de nuevo.</p>}</div>;
}
export default function Widgets() {
  const [days, setDays] = useState<Days | null>(null), [app, setApp] = useState(false), [puesto, setPuesto] = useState(""), [, pintaDeNuevo] = useState(0), [e, setE] = useState<Estado>(), [con, setCon] = useState(true);
  useEffect(() => { setCon(nombres()); loadDays().then(setDays, () => setDays({})); const f = () => setApp(enApp()); f(); addEventListener("puente", f); return () => removeEventListener("puente", f); }, []);
  useEffect(() => { if (days) setE(estado(days, isoDate(new Date()), con)); }, [days, con]);
  return <main><header className="dh"><Volver href="/mas" a="Más" /><h1 className="hl" style={{ flex: 1 }}>Widgets</h1></header>
    <p className="bd">{app ? ud("Elija uno y Android le preguntará dónde ponerlo.", "Elige uno y Android te preguntará dónde ponerlo.") : "Se ponen en la pantalla de inicio del móvil. Hace falta la aplicación de Ritmia para Android."}</p>
    <section className="panel sec"><div className="ar"><span className="ar-t"><b>Mostrar nombres y objetivo</b><span className="lb">{ud("Sin ellos se ven las cifras y los dibujos, y nadie que mire su móvil lee sus hábitos.", "Sin ellos se ven las cifras y los dibujos, y nadie que mire tu móvil lee tus hábitos.")}</span></span><Interruptor on={con} label="Mostrar nombres y objetivo" onChange={(v) => { ponNombres(v); setCon(v); }} /></div></section>
    {!e ? <p aria-busy="true">Cargando…</p> : WIDGETS.map((w) => { const falta = w.id === "firma" && !C.compromiso; return <section key={w.id} className="panel sec"><h2>{ud(w.t, w.tu ?? w.t)}</h2><p className="bd">{ud(w.d, w.dTu ?? w.d)}</p>
      {falta ? <Firma alFirmar={() => { pintaDeNuevo((n) => n + 1); if (days) setE(estado(days, isoDate(new Date()), con)); }} /> : <Muestra w={w} e={e} />}
      {app && !falta && <button type="button" className="b" onClick={() => { setPuesto(w.id); anade(w.id); }}>Añadir a la pantalla de inicio</button>}
      {puesto === w.id && <p className="lb" role="status">{ud("Confírmelo en el aviso de Android. Si no aparece, mantenga pulsada la pantalla de inicio y busque Ritmia en los widgets.", "Confírmalo en el aviso de Android. Si no aparece, mantén pulsada la pantalla de inicio y busca Ritmia en los widgets.")}</p>}</section>; })}
    <p className="lb">{ud("Se actualizan cuando usa Ritmia en este móvil.", "Se actualizan cuando usas Ritmia en este móvil.")}</p></main>;
}
