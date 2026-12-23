"use client";
import { useEffect, useRef, useState } from "react";
import { C, isoDate } from "@midia/core";
import { useDays } from "../lib/useDays";
import { patchDay } from "../lib/store";
import Link from "next/link";
import Objeto3D from "../components/Objeto3D";
// Temporizador de foco (pomodoro). Al terminar un bloque suma sus minutos a hoy en `foco.min`; el contador no depende de la red.
const OPTS = [15, 25, 50];
export default function Foco() {
  const { days, ready, setDays } = useDays(), today = isoDate(new Date()), [mins, setMins] = useState(25), [left, setLeft] = useState(25 * 60), [on, setOn] = useState(false), [err, setErr] = useState(""), [topic, setTopic] = useState(C.habits[0]?.[1] ?? "");
  const end = useRef(0), total: number = (days[today] as any)?.foco?.min ?? 0;
  useEffect(() => { if (!on) return; const t = setInterval(() => { const r = Math.max(0, Math.round((end.current - Date.now()) / 1000)); setLeft(r); if (r === 0) done(); }, 250); return () => clearInterval(t); });
  useEffect(() => { document.title = on ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} · Foco` : "Foco"; }, [on, left]);
  function done() {
    setOn(false); setLeft(mins * 60); navigator.vibrate?.([200, 100, 200]);
    const next = total + mins, n = ((days[today] as any)?.foco?.n ?? 0) + 1; setDays((d) => ({ ...d, [today]: { ...d[today], foco: { min: next, n } } as any }));
    patchDay(today, days[today] ?? {}, ["foco"], { min: next, n }).catch(() => setErr("No se pudo guardar el bloque."));
  }
  const start = () => { end.current = Date.now() + left * 1000; setOn(true); }, pick = (m: number) => { setMins(m); setLeft(m * 60); setOn(false); };
  if (!ready) return <main aria-busy="true"><p>Cargando…</p></main>;
  const p = 1 - left / (mins * 60), fm = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`), ses: number = (days[today] as any)?.foco?.n ?? 0;
  return <main className="foco">
    <header className="dh"><Link className="ib" href="/mas" aria-label="Cerrar"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></Link><h1 className="ti" style={{ flex: 1, textAlign: "center" }}>Foco</h1><span style={{ width: 48 }} /></header>
    <div className="fo-t"><label className="chip fo-sel">Estudiar · <select value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Qué vas a hacer en este bloque">{C.habits.map(([k, l]) => <option key={k} value={l}>{l}</option>)}</select></label></div>
    <div className="fobj"><Objeto3D kind="reloj" level={p} size={230} /></div>
    <div role="timer" aria-live="off" className="num3d fotime">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</div>
    <p style={{ textAlign: "center", margin: "6px 0 0" }}><span className="lb">{on ? "En marcha" : left < mins * 60 ? "En pausa" : ""}</span></p>
    <div className="seg" role="group" aria-label="Duración del bloque">{OPTS.map((m) => <button key={m} disabled={on} aria-pressed={m === mins} onClick={() => pick(m)}>{m} min</button>)}</div>
    <p className="lb" style={{ textAlign: "center" }}>{ses ? <>Hoy llevas <b>{fm(total)}</b> en {ses} {ses === 1 ? "bloque" : "bloques"}</> : "Hoy todavía no has hecho ningún bloque"}</p>{err && <p className="msg" role="alert">{err}</p>}
    <div className="fo-b"><button className="ib b-tonal" style={{ width: 56, height: 56 }} onClick={() => pick(mins)} aria-label="Reiniciar"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 4v5h5M5.5 9A8 8 0 1 1 4 13" /></svg></button>
      {on ? <button className="b b-fill" style={{ flex: 1, minHeight: 56 }} onClick={() => setOn(false)}>Pausar</button> : <button className="b b-fill" style={{ flex: 1, minHeight: 56 }} onClick={start}>{left < mins * 60 ? "Seguir" : "Empezar"}</button>}</div>
  </main>;
}
