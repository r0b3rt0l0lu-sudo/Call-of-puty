"use client";
import { ud, C, langName, cap } from "@midia/core";
import { useEffect, useState } from "react";
import { addDays, isoDate, mondayOf, rangeHours, weekLeft, weekLog, type Days } from "@midia/core";
import { loadCol, patchDay, putDoc, setIn } from "../lib/store";

const f1 = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 1 });
export default function HorasCal({ days, setDays, month }: { days: Days; setDays: (u: (d: Days) => Days) => void; month: string }) {
  const today = isoDate(new Date()), [date, setDate] = useState(today), [goal, setGoal] = useState(0), [err, setErr] = useState("");
  useEffect(() => { loadCol("settings").then((s) => setGoal(+s.study?.weekGoal || 0)).catch(() => {}); }, []);
  const h = days[date]?.hours ?? {}, idi = C.features?.tutor !== false;
  const set = (k: "et" | "ep" | "at", v: number) => {
    const val = k === "at" ? Math.min(600, Math.max(0, v)) / 60 : Math.min(24, Math.max(0, v));
    const cur = days[date]?.hours ?? {}; let next = val;
    if (k === "ep") next = Math.min(val, cur.et ?? 24); // productivas ≤ totales
    setDays((p) => { const d = structuredClone(p); setIn((d[date] ??= {}), ["hours", k], next); return d; });
    patchDay(date, days[date] ?? {}, ["hours", k], next).then(() => setErr(""), () => setErr("No se pudo guardar."));
  };
  const mFrom = month + "-01", mDays = new Date(+month.slice(0, 4), +month.slice(5), 0).getDate(), tot = rangeHours(days, mFrom, mDays);
  const log = weekLog(days, today), max = Math.max(goal, ...log.map((w) => w.et), 1), cur = log[log.length - 1], left = weekLeft(goal, cur.et, today);
  return <section className="card" aria-labelledby="hc-t"><h2 id="hc-t">Horas de estudio{idi && ` y ${langName()}`}</h2>
    {tot.et + (idi ? tot.at : 0) > 0 && <p className="sub">Este mes: {f1(tot.et)} h de estudio, {f1(tot.ep)} productivas{idi && `, y ${Math.round(tot.at * 60)} min de ${langName()}`}.</p>}
    <div className="hrs"><label>Día<input type="date" max={today} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} /></label>
      <label>Estudio (h)<input type="number" min={0} max={24} step={0.25} inputMode="decimal" value={h.et ?? ""} onChange={(e) => set("et", +e.target.value || 0)} /></label>
      <label>Productivas (h)<input type="number" min={0} max={24} step={0.25} inputMode="decimal" value={h.ep ?? ""} onChange={(e) => set("ep", +e.target.value || 0)} /></label>
      {idi && <label>{cap(langName())} (min)<input type="number" min={0} max={600} step={5} inputMode="numeric" value={h.at != null ? Math.round(h.at * 60) : ""} onChange={(e) => set("at", +e.target.value || 0)} /></label>}</div>
    {log.some((w) => w.et > 0) && <><h3>Registro semanal</h3>
    <ul className="wlog">{log.map((w) => <li key={w.mon}><span>{new Date(w.mon + "T12:00").toLocaleDateString("es-ES", { day: "numeric", month: "short" })}</span>
      <span className="bar" role="img" aria-label={`${f1(w.et)} horas`}><i style={{ width: `${(w.et / max) * 100}%` }} /></span><b>{f1(w.et)} h</b></li>)}</ul></>}
    <div className="hrs"><label>Objetivo semanal (h)<input type="number" min={0} max={168} step={0.5} inputMode="decimal" value={goal || ""} onChange={(e) => { const v = Math.max(0, +e.target.value || 0); setGoal(v); putDoc("settings", "study", { weekGoal: v }).catch(() => setErr("No se pudo guardar el objetivo.")); }} /></label></div>
    {goal > 0 && <p className="sub">{left.left > 0 ? ud(`Le faltan ${f1(left.left)} h · ${f1(left.perDay)} h al día`, `Te faltan ${f1(left.left)} h · ${f1(left.perDay)} h al día`) : "Objetivo semanal cumplido"}</p>}
    {err && <p className="msg" role="alert">{err}</p>}</section>;
}
