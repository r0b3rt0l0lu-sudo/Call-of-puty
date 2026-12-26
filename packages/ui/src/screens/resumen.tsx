"use client";
import Cabecera from "../components/Cabecera";
import { apiFetch } from "../lib/api";
import { useEffect, useState } from "react";
import { habitIds, questionIds, C, addDays, daysLeft, fromIso, isoDate, notaOf, rankOf } from "@midia/core";
import { sinEmoji } from "../lib/texto";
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
    const r = await apiFetch("/api/ai/tutor", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "motiv", nota: nota ?? "sin datos", examen: C.features?.examenes !== false ? exam : "" }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error ?? "Error de la IA."); setMotiv(j.text); await putDoc("motiv", today, { text: j.text, at: new Date().toISOString() });
  } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } };
  if (!ready) return <main aria-busy="true"><p>Cargando…</p></main>;
  const hab = H.filter((k) => d?.habits?.[k]), miss = C.habits.filter(([k]) => !d?.habits?.[k]).map(([, l]) => l);
  const tasks: any[] = d?.tasks ?? [], yes = Q.filter((k) => d?.answers?.[k] === "si").length, pm = d?.routine?.pm ?? {}, win = d?.comm?.win || pm.win, fail = d?.comm?.fail || pm.fail;
  const list = (t: string, xs?: string[]) => !!xs?.length && <><h3>{t}</h3><ul>{xs.map((x, i) => <li key={i} style={{ padding: "2px 0" }}>{x}</li>)}</ul></>;
  return <main><Cabecera><h1 className="hl">Resumen de hoy</h1></Cabecera>
    <section className="card"><h2>Mensaje del día</h2>{text ? <p>{text}</p> : <p className="empty">Unas líneas para hoy, a partir del día de ayer{exam && " y del próximo examen"}.</p>}
      {!text && <p><button className="btn" onClick={gen} disabled={busy}>{busy ? "Preparando…" : "Generar el de hoy"}</button></p>}{err && <p className="msg" role="alert">{err}</p>}</section>
    <section className="card"><h2>Ayer, {fromIso(y).toLocaleDateString("es-ES", { weekday: "long", day: "numeric" })}</h2>
      {!d ? <p className="empty">No hay nada registrado.</p> : <ul>
        <li><b>{nota?.toLocaleString("es-ES")}/10</b> · {sinEmoji(rankOf(nota ?? 0))}</li>
        <li>Hábitos {hab.length}/{H.length}{miss.length ? ` · faltaron: ${miss.join(", ")}` : ""}</li>
        <li>Tareas {tasks.filter((t) => t.done).length}/{tasks.length}{tasks.some((t) => !t.done) ? ` · pendientes: ${tasks.filter((t) => !t.done).map((t) => t.text).join(", ")}` : ""}</li>
        <li>Preguntas en sí: {yes}/{Q.length} · {d.water ?? 0} vasos · {d.pages ?? 0} páginas{d.mood ? ` · ánimo ${d.mood}/5` : ""}</li>
        {d.edits?.length > 0 && <li>Corregido ({d.edits.length})</li>}
        {win && <li>Aspectos positivos: {win}</li>}{fail && <li>Por mejorar: {fail}</li>}
        {d.journal && <li><i>{String(d.journal).slice(0, 220)}{String(d.journal).length > 220 ? "…" : ""}</i></li>}</ul>}</section>
    {!!br.geo?.length && <section className="card"><h2>Geopolítica</h2><ul>{br.geo.map((g, i) => <li key={i} style={{ padding: "3px 0" }}><b>{g.t}</b>{g.d && <><br /><small>{g.d}</small></>}</li>)}</ul></section>}
    {!!(br.es?.length || br.us?.length || br.note) && <section className="card"><h2>Bolsa</h2>{list("España", br.es)}{list("EEUU", br.us)}{br.note && <p>{br.note}</p>}<p className="sub">Información, no recomendación de inversión.</p></section>}</main>;
}
