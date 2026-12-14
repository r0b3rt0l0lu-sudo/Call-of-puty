"use client";
import { apiFetch } from "../lib/api";
import { useEffect, useState } from "react";
import { habitIds, questionIds, C, addDays, daysLeft, fromIso, isoDate, notaOf, rankOf } from "@midia/core";
import { useDays } from "../lib/useDays";
import { loadCol, putDoc } from "../lib/store";

type Brief = { geo?: { t: string; d?: string }[]; es?: string[]; us?: string[]; note?: string; at?: string; motiv?: string };
const H = habitIds, Q = questionIds;
export default function Resumen() {
  const today = isoDate(new Date()), y = addDays(today, -1), { days, ready } = useDays();
  const [br, setBr] = useState<Brief>({}), [motiv, setMotiv] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [exam, setExam] = useState("");
  useEffect(() => {
    loadCol("briefs").then((b) => setBr(b[today] ?? {})).catch(() => {});
    loadCol("motiv").then((m) => setMotiv(m[today]?.text ?? "")).catch(() => {});
    loadCol("exams").then((e) => { const n = Object.values(e as Record<string, any>).filter((x) => x.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0]; if (n) setExam(`${n.subject} · ${n.title} (${daysLeft(n.date, today)} d)`); }).catch(() => {});
  }, [today]);
  const d: any = days[y], nota = d ? notaOf(d, H, Q) : null, text = motiv || br.motiv || "";
  const gen = async () => { setBusy(true); setErr(""); try {
    const r = await apiFetch("/api/ai/tutor", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "motiv", nota: nota ?? "sin datos", examen: exam }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error ?? "Error de la IA."); setMotiv(j.text); await putDoc("motiv", today, { text: j.text, at: new Date().toISOString() });
  } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } };
  if (!ready) return <main><p>Cargando…</p></main>;
  const hab = H.filter((k) => d?.habits?.[k]), miss = C.habits.filter(([k]) => !d?.habits?.[k]).map(([, l]) => l);
  const tasks: any[] = d?.tasks ?? [], yes = Q.filter((k) => d?.answers?.[k] === "si").length, pm = d?.routine?.pm ?? {};
  const list = (xs?: string[]) => xs?.length ? <ul>{xs.map((x, i) => <li key={i} style={{ padding: "2px 14px" }}>{x}</li>)}</ul> : <p className="empty">Sin datos todavía.</p>;
  return <main><h1>📰 Resumen de hoy</h1>
    <section className="card"><h2>Mensaje del día</h2>{text ? <p style={{ padding: "0 14px" }}>{text}</p> : <p className="empty">Aún no hay mensaje.</p>}
      {!text && <p style={{ padding: "0 12px" }}><button className="btn" onClick={gen} disabled={busy}>{busy ? "Pensando…" : "Generar con IA"}</button></p>}{err && <p className="msg" role="alert">{err}</p>}</section>
    <section className="card"><h2>Tu día anterior <small>{fromIso(y).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })}</small></h2>
      {!d ? <p className="empty">Ayer no hay datos.</p> : <ul style={{ padding: "0 14px 8px" }}>
        <li><b>{nota?.toLocaleString("es-ES")}/10</b> · {rankOf(nota ?? 0)}</li>
        <li>Hábitos {hab.length}/{H.length}{miss.length ? ` · faltaron: ${miss.join(", ")}` : ""}</li>
        <li>Tareas {tasks.filter((t) => t.done).length}/{tasks.length}{tasks.some((t) => !t.done) ? ` · pendientes: ${tasks.filter((t) => !t.done).map((t) => t.text).join(", ")}` : ""}</li>
        <li>Preguntas en sí: {yes}/{Q.length} · 💧 {d.water ?? 0} vasos · 📖 {d.pages ?? 0} págs{d.mood ? ` · ánimo ${d.mood}/5` : ""}</li>
        {d.edits?.length > 0 && <li>✏️ Corregido ({d.edits.length})</li>}
        {pm.win && <li>✅ {pm.win}</li>}{pm.fail && <li>❌ {pm.fail}</li>}
        {d.journal && <li><i>{String(d.journal).slice(0, 220)}{String(d.journal).length > 220 ? "…" : ""}</i></li>}</ul>}</section>
    <section className="card"><h2>🌍 Geopolítica</h2>{br.geo?.length ? <ul>{br.geo.map((g, i) => <li key={i} style={{ padding: "3px 14px" }}><b>{g.t}</b>{g.d && <><br /><small>{g.d}</small></>}</li>)}</ul> : <p className="empty">Lo rellena tu tarea programada (ver docs/api-datos.md).</p>}</section>
    <section className="card"><h2>📈 Bolsa</h2><h3>España</h3>{list(br.es)}<h3>EEUU</h3>{list(br.us)}{br.note && <p style={{ padding: "0 14px" }}>{br.note}</p>}<p className="note" style={{ padding: "0 14px" }}>Información, no recomendación de inversión.</p></section></main>;
}
