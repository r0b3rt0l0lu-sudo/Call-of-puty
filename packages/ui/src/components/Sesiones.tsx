"use client";
import { apiFetch } from "../lib/api";
import { useEffect, useState } from "react";
import { conCrono, C, ud, RATING, topicColor, topicMin, addDays, duracion, isoDate, rate, type Exam, type Session } from "@midia/core";
import Link from "next/link";
import { loadCol, patchDoc } from "../lib/store";
import { acredita } from "../lib/tiempo";
import { VALORA } from "../lib/texto";

/** `alCambiar` avisa a la pantalla de que las horas del día han cambiado. */
export default function Sesiones({ alCambiar }: { alCambiar?: () => void }) {
  const today = isoDate(new Date()), [date, setDate] = useState(today), [all, setAll] = useState<Record<string, { list: Session[] }>>({});
  const [ex, setEx] = useState<Record<string, Exam>>({}), [err, setErr] = useState(""), [del, setDel] = useState("");
  const [busy, setBusy] = useState(false), [editing, setEditing] = useState("");
  const gen = async () => { setBusy(true); setErr(""); try {
    const ctx = { hoy: today, examenes: Object.entries(ex).filter(([, e]) => e.date >= today).slice(0, 5).map(([id, e]) => ({ id, asignatura: e.subject, titulo: e.title, dias: Math.round((+new Date(e.date) - +new Date(today)) / 864e5), temas: (e.topics ?? []).map((t) => ({ nombre: t.name, min: topicMin(t), color: topicColor(t) })) })) };
    const r = await apiFetch("/api/ai/plan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "sesiones", ctx }) }); const j = await r.json(); if (!r.ok) throw new Error(j.error ?? "Error de la IA.");
    saveList([...list, ...j.sesiones.map((s: any) => ({ id: "s" + Math.random().toString(36).slice(2, 8), title: s.title, min: s.min, why: s.why, exam: ex[s.exam] ? s.exam : undefined, topic: s.topic || undefined, subj: ex[s.exam]?.subject }))]);
  } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } };
  const [f, setF] = useState({ title: "", min: 45, start: "", exam: "", topic: "", subj: "" });
  useEffect(() => { loadCol("sessions").then(setAll).catch(() => {}); loadCol("exams").then(setEx).catch(() => {}); }, []);
  const list = all[date]?.list ?? [], canDo = date === today || date === addDays(today, -1);
  const saveList = (l: Session[]) => { setAll((p) => ({ ...p, [date]: { list: l } })); patchDoc("sessions", date, ["list"], l).then(() => setErr(""), () => setErr("No se pudo guardar.")); };
  const credit = async (s: Session, sign: 1 | -1) => { const c = await acredita(s, date, sign); setEx(await loadCol("exams")); alCambiar?.(); return c; };
  const toggle = async (s: Session) => {
    try { const done = !s.done, c = await credit(s, done ? 1 : -1); saveList(list.map((x) => (x.id === s.id ? { ...x, done, credit: c } : x))); }
    catch { setErr("No se pudo acreditar el tiempo."); }
  };
  /** Valoración al terminar: escribe el color en la casilla del día del tema del examen y guarda la nota (≤400). */
  const rateSes = async (s: Session, color: string | null, note?: string) => {
    try {
      const ratings = { ...(s.fb?.ratings ?? {}), ...(color && s.topic ? { [s.topic]: color } : {}) };
      if (color && s.exam && ex[s.exam] && s.topic) { const e = ex[s.exam], next = { ...e, topics: (e.topics ?? []).map((t) => (t.name === s.topic ? rate(t, date, color as (typeof RATING)[number]) : t)) }; setEx((p) => ({ ...p, [s.exam!]: next })); const ti = (e.topics ?? []).findIndex((t) => t.name === s.topic); await patchDoc("exams", s.exam, ["topics", ti, "cells", date], next.topics![ti].cells![date]); }
      saveList(list.map((x) => (x.id === s.id ? { ...x, fb: { ratings, note: (note ?? s.fb?.note ?? "").slice(0, 400), at: Date.now() } } : x)));
    } catch { setErr("No se pudo guardar la valoración."); }
  };
  const remove = async (s: Session) => {
    if (del !== s.id) { setDel(s.id); setTimeout(() => setDel(""), 3000); return; }
    setDel(""); try { if (s.done) await credit(s, -1); saveList(list.filter((x) => x.id !== s.id)); } catch { setErr("No se pudo borrar."); }
  };
  const add = async (e: React.FormEvent) => { e.preventDefault(); if (!f.title.trim()) return; const ee = ex[f.exam];
    const base = { title: f.title.trim().slice(0, 80), min: Math.min(600, Math.max(5, f.min || 45)), start: f.start || undefined, exam: f.exam || undefined, topic: f.topic || undefined, subj: ee?.subject ?? (f.subj.trim() || undefined) };
    if (!editing) saveList([...list, { id: "s" + Date.now().toString(36), ...base }]);
    else { const old = list.find((x) => x.id === editing); // al editar una sesión hecha se quita su crédito; vuelve a marcarla para acreditar lo nuevo
      try { if (old?.done) await credit(old, -1); saveList(list.map((x) => (x.id === editing ? { ...x, ...base, done: false, crono: undefined, credit: undefined, fb: undefined } : x))); } catch { setErr("No se pudo editar."); return; } }
    setEditing(""); setF({ ...f, title: "" }); };
  const startEdit = (s: Session) => { setEditing(s.id); setF({ title: s.title, min: s.min, start: s.start ?? "", exam: s.exam ?? "", topic: s.topic ?? "", subj: s.subj ?? "" }); };
  const topics = ex[f.exam]?.topics ?? [];
  return <section className="card" aria-labelledby="se-t"><h2 id="se-t">Sesiones de estudio</h2>
    <div className="add"><input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} aria-label="Día de las sesiones" /></div>
    <ul>{list.length ? list.map((s) => <li key={s.id}><label className="row"><input type="checkbox" checked={!!s.done} disabled={!canDo} onChange={() => toggle(s)} /><span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
      <button type="button" className="link" style={{ minWidth: 44 }} aria-label={`Editar ${s.title}`} onClick={(e) => { e.preventDefault(); startEdit(s); }}>Editar</button><span className="label">{s.start && <b>{s.start} · </b>}{s.title} <small>{s.min} min{s.topic ? ` · ${s.topic}` : ""}{s.exam && ex[s.exam] ? ` · ${ex[s.exam].subject}` : s.subj ? ` · ${s.subj}` : ""}</small></span>
      <button type="button" className="del" style={del === s.id ? { width: "auto", padding: "0 10px" } : undefined} onClick={(e) => { e.preventDefault(); remove(s); }} aria-label={del === s.id ? ud(`Pulse de nuevo para borrar ${s.title}`, `Pulsa otra vez para borrar ${s.title}`) : `Borrar ${s.title}`}>{del === s.id ? "¿Seguro?" : "×"}</button></label>
      {!s.done && date === today && conCrono(C.features) && <Link className="b b-text" href={"/foco?s=" + s.id} aria-label={`Cronometrar ${s.title}`}>Cronometrar</Link>}
      {s.done && <div>{s.topic && <div className="pg" role="radiogroup" aria-label={`Cómo fue ${s.title}`}>{RATING.map((c) => <button key={c} role="radio" aria-checked={s.fb?.ratings?.[s.topic!] === c} onClick={() => rateSes(s, c)}>{VALORA[c][0]}</button>)}</div>}
        <input maxLength={400} defaultValue={s.fb?.note ?? ""} placeholder="Nota (opcional)" aria-label={`Nota de ${s.title}`} onBlur={(e) => e.target.value !== (s.fb?.note ?? "") && rateSes(s, null, e.target.value)} style={{ width: "100%" }} /></div>}</li>) : <li className="empty">No hay sesiones este día.</li>}</ul>
    {list.some((s) => s.done) && <p className="sub">Hechas: {duracion(list.filter((s) => s.done).reduce((a, s) => a + s.min, 0))}. Ya están sumadas en el registro de horas.</p>}
    {!canDo && list.length > 0 && <p className="note">Solo se pueden marcar hoy y ayer.</p>}
    <form onSubmit={add}><div className="hrs">
      <label style={{ gridColumn: "1/-1" }}>Qué va a estudiar o hacer<input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} maxLength={80} /></label>
      <label>Minutos<input type="number" min={5} max={600} step={5} value={f.min} onChange={(e) => setF({ ...f, min: +e.target.value })} /></label>
      <label>Hora (opcional)<input type="time" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} /></label>
      <label>Examen<select value={f.exam} onChange={(e) => setF({ ...f, exam: e.target.value, topic: "" })} ><option value="">Sin examen</option>{Object.entries(ex).map(([id, e]) => <option key={id} value={id}>{e.subject} · {e.title}</option>)}</select></label>
      {f.exam ? <label>Tema<select value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })} ><option value="">Sin tema</option>{topics.map((t) => <option key={t.name}>{t.name}</option>)}</select></label>
        : <label>Asignatura (opcional)<input value={f.subj} onChange={(e) => setF({ ...f, subj: e.target.value })} maxLength={60} /></label>}</div>
      <p className="add" style={{ marginTop: 12 }}><button type="submit">{editing ? "Guardar" : "Añadir"}</button>{editing && <button type="button" onClick={() => { setEditing(""); setF({ ...f, title: "" }); }}>Cancelar</button>}</p></form>
    <p><button type="button" className="btn" onClick={gen} disabled={busy}>{busy ? "Pensando…" : "Generar sesiones con IA"}</button></p>
    {err && <p className="msg" role="alert">{err}</p>}</section>;
}
