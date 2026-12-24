"use client";
import { useState } from "react";
import Link from "next/link";
import { conCrono, C, addDays, duracion, isoDate, langName, cap, mondayOf, metaDia, rangeHours, sumaHoras, weekLog, type Days } from "@midia/core";
import { cambiaHoras } from "../lib/tiempo";

const f1 = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 1 }), n2 = (n?: number) => (n == null ? "" : Math.round(n * 100) / 100);
/** El registro de horas: aquí se apunta o corrige cualquier día. Las sesiones y el cronómetro, si está activado, suman en el mismo sitio. */
export default function HorasCal({ days, setDays, month }: { days: Days; setDays: (u: (d: Days) => Days) => void; month: string }) {
  const today = isoDate(new Date()), [date, setDate] = useState(today), [err, setErr] = useState("");
  const h = days[date]?.hours ?? {}, idi = C.features?.tutor !== false;
  const set = (k: "et" | "ep" | "at", texto: string) => { const v = Math.max(0, +texto.replace(",", ".") || 0);
    cambiaHoras(date, (x) => (k === "at" ? { ...x, at: Math.min(600, v) / 60 } : k === "et" ? sumaHoras({ ...x, et: 0 }, v, 0) : { ...x, ep: Math.min(24, v), et: Math.max(x.et ?? 0, Math.min(24, v)) }))
      .then((n) => { setErr(""); setDays((p) => ({ ...p, [date]: { ...p[date], hours: n } })); }, () => setErr("No se ha podido guardar.")); };
  const campo = (k: "et" | "ep" | "at", l: string, v: string | number) => <label key={date + k + v}>{l}<input type="number" min={0} max={k === "at" ? 600 : 24} step={k === "at" ? 5 : "any"} inputMode="decimal" defaultValue={v} onBlur={(e) => e.target.value !== String(v) && set(k, e.target.value)} /></label>;
  const tot = rangeHours(days, month + "-01", new Date(+month.slice(0, 4), +month.slice(5), 0).getDate()), log = weekLog(days, today), max = Math.max(...log.map((w) => w.et), 1);
  const lunes = mondayOf(today), meta = Array.from({ length: 7 }, (_, i) => metaDia(C.tiempo, addDays(lunes, i), days[addDays(lunes, i)]?.hours)).reduce((a, x) => a + x, 0), llevo = log[log.length - 1].ep * 60;
  return <section className="card" aria-labelledby="hc-t"><h2 id="hc-t">Registro de horas</h2>
    {tot.et + (idi ? tot.at : 0) > 0 && <p className="sub">Este mes: {f1(tot.et)} h en total, {f1(tot.ep)} efectivas{idi && `, y ${Math.round(tot.at * 60)} min de ${langName()}`}.</p>}
    {meta > 0 && <p className="sub">{llevo >= meta ? "El objetivo de esta semana está cumplido." : `Esta semana: ${duracion(llevo)} efectivos de ${duracion(meta)}.`}</p>}
    {conCrono(C.features) && <p><Link className="b b-tonal" href="/foco">Abrir el cronómetro</Link></p>}
    <div className="hrs"><label>Día<input type="date" max={today} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} /></label>
      {campo("ep", "Horas efectivas, sin pausas", n2(h.ep))}{campo("et", "Horas totales, con pausas", n2(h.et))}
      {idi && campo("at", `${cap(langName())} (min)`, h.at != null ? Math.round(h.at * 60) : "")}</div>
    {log.some((w) => w.et > 0) && <><h3>Total por semana</h3>
    <ul className="wlog">{log.map((w) => <li key={w.mon}><span>{new Date(w.mon + "T12:00").toLocaleDateString("es-ES", { day: "numeric", month: "short" })}</span>
      <span className="bar" role="img" aria-label={`${f1(w.et)} horas`}><i style={{ width: `${(w.et / max) * 100}%` }} /></span><b>{f1(w.et)} h</b></li>)}</ul></>}
    {err && <p className="msg" role="alert">{err}</p>}</section>;
}
