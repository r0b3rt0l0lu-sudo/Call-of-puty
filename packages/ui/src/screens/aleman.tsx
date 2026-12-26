"use client";
import Cabecera from "../components/Cabecera";
import { langName, langIcon, tentName, cap } from "@midia/core";
import { apiFetch } from "../lib/api";
import { useEffect, useMemo, useState } from "react";
import { C, addDays, isoDate } from "@midia/core";
import { Volver, enBarra } from "../components/Camino";
import { useDays } from "../lib/useDays";
import { loadCol, patchDay, putDoc } from "../lib/store";

type Note = { id: string; title: string; text: string; cat: string; at: number; day: string; src: "me" | "ia" };
type Quiz = { at: number; topic: string; score: number; total: number; missed: string[] };
type Q = { q: string; opciones: string[]; correcta: number; explicacion: string };
type State = { notes: Note[]; quizzes: Quiz[] };
const CATS = ["Gramática", "Vocabulario", "Expresiones", "Otros"], TOPICS = ["Mezcla", "Verbos", "Preposiciones", "Vocabulario cotidiano"];
/** Temas propios de cada idioma. */
const PROPIOS: Record<string, string[]> = { alemán: ["Casos (Akkusativ/Dativ)", "Subordinadas"], inglés: ["Phrasal verbs", "Tiempos del pasado"], francés: ["Pronombres", "Pasado (passé composé e imparfait)"], italiano: ["Pronombres", "Pasado (passato prossimo e imperfetto)"], portugués: ["Pronombres", "Infinitivo personal"] };
/** En qué idioma escucha el dictado del chat. */
const HABLA: Record<string, string> = { alemán: "de-DE", inglés: "en-US", francés: "fr-FR", italiano: "it-IT", portugués: "pt-PT" };
const nivel = () => C.lang?.nivel ?? "B1";
const ai = async (body: object) => { const r = await apiFetch("/api/ai/tutor", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lang: C.lang?.name, nivel: nivel(), ...body }) }); const j = await r.json(); if (!r.ok) throw new Error(j.error ?? "Error de la IA."); return j; };
const shuffle = (q: Q): Q => { const o = q.opciones.map((t, i) => [t, i] as const).sort(() => Math.random() - 0.5); return { ...q, opciones: o.map((x) => x[0]), correcta: o.findIndex((x) => x[1] === q.correcta) }; };

export default function Aleman() {
  const today = isoDate(new Date()), { days, ready, setDays } = useDays();
  const [tab, setTab] = useState<"palabra" | "test" | "cuaderno" | "asesor">("palabra");
  const [st, setSt] = useState<State>({ notes: [], quizzes: [] }), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => { loadCol("german").then((g) => g.state && setSt({ notes: g.state.notes ?? [], quizzes: g.state.quizzes ?? [] })).catch(() => {}); }, []);
  const save = (n: State) => { setSt(n); putDoc("german", "state", n).catch(() => setErr("No se pudo guardar.")); };
  const run = async (fn: () => Promise<void>) => { setBusy(true); setErr(""); try { await fn(); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } };
  const failed = useMemo(() => st.quizzes.slice(-3).flatMap((q) => q.missed).slice(-10), [st.quizzes]);
  // palabra del día
  const word = (days[today] as any)?.word, used = Object.values(days).map((d: any) => d?.word?.de?.palabra ?? d?.word?.es?.palabra).filter(Boolean).slice(-150);
  const setWord = (w: unknown) => { setDays((p) => ({ ...p, [today]: { ...p[today], word: w } })); return patchDay(today, days[today] ?? {}, ["word"], w); };
  const learned = async (k: "de" | "es", v: boolean) => { const w = { ...word, [k]: { ...word[k], learned: v } }; await setWord(w);
    const any = w.de?.learned || w.es?.learned; setDays((p) => ({ ...p, [today]: { ...p[today], answers: { ...p[today]?.answers, palabra: any ? "si" : "no" } } })); await patchDay(today, days[today] ?? {}, ["answers", "palabra"], any ? "si" : "no"); };
  // test
  const [qs, setQs] = useState<Q[]>([]), [qi, setQi] = useState(0), [pick, setPick] = useState<number | null>(null), [score, setScore] = useState(0), [miss, setMiss] = useState<string[]>([]), [topic, setTopic] = useState(TOPICS[0]), [fin, setFin] = useState(false);
  const start = () => run(async () => { const j = await ai({ kind: "test", topic: topic === "Mezcla" ? "" : topic, failed }); setQs(j.test.map(shuffle)); setQi(0); setPick(null); setScore(0); setMiss([]); setFin(false); });
  const answer = (i: number) => { if (pick != null) return; setPick(i); if (i === qs[qi].correcta) setScore((s) => s + 1); else setMiss((m) => [...m, qs[qi].q.slice(0, 120)]); };
  const next = () => { if (qi + 1 < qs.length) { setQi(qi + 1); setPick(null); return; } setFin(true); save({ ...st, quizzes: [...st.quizzes, { at: Date.now(), topic, score, total: qs.length, missed: miss }].slice(-30) }); };
  // cuaderno
  const [nf, setNf] = useState({ title: "", text: "", cat: CATS[0] }), [q, setQ] = useState(""), [del, setDel] = useState("");
  const addNote = (e: React.FormEvent) => { e.preventDefault(); if (!nf.title.trim()) return; save({ ...st, notes: [{ id: "n" + Date.now().toString(36), title: nf.title.trim().slice(0, 80), text: nf.text.slice(0, 2000), cat: nf.cat, at: Date.now(), day: today, src: "me" }, ...st.notes] }); setNf({ ...nf, title: "", text: "" }); };
  const delNote = (id: string) => { if (del !== id) { setDel(id); setTimeout(() => setDel(""), 3000); return; } setDel(""); save({ ...st, notes: st.notes.filter((n) => n.id !== id) }); };
  const noteDays = new Set(st.notes.map((n) => n.day)); let streak = 0; for (let d = noteDays.has(today) ? today : addDays(today, -1); noteDays.has(d); d = addDays(d, -1)) streak++;
  // asesor
  const [chat, setChat] = useState<{ me?: string; ia?: string }[]>([]), [msg, setMsg] = useState("");
  const send = (e: React.FormEvent) => { e.preventDefault(); const m = msg.trim(); if (!m) return; setMsg(""); run(async () => { setChat((c) => [...c, { me: m }]); const j = await ai({ kind: "asesor", msg: m, failed }); setChat((c) => [...c, { ia: j.text }]); }); };
  if (!ready) return <main aria-busy="true"><p>Cargando…</p></main>;
  const B = ({ k, l }: { k: typeof tab; l: string }) => <button type="button" role="tab" aria-selected={tab === k} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>;
  return <main><Cabecera>{!enBarra("/tutor") && <Volver href="/mas" a="Más" />}<h1 className="hl" style={{ flex: 1 }}>{cap(langName())}</h1></Cabecera>
    <div className="ar-s cr-m cristal" role="tablist" aria-label={`Secciones de ${langName()}`}><B k="palabra" l="Palabra" /><B k="test" l="Test" /><B k="cuaderno" l="Cuaderno" /><B k="asesor" l="Asesor" /></div>
    {err && <p className="msg" role="alert">{err}</p>}
    {tab === "palabra" && <section className="card"><h2>Palabra del día</h2>
      <p><button className="btn" disabled={busy} onClick={() => run(async () => { const j = await ai({ kind: "palabra", used }); await setWord(j.word); })}>{busy ? "Generando…" : word ? "Otra palabra" : "Generar palabras de hoy"}</button></p>
      {word?.de && <div><h3>{word.de.articulo} {word.de.palabra} <small>{word.de.pronunciacion}</small></h3><p>{word.de.traduccion}</p><p><i>{word.de.ejemplo}</i><br /><small>{word.de.ejemplo_es}</small></p>
        <label className="row"><input type="checkbox" checked={!!word.de.learned} onChange={(e) => learned("de", e.target.checked)} /><span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="label">Aprendida</span></label>
        <button className="btn" type="button" onClick={() => save({ ...st, notes: [{ id: "n" + Date.now().toString(36), title: `${word.de.articulo} ${word.de.palabra}`, text: `${word.de.traduccion}. ${word.de.ejemplo}`, cat: "Vocabulario", at: Date.now(), day: today, src: "ia" }, ...st.notes] })}>Guardar en el cuaderno</button></div>}
      {word?.es && <div><h3>{word.es.palabra} <small>{word.es.tipo}</small></h3><p>{word.es.definicion}</p><p><i>{word.es.ejemplo}</i></p>
        <label className="row"><input type="checkbox" checked={!!word.es.learned} onChange={(e) => learned("es", e.target.checked)} /><span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="label">Aprendida</span></label></div>}</section>}
    {tab === "test" && <section className="card"><h2>Test {nivel()}</h2>
      {!qs.length || fin ? <div>{fin && <p role="status"><b>Resultado: {score}/{qs.length}</b></p>}
        <div className="add"><select value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Tema del test">{[...TOPICS, ...(PROPIOS[langName()] ?? [])].map((t) => <option key={t}>{t}</option>)}</select><button type="button" disabled={busy} onClick={start}>{busy ? "Preparando…" : "Empezar"}</button></div>
        {st.quizzes.length > 0 && <><h3>Historial</h3><ul>{st.quizzes.slice(-30).reverse().map((z) => <li key={z.at} style={{ padding: "2px 0" }}>{new Date(z.at).toLocaleDateString("es-ES")} · {z.topic} · <b>{z.score}/{z.total}</b></li>)}</ul></>}</div>
        : <div><p className="sub">Pregunta {qi + 1} de {qs.length}</p><p><b>{qs[qi].q}</b></p>
          {qs[qi].opciones.map((o, i) => <button key={i} type="button" className={"op" + (pick != null && i === qs[qi].correcta ? " ok" : i === pick ? " mal" : "")} disabled={pick != null} onClick={() => answer(i)}>{o}</button>)}
          {pick != null && <><p role="status">{qs[qi].explicacion}</p><button type="button" className="btn" onClick={next}>{qi + 1 < qs.length ? "Siguiente" : "Ver resultado"}</button></>}</div>}</section>}
    {tab === "cuaderno" && <section className="card"><h2>Cuaderno</h2><p className="sub">Racha de cuaderno: {streak} {streak === 1 ? "día" : "días"} · {st.notes.length} apuntes</p>
      <div className="heat" role="grid" aria-label="Apuntes por día este mes">{["L", "M", "X", "J", "V", "S", "D"].map((x) => <b key={x}>{x}</b>)}{Array.from({ length: (new Date(today.slice(0, 8) + "01T12:00").getDay() + 6) % 7 }, (_, i) => <i key={"o" + i} />)}{Array.from({ length: new Date(+today.slice(0, 4), +today.slice(5, 7), 0).getDate() }, (_, i) => { const iso = `${today.slice(0, 8)}${String(i + 1).padStart(2, "0")}`, n = st.notes.filter((x) => x.day === iso).length; return <i key={iso} style={{ background: n ? "var(--pri)" : "var(--s-high)", color: n ? "var(--on-pri)" : undefined, outline: iso === today ? "2px solid var(--pri)" : undefined }} aria-label={`${iso}: ${n} apuntes`}>{i + 1}{n > 0 && <small>·{n}</small>}</i>; })}</div>
      <form className="add" onSubmit={addNote}><input value={nf.title} onChange={(e) => setNf({ ...nf, title: e.target.value })} placeholder="Título" aria-label="Título del apunte" maxLength={80} /><select value={nf.cat} onChange={(e) => setNf({ ...nf, cat: e.target.value })} aria-label="Categoría">{CATS.map((c) => <option key={c}>{c}</option>)}</select>
        <textarea value={nf.text} onChange={(e) => setNf({ ...nf, text: e.target.value })} placeholder="Apunte" aria-label="Texto del apunte" rows={3} maxLength={2000} style={{ width: "100%" }} /><button type="submit">Guardar</button></form>
      <div className="add"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar en mis apuntes" aria-label="Buscar por título" /></div>
      <ul>{st.notes.filter((n) => !q || (n.src === "me" && n.title.toLowerCase().includes(q.toLowerCase()))).map((n) => <li key={n.id} style={{ padding: "6px 0" }}><b>{n.title}</b> <small>{n.cat} · {n.day}{n.src === "ia" ? " · IA" : ""}</small><p style={{ whiteSpace: "pre-wrap", margin: "2px 0" }}>{n.text}</p>
        <button type="button" className="btn" onClick={() => delNote(n.id)}>{del === n.id ? "Pulsa otra vez para borrar" : "Borrar"}</button></li>)}</ul></section>}
    {tab === "asesor" && <section className="card"><h2>Asesor</h2><p className="sub">Escribe una frase en {langName()} y te la corrijo, o pide un ejercicio.</p>
      <div>{chat.map((c, i) => <p key={i} style={{ whiteSpace: "pre-wrap", textAlign: c.me ? "right" : "left" }}>{c.me ?? c.ia}{c.ia && <><br /><button type="button" className="btn" onClick={() => save({ ...st, notes: [{ id: "n" + Date.now().toString(36), title: "Asesor " + today, text: c.ia!, cat: "Otros", at: Date.now(), day: today, src: "ia" }, ...st.notes] })}>Guardar en el cuaderno</button></>}</p>)}</div>
      <form className="add" onSubmit={send}><input lang={HABLA[C.lang?.name ?? "alemán"]} value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={400} placeholder={C.lang ? "…" : "Ich habe gestern…"} aria-label="Mensaje para el asesor" /><button type="submit" disabled={busy}>{busy ? "…" : "Enviar"}</button></form></section>}
  </main>;
}
