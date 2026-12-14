"use client";
import { useEffect, useState } from "react";
import { RATING, addMinutes, daysLeft, examMin, hoursFmt, isoDate, topicMin, type Exam } from "@midia/core";
import { loadCol, putDoc } from "../../lib/store";

const COL = { verde: "#2E9E5B", amarillo: "#D9A400", naranja: "#E07B1A", rojo: "#D13B3B" };
export default function Examenes() {
  const today = isoDate(new Date());
  const [ex, setEx] = useState<Record<string, Exam>>({}), [ready, setReady] = useState(false), [err, setErr] = useState("");
  const [f, setF] = useState({ subject: "", title: "", date: "" }), [open, setOpen] = useState(""), [nt, setNt] = useState(""), [del, setDel] = useState("");
  useEffect(() => { loadCol("exams").then(setEx).catch(() => setErr("No se pudieron cargar los exámenes.")).finally(() => setReady(true)); }, []);
  const save = (id: string, e: Exam) => { setEx((p) => ({ ...p, [id]: e })); putDoc("exams", id, e).then(() => setErr(""), () => setErr("No se pudo guardar.")); };
  const remove = async (id: string) => { // doble toque: el primero arma, el segundo borra
    if (del !== id) { setDel(id); setTimeout(() => setDel(""), 3000); return; }
    const { [id]: _, ...rest } = ex; setEx(rest); setDel("");
    try { const { deleteDoc } = await import("../../lib/store"); await deleteDoc("exams", id); } catch { setErr("No se pudo borrar."); }
  };
  const add = (e: React.FormEvent) => { e.preventDefault(); if (!f.subject.trim() || !f.title.trim() || !f.date) return; save("ex" + Date.now().toString(36), { subject: f.subject.trim(), title: f.title.trim(), date: f.date, topics: [] }); setF({ subject: "", title: "", date: "" }); };
  if (!ready) return <main><p>Cargando…</p></main>;
  const list = Object.entries(ex).sort(([, a], [, b]) => (a.date >= today ? 0 : 1) - (b.date >= today ? 0 : 1) || a.date.localeCompare(b.date));
  return <main><h1>Exámenes</h1>
    <section className="card"><h2>Nuevo examen</h2><form className="add" style={{ flexWrap: "wrap" }} onSubmit={add}>
      <input value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} placeholder="Asignatura" aria-label="Asignatura" maxLength={60} />
      <input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Título" aria-label="Título" maxLength={80} />
      <input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} aria-label="Fecha" /><button type="submit">Añadir</button></form></section>
    {list.length === 0 && <p className="empty">Aún no hay exámenes.</p>}
    {list.map(([id, e]) => { const dl = daysLeft(e.date, today), past = dl < 0;
      return <section key={id} className="card" style={{ opacity: past ? .7 : 1 }}>
        <button className="fold" aria-expanded={open === id} onClick={() => setOpen(open === id ? "" : id)}><h2>{e.subject} · {e.title}</h2>
          <span className="pill">{past ? "pasado" : dl === 0 ? "¡hoy!" : `${dl} d`}</span></button>
        <p className="sub">{new Date(e.date + "T12:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })} · ⏱️ {hoursFmt(examMin(e))}</p>
        {open === id && <div className="steps">
          {(e.topics ?? []).map((t, i) => <div key={i} className="virt"><div className="yn"><span className="label">{t.name} · {hoursFmt(topicMin(t))}<small className="sub"> (hoy {t.days?.[today] ?? 0} min)</small></span></div>
            <div className="pg">{[15, 30, 45, 60, -15].map((m) => <button key={m} aria-label={`${m > 0 ? "Sumar" : "Restar"} ${Math.abs(m)} minutos a ${t.name}`} onClick={() => save(id, { ...e, topics: e.topics!.map((x, j) => (j === i ? addMinutes(x, today, m) : x)) })}>{m > 0 ? "+" : "−"}{Math.abs(m)}</button>)}</div>
            <div className="pg" role="radiogroup" aria-label={`Valoración de ${t.name}`}>{RATING.map((c) => <button key={c} role="radio" aria-checked={t.color === c} aria-label={c} style={{ background: t.color === c ? COL[c] : "transparent", borderColor: COL[c], minWidth: 44 }} onClick={() => save(id, { ...e, topics: e.topics!.map((x, j) => (j === i ? { ...x, color: c } : x)) })}>{t.color === c ? "✓" : ""}</button>)}</div></div>)}
          <form className="add" onSubmit={(ev) => { ev.preventDefault(); const n = nt.trim(); if (n) { save(id, { ...e, topics: [...(e.topics ?? []), { name: n }] }); setNt(""); } }}>
            <input value={nt} onChange={(x) => setNt(x.target.value)} placeholder="Nuevo tema" aria-label="Nuevo tema" maxLength={80} /><button type="submit">Añadir tema</button></form>
          <p style={{ padding: "0 12px" }}><button className="btn" onClick={() => remove(id)}>{del === id ? "Pulsa otra vez para borrar" : "Borrar examen"}</button></p></div>}
      </section>; })}
    <p className="status" role="status">{err}</p></main>;
}
