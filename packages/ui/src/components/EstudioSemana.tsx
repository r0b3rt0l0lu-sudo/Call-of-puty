"use client";
import { useEffect, useState } from "react";
import { addDays, daysLeft, isoDate, mondayOf } from "@midia/core";
import { loadCol, putDoc } from "../lib/store";

/** Estudio de la semana que viene: exámenes de las próximas 2 semanas, sesiones ya planeadas y «mi planificación» (≤4000). */
export default function EstudioSemana({ exams }: { exams: Record<string, any> }) {
  const today = isoDate(new Date()), mon = addDays(mondayOf(today), 7), [txt, setTxt] = useState(""), [ses, setSes] = useState<{ d: string; t: string; min: number }[]>([]);
  useEffect(() => { loadCol("studyplan").then((s) => setTxt(s[mon]?.mine ?? "")).catch(() => {}); loadCol("sessions").then((s) => setSes(Object.entries(s as Record<string, any>).filter(([d]) => d >= mon && d < addDays(mon, 7)).flatMap(([d, v]) => (v.list ?? []).map((x: any) => ({ d, t: x.title, min: x.min }))).sort((a, b) => a.d.localeCompare(b.d)))).catch(() => {}); }, [mon]);
  const next = Object.values(exams).filter((e: any) => e.date >= today && daysLeft(e.date, today) <= 14).sort((a: any, b: any) => a.date.localeCompare(b.date));
  return <section className="card" aria-labelledby="es-t"><h2 id="es-t">Estudio de la semana que viene</h2>
    {next.length ? <ul>{next.map((e: any, i) => <li key={i} style={{ padding: "2px 14px" }}>🎓 {e.subject} · {e.title} <small>({daysLeft(e.date, today)} d)</small></li>)}</ul> : <p className="empty">Sin exámenes en las próximas 2 semanas.</p>}
    {ses.length > 0 && <ul>{ses.map((s, i) => <li key={i} style={{ padding: "2px 14px" }}>📝 {new Date(s.d + "T12:00").toLocaleDateString("es-ES", { weekday: "short", day: "numeric" })} · {s.t} · {s.min} min</li>)}</ul>}
    <div style={{ padding: "0 12px 10px" }}><textarea rows={4} maxLength={4000} value={txt} onChange={(e) => { setTxt(e.target.value); putDoc("studyplan", mon, { mine: e.target.value, updated: Date.now() }); }} aria-label="Mi planificación de estudio" placeholder="Mi planificación…" style={{ width: "100%" }} /></div></section>;
}
