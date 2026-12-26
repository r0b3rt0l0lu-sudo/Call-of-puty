"use client";
import Cabecera from "../components/Cabecera";
import { useEffect, useState } from "react";
import { C, ud, RATING, addMinutes, alMenos, daysLeft, dayMin, examMin, hoursFmt, isoDate, poolToTopic, rate, topicColor, topicMin, type Exam, type Topic } from "@midia/core";
import AlCalendario from "../components/AlCalendario";
import { Volver, enBarra } from "../components/Camino";
import { deleteDoc, loadCol, patchDoc, putDoc } from "../lib/store";
import { cambiaHoras } from "../lib/tiempo";
import { VALORA } from "../lib/texto";

type Pool = Record<string, Record<string, number>>; // subjhours/main.pool: asignatura → {fecha: min}
export default function Examenes() {
  const today = isoDate(new Date());
  const [ex, setEx] = useState<Record<string, Exam>>({}), [pool, setPool] = useState<Pool>({}), [ready, setReady] = useState(false), [err, setErr] = useState("");
  const [f, setF] = useState({ subject: "", title: "", sub: "", date: "" }), [open, setOpen] = useState(""), [nt, setNt] = useState(""), [del, setDel] = useState("");
  useEffect(() => { Promise.all([loadCol("exams").then(setEx), loadCol("subjhours").then((s) => setPool(s.main?.pool ?? {}))]).catch(() => setErr("No se pudieron cargar los datos.")).finally(() => setReady(true)); }, []);
  const fail = () => setErr("No se pudo guardar.");
  const local = (id: string, e: Exam) => setEx((p) => ({ ...p, [id]: e }));
  /** Guardado por campo: solo se escribe la ruta que cambia. */
  const field = (id: string, e: Exam, path: (string | number)[], value: unknown) => { local(id, e); patchDoc("exams", id, path, value).then(() => setErr(""), fail); };
  const save = (id: string, e: Exam) => { local(id, e); putDoc("exams", id, e).then(() => setErr(""), fail); }; // examen nuevo
  const savePool = (p: Pool) => { setPool(p); putDoc("subjhours", "main", { pool: p }).catch(fail); };
  /** Los minutos repartidos hoy entre exámenes y asignaturas ya cuentan en las horas del día; solo las suben si son más. */
  const alDia = (e = ex, p = pool) => void cambiaHoras(today, (h) => alMenos(h, Object.values(e).reduce((a, x) => a + dayMin(x, today), 0) + Object.values(p).reduce((a, x) => a + (x[today] ?? 0), 0))).catch(fail);
  const arm = (k: string, go: () => void) => { if (del !== k) { setDel(k); setTimeout(() => setDel(""), 3000); return; } setDel(""); go(); }; // doble toque
  const remove = (id: string) => arm(id, async () => { const { [id]: _, ...rest } = ex; setEx(rest); try { await deleteDoc("exams", id); } catch { setErr("No se pudo borrar."); } });
  const add = (e: React.FormEvent) => { e.preventDefault(); const subject = f.subject.trim(), title = f.title.trim(); if (!subject || !title || !f.date) return;
    const bag = pool[subject], topics: Topic[] = bag && Object.values(bag).some((m) => m > 0) ? [poolToTopic(f.sub.trim() || title, bag)] : []; // la bolsa pasa a ser el primer tema
    if (topics.length) { const { [subject]: _, ...rest } = pool; savePool(rest); }
    save("ex" + Date.now().toString(36), { subject, title, sub: f.sub.trim() || undefined, date: f.date, topics, created: Date.now() }); setF({ subject: "", title: "", sub: "", date: "" }); };
  const patchTopic = (id: string, e: Exam, i: number, fn: (t: Topic) => Topic) => { const t = fn(e.topics![i]); const n = { ...e, topics: e.topics!.map((x, j) => (j === i ? t : x)) }; field(id, n, ["topics", i, "cells", today], t.cells?.[today]); alDia({ ...ex, [id]: n }); };
  const topics = (id: string, e: Exam, l: Topic[]) => field(id, { ...e, topics: l }, ["topics"], l);
  if (!ready) return <main aria-busy="true"><p>Cargando…</p></main>;
  const list = Object.entries(ex).sort(([, a], [, b]) => (a.date >= today ? 0 : 1) - (b.date >= today ? 0 : 1) || a.date.localeCompare(b.date));
  const subjects = [...new Set([...Object.values(ex).map((e) => e.subject), ...Object.keys(pool)])];
  const bagMin = (s: string) => Object.values(pool[s] ?? {}).reduce((a, b) => a + b, 0);
  return <main><Cabecera>{!enBarra("/examenes") && <Volver href="/mas" a="Más" />}<h1 className="hl" style={{ flex: 1 }}>Exámenes</h1></Cabecera>
    <section className="card"><h2>{list.length ? "Nuevo examen" : ud("Añada su primer examen", "Apunta tu primer examen")}</h2><form onSubmit={add}><div className="hrs">
      <label>Asignatura<input aria-label="Asignatura" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} maxLength={60} list="subjs" /></label><datalist id="subjs">{subjects.map((s) => <option key={s} value={s} />)}</datalist>
      <label>Título<input aria-label="Título" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} maxLength={80} /></label>
      <label>Subtítulo (opcional)<input value={f.sub} onChange={(e) => setF({ ...f, sub: e.target.value })} maxLength={80} /></label>
      <label>Fecha<input aria-label="Fecha" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label></div><p className="add" style={{ marginTop: 12 }}><button type="submit">Añadir</button></p></form></section>
    {(list.some(([, e]) => e.date >= today) || !!C.entrenos?.length) && <p className="add"><AlCalendario /></p>}
    {subjects.length > 0 && <section className="card"><h2>Por asignatura</h2><ul>{subjects.map((s) => { const exs = Object.values(ex).filter((e) => e.subject === s), tot = exs.reduce((a, e) => a + examMin(e), 0) + bagMin(s), nx = exs.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
      return <li key={s} style={{ padding: "4px 0" }}><b>{s}</b> · {exs.length} {exs.length === 1 ? "examen" : "exámenes"} · {hoursFmt(tot)}{nx ? ` · próximo en ${daysLeft(nx.date, today)} d` : ""}
        <div className="pg" aria-label={`Bolsa sin examen de ${s}`}><small className="sub">Sin examen aún: {hoursFmt(bagMin(s))} (hoy {pool[s]?.[today] ?? 0} min)</small>{[15, 30, 45, 60, -15].map((m) => <button key={m} aria-label={`${m > 0 ? "Sumar" : "Restar"} ${Math.abs(m)} minutos a la bolsa de ${s}`} onClick={() => { const p = { ...pool, [s]: { ...pool[s], [today]: Math.max(0, (pool[s]?.[today] ?? 0) + m) } }; savePool(p); alDia(ex, p); }}>{m > 0 ? "+" : "−"}{Math.abs(m)}</button>)}</div></li>; })}</ul></section>}
    {list.length > 0 && (() => { const mx = Math.max(1, ...list.map(([, e]) => examMin(e))), days14 = Array.from({ length: 14 }, (_, i) => new Date(+new Date(today + "T12:00") + (i - 13) * 864e5).toISOString().slice(0, 10)), per = days14.map((d) => list.reduce((a, [, e]) => a + dayMin(e, d), 0)), mp = Math.max(1, ...per);
      return <section className="card" aria-labelledby="cmp-t"><h2 id="cmp-t">Comparativa</h2>
        <h3>Por examen</h3><ul>{list.map(([id, e]) => <li key={id} style={{ padding: "2px 0" }}><small>{e.subject} · {e.title}</small><div className="bar" role="img" aria-label={`${hoursFmt(examMin(e))}`} style={{ margin: "2px 0" }}><div style={{ width: `${(examMin(e) / mx) * 100}%` }} /></div></li>)}</ul>
        <h3>Últimos 14 días (todos los exámenes)</h3><div role="img" aria-label={`Minutos por día, máximo ${mp}`} style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 56 }}>{per.map((v, i) => <i key={i} style={{ flex: 1, height: `${Math.max(2, (v / mp) * 100)}%`, background: "var(--pri)", opacity: v ? 1 : 0.2, borderRadius: 2 }} />)}</div></section>; })()}
    {list.map(([id, e]) => { const dl = daysLeft(e.date, today), past = dl < 0, max = Math.max(1, ...(e.topics ?? []).map(topicMin));
      return <section key={id} className="card" style={{ opacity: past ? .7 : 1 }}>
        <button className="fold" aria-expanded={open === id} onClick={() => setOpen(open === id ? "" : id)}><h2>{e.subject} · {e.title}{e.sub ? <small> · {e.sub}</small> : null}</h2>
          <span className="pill">{past ? "pasado" : dl === 0 ? "hoy" : `${dl} d`}</span></button>
        <p className="sub">{new Date(e.date + "T12:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })} · {hoursFmt(examMin(e))} · hoy {dayMin(e, today)} min</p>
        {open === id && <div className="steps">
          {(e.topics ?? []).map((t, i) => { const c = topicColor(t), tc = t.cells?.[today]?.color; return <div key={t.id ?? i} className="virt"><div className="yn"><span className="label"><input defaultValue={t.name} maxLength={80} aria-label={`Nombre del tema ${t.name}`} onBlur={(x) => { const v = x.target.value.trim(); if (v && v !== t.name) field(id, { ...e, topics: e.topics!.map((y, j) => (j === i ? { ...y, name: v } : y)) }, ["topics", i, "name"], v); }} style={{ width: "55%", minHeight: 36 }} /> · {hoursFmt(topicMin(t))}<small className="sub"> (hoy {t.cells?.[today]?.min ?? 0} min)</small></span>
            <button className="del" aria-label={del === `${id}:${i}` ? ud(`Pulse de nuevo para borrar ${t.name}`, `Pulsa otra vez para borrar ${t.name}`) : `Borrar tema ${t.name}`} style={del === `${id}:${i}` ? { width: "auto", padding: "0 10px" } : undefined} onClick={() => arm(`${id}:${i}`, () => topics(id, e, e.topics!.filter((_, j) => j !== i)))}>{del === `${id}:${i}` ? "¿Seguro?" : "×"}</button></div>
            <div className="bar" role="img" aria-label={`${hoursFmt(topicMin(t))}`} style={{ margin: "2px 0" }}><div style={{ width: `${(topicMin(t) / max) * 100}%`, background: c ? VALORA[c][1] : undefined }} /></div>
            <div className="pg">{[15, 30, 45, 60, -15].map((m) => <button key={m} aria-label={`${m > 0 ? "Sumar" : "Restar"} ${Math.abs(m)} minutos a ${t.name}`} onClick={() => patchTopic(id, e, i, (x) => addMinutes(x, today, m))}>{m > 0 ? "+" : "−"}{Math.abs(m)}</button>)}</div>
            <div className="pg" role="radiogroup" aria-label={`Valoración de ${t.name}`}>{RATING.map((k) => <button key={k} role="radio" aria-checked={tc === k} onClick={() => patchTopic(id, e, i, (x) => rate(x, today, k))}>{VALORA[k][0]}</button>)}</div></div>; })}
          {(e.topics ?? []).length > 0 && (() => { const ds = [...new Set([today, ...(e.topics ?? []).flatMap((t) => Object.keys(t.cells ?? {}))])].sort().slice(-14);
            return <div style={{ overflowX: "auto" }}><table style={{ borderCollapse: "collapse", fontSize: 14 }}><caption className="sub">Minutos por tema y día (solo se edita hoy)</caption><thead><tr><th scope="col">Tema</th>{ds.map((d) => <th key={d} scope="col">{d.slice(8)}/{d.slice(5, 7)}</th>)}<th scope="col">Total</th></tr></thead>
              <tbody>{e.topics!.map((t, i) => <tr key={i}><th scope="row" style={{ textAlign: "left" }}>{t.name}</th>{ds.map((d) => { const c = t.cells?.[d]; return <td key={d} style={{ textAlign: "center", padding: "2px 6px", borderBottom: `3px solid ${c?.color ? VALORA[c.color][1] : "transparent"}`, fontWeight: d === today ? 700 : 400 }}>{c?.min || "·"}</td>; })}<td><b>{topicMin(t)}</b></td></tr>)}
                <tr><th scope="row" style={{ textAlign: "left" }}>Total</th>{ds.map((d) => <td key={d} style={{ textAlign: "center" }}><b>{dayMin(e, d) || "·"}</b></td>)}<td><b>{examMin(e)}</b></td></tr></tbody></table></div>; })()}
          <div className="add"><input defaultValue={e.title} aria-label="Cambiar título" maxLength={80} onBlur={(x) => x.target.value.trim() && x.target.value.trim() !== e.title && field(id, { ...e, title: x.target.value.trim() }, ["title"], x.target.value.trim())} />
            <input defaultValue={e.sub ?? ""} aria-label="Cambiar subtítulo" placeholder="Subtítulo" maxLength={80} onBlur={(x) => x.target.value !== (e.sub ?? "") && field(id, { ...e, sub: x.target.value || undefined }, ["sub"], x.target.value || null)} />
            <input type="date" defaultValue={e.date} aria-label="Cambiar fecha" onBlur={(x) => x.target.value && x.target.value !== e.date && field(id, { ...e, date: x.target.value }, ["date"], x.target.value)} /></div>
          <form className="add" onSubmit={(ev) => { ev.preventDefault(); const n = nt.trim(); if (n) { topics(id, e, [...(e.topics ?? []), { id: "t" + Date.now().toString(36), name: n }]); setNt(""); } }}>
            <input value={nt} onChange={(x) => setNt(x.target.value)} placeholder="Nuevo tema" aria-label="Nuevo tema" maxLength={80} /><button type="submit">Añadir tema</button></form>
          <p><button className="btn" onClick={() => remove(id)}>{del === id ? "Pulsa otra vez para borrar" : "Borrar examen"}</button></p></div>}
      </section>; })}
    <p className="status" role="status">{err}</p></main>;
}
