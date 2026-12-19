"use client";
import { useEffect, useRef, useState } from "react";
import { isoDate } from "@midia/core";
import { useDays } from "../lib/useDays";
import { patchDay } from "../lib/store";
import Objeto3D from "../components/Objeto3D";
// Temporizador de foco (pomodoro). Al terminar un bloque suma sus minutos a hoy en `foco.min`; el contador no depende de la red.
const OPTS = [15, 25, 50];
export default function Foco() {
  const { days, ready, setDays } = useDays(), today = isoDate(new Date()), [mins, setMins] = useState(25), [left, setLeft] = useState(25 * 60), [on, setOn] = useState(false), [err, setErr] = useState("");
  const end = useRef(0), total: number = (days[today] as any)?.foco?.min ?? 0;
  useEffect(() => { if (!on) return; const t = setInterval(() => { const r = Math.max(0, Math.round((end.current - Date.now()) / 1000)); setLeft(r); if (r === 0) done(); }, 250); return () => clearInterval(t); });
  useEffect(() => { document.title = on ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} · Foco` : "Foco"; }, [on, left]);
  function done() {
    setOn(false); setLeft(mins * 60); navigator.vibrate?.([200, 100, 200]);
    const next = total + mins, n = ((days[today] as any)?.foco?.n ?? 0) + 1; setDays((d) => ({ ...d, [today]: { ...d[today], foco: { min: next, n } } as any }));
    patchDay(today, days[today] ?? {}, ["foco"], { min: next, n }).catch(() => setErr("No se pudo guardar el bloque."));
  }
  const start = () => { end.current = Date.now() + left * 1000; setOn(true); }, pick = (m: number) => { setMins(m); setLeft(m * 60); setOn(false); };
  if (!ready) return <main><p>Cargando…</p></main>;
  const p = 1 - left / (mins * 60), fm = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`), ses: number = (days[today] as any)?.foco?.n ?? 0;
  return <main className="foco"><h1>Foco</h1>
    <section className="card focard">
      <p className="chip">{on ? "En marcha" : left < mins * 60 ? "En pausa" : "Lista para empezar"}</p>
      <div className="fobj"><Objeto3D kind="reloj" level={p} size={170} /></div>
      <div role="timer" aria-live="off" className="fotime">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</div>
      <div className="seg" role="group" aria-label="Duración del bloque">{OPTS.map((m) => <button key={m} disabled={on} aria-pressed={m === mins} onClick={() => pick(m)}>{m === mins ? "✓ " : ""}{m} min</button>)}</div>
      <div style={{ display: "flex", justifyContent: "center", gap: 10 }}>
        <button className="btn" onClick={() => pick(mins)} aria-label="Reiniciar">↺</button>
        {on ? <button className="btn" onClick={() => setOn(false)}>Pausar</button> : <button className="btn fogo" onClick={start}>▶ {left < mins * 60 ? "Seguir" : "Empezar"}</button>}</div>
    </section>
    <p className="sub" style={{ textAlign: "center" }}>Hoy: <b>{ses} {ses === 1 ? "sesión" : "sesiones"} · {fm(total)}</b></p>{err && <p className="msg" role="alert">{err}</p>}
    <style>{`.focard{text-align:center}.fobj{display:flex;justify-content:center}.fotime{font-size:64px;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-2px;text-shadow:0 1px 0 #fff,0 3px 0 color-mix(in srgb,var(--accent) 35%,transparent),0 8px 14px rgba(0,60,100,.25)}.chip{display:inline-block;padding:4px 12px;border-radius:99px;background:color-mix(in srgb,var(--accent) 14%,transparent);font-weight:600;margin:0 0 12px}.seg{display:inline-flex;gap:4px;padding:4px;border-radius:99px;background:color-mix(in srgb,var(--accent) 10%,transparent);margin:10px 0}.seg button{min-height:44px;padding:0 16px;border-radius:99px;border:0;background:transparent;font:inherit;font-weight:600;color:inherit;cursor:pointer}.seg button[aria-pressed=true]{background:var(--accent);color:#fff}.fogo{min-width:150px}`}</style></main>;
}
