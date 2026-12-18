"use client";
import { useEffect, useRef, useState } from "react";
import { isoDate } from "@midia/core";
import { useDays } from "../lib/useDays";
import { patchDay } from "../lib/store";
// Temporizador de foco (pomodoro). Al terminar un bloque suma sus minutos a hoy en `foco.min`; el contador no depende de la red.
const OPTS = [15, 25, 50];
export default function Foco() {
  const { days, ready, setDays } = useDays(), today = isoDate(new Date()), [mins, setMins] = useState(25), [left, setLeft] = useState(25 * 60), [on, setOn] = useState(false), [err, setErr] = useState("");
  const end = useRef(0), total: number = (days[today] as any)?.foco?.min ?? 0;
  useEffect(() => { if (!on) return; const t = setInterval(() => { const r = Math.max(0, Math.round((end.current - Date.now()) / 1000)); setLeft(r); if (r === 0) done(); }, 250); return () => clearInterval(t); });
  useEffect(() => { document.title = on ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} · Foco` : "Foco"; }, [on, left]);
  function done() {
    setOn(false); setLeft(mins * 60); navigator.vibrate?.([200, 100, 200]);
    const next = total + mins; setDays((d) => ({ ...d, [today]: { ...d[today], foco: { min: next } } as any }));
    patchDay(today, days[today] ?? {}, ["foco", "min"], next).catch(() => setErr("No se pudo guardar el bloque."));
  }
  const start = () => { end.current = Date.now() + left * 1000; setOn(true); }, pick = (m: number) => { setMins(m); setLeft(m * 60); setOn(false); };
  if (!ready) return <main><p>Cargando…</p></main>;
  const p = 1 - left / (mins * 60);
  return <main><h1>Foco</h1>
    <section className="card" style={{ textAlign: "center" }}>
      <div role="timer" aria-live="off" style={{ fontSize: 64, fontWeight: 800, fontVariantNumeric: "tabular-nums", letterSpacing: -2 }}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</div>
      <progress value={p} max={1} aria-label="Progreso del bloque" style={{ width: "100%" }} />
      <p className="row" style={{ justifyContent: "center", gap: 8 }}>{OPTS.map((m) => <button key={m} className="btn" disabled={on} aria-pressed={m === mins} onClick={() => pick(m)} style={{ opacity: m === mins ? 1 : .6 }}>{m} min</button>)}</p>
      <p className="row" style={{ justifyContent: "center", gap: 8 }}>
        {on ? <button className="btn" onClick={() => setOn(false)}>Pausar</button> : <button className="btn" onClick={start}>{left < mins * 60 ? "Seguir" : "Empezar"}</button>}
        <button className="btn" onClick={() => pick(mins)}>Reiniciar</button></p>
    </section>
    <p className="sub">Hoy llevas <b>{total} min</b> de foco.</p>{err && <p className="msg" role="alert">{err}</p>}</main>;
}
