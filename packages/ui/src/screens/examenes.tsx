"use client";
import { useEffect, useState } from "react";
import { RATING, addMinutes, daysLeft, dayMin, examMin, hoursFmt, isoDate, poolToTopic, rate, topicColor, topicMin, type Exam, type Topic } from "@midia/core";
import { deleteDoc, loadCol, putDoc } from "../lib/store";

const COL = { verde: "#2E9E5B", amarillo: "#D9A400", naranja: "#E07B1A", rojo: "#D13B3B" };
type Pool = Record<string, Record<string, number>>; // subjhours/main.pool: asignatura → {fecha: min}
export default function Examenes() {
  const today = isoDate(new Date());
  const [ex, setEx] = useState<Record<string, Exam>>({}), [pool, setPool] = useState<Pool>({}), [ready, setReady] = useState(false), [err, setErr] = useState("");
  const [f, setF] = useState({ subject: "", title: "", sub: "", date: "" }), [open, setOpen] = useState(""), [nt, setNt] = useState(""), [del, setDel] = useState("");
  useEffect(() => { Promise.all([loadCol("exams").then(setEx), loadCol("subjhours").then((s) => setPool(s.main?.pool ?? {}))]).catch(() => setErr("No se pudieron cargar los datos.")).finally(() => setReady(true)); }, []);
  const fail = () => setErr("No se pudo guardar.");
  const save = (id: string, e: Exam) => { const n = { ...e, updated: Date.now() }; setEx((p) => ({ ...p, [id]: n })); putDoc("exams", id, n).then(() => setErr(""), fail); };
  const savePool = (p: Pool) => { setPool(p); putDoc("subjhours", "main", { pool: p }).catch(fail); };
  const arm = (k: string, go: () => void) => { if (del !== k) { setDel(k); setTimeout(() => setDel(""), 3000); return; } setDel(""); go(); }; // doble toque
  const remove = (id: string) => arm(id, async () => { const { [id]: _, ...rest } = ex; setEx(rest); try { await deleteDoc("exams", id); } catch { setErr("No se pudo borrar."); } });
  const add = (e: React.FormEvent) => { e.preventDefault(); const subject = f.subject.trim(), title = f.title.trim(); if (!subject || !title || !f.date) return;
    const bag = pool[subject], topics: Topic[] = bag && Object.values(bag).some((m) => m > 0) ? [poolToTopic(f.sub.trim() || title, bag)] : []; // la bolsa pasa a ser el primer tema
    if (topics.length) { const { [subject]: _, ...rest } = pool; savePool(rest); }
    save("ex" + Date.now().toString(36), { subject, title, sub: f.sub.trim() || undefined, date: f.date, topics, created: Date.now() }); setF({ subject: "", title: "", sub: "", date: "" }); };
  const patchTopic = (id: string, e: Exam, i: number, fn: (t: Topic) => Topic) => save(id, { ...e, topics: e.topics!.map((x, j) => (j === i ? fn(x) : x)) });
  if (!ready) return <main><p>Cargando…</p></main>;
  const list = Object.entries(ex).sort(([, a], [, b]) => (a.date >= today ? 0 : 1) - (b.date >= today ? 0 : 1) || a.date.localeCompare(b.date));
  const subjects = [...new Set([...Object.values(ex).map((e) => e.subject), ...Object.keys(pool)])];
  const bagMin = (s: string) => Object.values(pool[s] ?? {}).reduce((a, b) => a + b, 0);
  return <main><h1>Exámenes</h1>
    <section className="card"><h2>Nuevo examen</h2><form className="add" style={{ flexWrap: "wrap" }} onSubmit={add}>
      <input value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} placeholder="Asignatura" aria-label="Asignatura" maxLength={60} list="subjs" /><datalist id="subjs">{subjects.map((s) => <option key={s} value={s} />)}</datalist>
      <input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Título" aria-label="Título" maxLength={80} />
      <input value={f.sub} onChange={(e) => setF({ ...f, sub: e.target.value })} placeholder="Subtítulo (opcional)" aria-label="Subtítulo" maxLength={80} />
      <input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} aria-label="Fecha" /><button type="submit">Añadir</button></form></section>
    {subjects.length > 0 && <section className="card"><h2>Por asignatura</h2><ul>{subjects.map((s) => { const exs = Object.values(ex).filter((e) => e.subject === s), tot = exs.reduce((a, e) => a + examMin(e), 0) + bagMin(s), nx = exs.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
      return <li key={s} style={{ padding: "4px 14px" }}><b>{s}</b> · {exs.length} {exs.length === 1 ? "examen" : "exámenes"} · ⏱️ {hoursFmt(tot)}{nx ? ` · próximo en ${daysLeft(nx.date, today)} d` : ""}
        <div className="pg" aria-label={`Bolsa sin examen de ${s}`}><small className="sub">Sin examen aún: {hoursFmt(bagMin(s))} (hoy {pool[s]?.[today] ?? 0} min)</small>{[15, 30, 45, 60, -15].map((m) => <button key={m} aria-label={`${m > 0 ? "Sumar" : "Restar"} ${Math.abs(m)} minutos a la bolsa de ${s}`} onClick={() => savePool({ ...pool, [s]: { ...pool[s], [today]: Math.max(0, (pool[s]?.[today] ?? 0) + m) } })}>{m > 0 ? "+" : "−"}{Math.abs(m)}</button>)}</div></li>; })}</ul></section>}
    {list.length === 0 && <p className="empty">Aún no hay exámenes.</p>}
    {list.map(([id, e]) => { const dl = daysLeft(e.date, today), past = dl < 0, max = Math.max(1, ...(e.topics ?? []).map(topicMin));
      return <section key={id} className="card" style={{ opacity: past ? .7 : 1 }}>
        <button className="fold" aria-expanded={open === id} onClick={() => setOpen(open === id ? "" : id)}><h2>{e.subject} · {e.title}{e.sub ? <small> · {e.sub}</small> : null}</h2>
          <span className="pill">{past ? "pasado" : dl === 0 ? "¡hoy!" : `${dl} d`}</span></button>
        <p className="sub">{new Date(e.date + "T12:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })} · ⏱️ {hoursFmt(examMin(e))} · hoy {dayMin(e, today)} min</p>
        {open === id && <div className="steps">
          {(e.topics ?? []).map((t, i) => { const c = topicColor(t), tc = t.cells?.[today]?.color; return <div key={t.id ?? i} className="virt"><div className="yn"><span className="label">{t.name} · {hoursFmt(topicMin(t))}<small className="sub"> (hoy {t.cells?.[today]?.min ?? 0} min)</small></span>
            <button className="del" aria-label={del === `${id}:${i}` ? `Pulsa otra vez para borrar ${t.name}` : `Borrar tema ${t.name}`} style={del === `${id}:${i}` ? { width: "auto", padding: "0 10px" } : undefined} onClick={() => arm(`${id}:${i}`, () => save(id, { ...e, topics: e.topics!.filter((_, j) => j !== i) }))}>{del === `${id}:${i}` ? "¿Seguro?" : "×"}</button></div>
            <div className="bar" role="img" aria-label={`${hoursFmt(topicMin(t))}`} style={{ margin: "2px 12px" }}><div style={{ width: `${(topicMin(t) / max) * 100}%`, background: c ? COL[c] : undefined }} /></div>
            <div className="pg">{[15, 30, 45, 60, -15].map((m) => <button key={m} aria-label={`${m > 0 ? "Sumar" : "Restar"} ${Math.abs(m)} minutos a ${t.name}`} onClick={() => patchTopic(id, e, i, (x) => addMinutes(x, today, m))}>{m > 0 ? "+" : "−"}{Math.abs(m)}</button>)}</div>
            <div className="pg" role="radiogroup" aria-label={`Valoración de ${t.name}`}>{RATING.map((k) => <button key={k} role="radio" aria-checked={tc === k} aria-label={k} style={{ background: tc === k ? COL[k] : "transparent", borderColor: COL[k], minWidth: 44 }} onClick={() => patchTopic(id, e, i, (x) => rate(x, today, k))}>{tc === k ? "✓" : ""}</button>)}</div></div>; })}
          <form className="add" onSubmit={(ev) => { ev.preventDefault(); const n = nt.trim(); if (n) { save(id, { ...e, topics: [...(e.topics ?? []), { id: "t" + Date.now().toString(36), name: n }] }); setNt(""); } }}>
            <input value={nt} onChange={(x) => setNt(x.target.value)} placeholder="Nuevo tema" aria-label="Nuevo tema" maxLength={80} /><button type="submit">Añadir tema</button></form>
          <p style={{ padding: "0 12px" }}><button className="btn" onClick={() => remove(id)}>{del === id ? "Pulsa otra vez para borrar" : "Borrar examen"}</button></p></div>}
      </section>; })}
    <p className="status" role="status">{err}</p></main>;
}
