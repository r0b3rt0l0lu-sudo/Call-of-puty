"use client";
import { useState } from "react";
import { EMPTY_LEARNER, applyResult, difficulty, focus, isoDate, type Learner, type Question } from "@midia/core";
import { apiFetch } from "../lib/api";

const LV = ["", "básico", "intermedio", "avanzado"];
/** Práctica adaptativa de un tema: preguntas centradas en tus lagunas; cada respuesta actualiza la memoria y condiciona la siguiente tanda. */
export default function Practica({ materia, tema, learner, onChange }: { materia: string; tema: string; learner?: Learner; onChange: (l: Learner) => void }) {
  const l = learner ?? EMPTY_LEARNER, [open, setOpen] = useState(false), [qs, setQs] = useState<Question[]>([]), [i, setI] = useState(0), [pick, setPick] = useState<number | null>(null);
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [expl, setExpl] = useState(""), [score, setScore] = useState<[number, number]>([0, 0]), [note, setNote] = useState("");
  const diff = difficulty(l), gaps = focus(l), q = qs[i];
  const post = async (body: object) => { const r = await apiFetch("/api/ai/estudio", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tema, materia, diff, ...body }) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error ?? "No se pudo contactar con la IA."); return j; };
  const gen = async () => { setBusy(true); setErr(""); setNote(""); try {
    const j = await post({ kind: "preguntas", gaps: gaps.map((w) => w.text), known: l.known.slice(-6), wrong: l.traces.filter((t) => !t.ok).slice(-5).map((t) => t.q) });
    setQs(j.preguntas); setI(0); setPick(null); setExpl(""); setScore([0, 0]); if (j.descartadas) setNote(`${j.descartadas} pregunta(s) descartada(s) por no pasar la revisión.`);
  } catch (e) { setErr((e as Error).message); } setBusy(false); };
  const answer = (k: number) => { if (pick !== null || !q) return; setPick(k); const ok = k === q.answer; setScore(([a, b]) => [a + (ok ? 1 : 0), b + 1]); onChange(applyResult(l, { date: isoDate(new Date()), q: q.q, ok, gap: q.gap || tema })); };
  const explain = async () => { if (!q || pick === null) return; setBusy(true); setErr(""); try { setExpl((await post({ kind: "explicar", q: q.q, opciones: q.options, correcta: q.answer, elegida: pick, laguna: q.gap })).text); } catch (e) { setErr((e as Error).message); } setBusy(false); };
  const done = qs.length > 0 && i >= qs.length;
  return <div className="practica"><button className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>🧠 Practicar con IA{gaps.length ? ` · ${gaps.length} laguna${gaps.length > 1 ? "s" : ""}` : ""}</button>
    {open && <div role="region" aria-label={`Práctica de ${tema}`}>
      <p className="sub">Nivel actual: {LV[diff]} · {l.known.length} dominado{l.known.length === 1 ? "" : "s"} · {l.weak.filter((w) => w.state === "resolved").length} resuelta{l.weak.filter((w) => w.state === "resolved").length === 1 ? "" : "s"}</p>
      {gaps.length > 0 && <p className="sub">A reforzar: {gaps.map((w) => w.text).join(" · ")}</p>}
      {!qs.length && <button className="btn" disabled={busy} onClick={gen}>{busy ? "Preparando…" : "Generar 4 preguntas"}</button>}
      {q && !done && <div><h3>Pregunta {i + 1} de {qs.length}</h3><p>{q.q}</p>
        <div role="group" aria-label="Opciones" style={{ display: "grid", gap: 6 }}>{q.options.map((o, k) => <button key={k} className="btn" aria-pressed={pick === k} disabled={pick !== null} style={{ textAlign: "left", minHeight: 44, outline: pick !== null && k === q.answer ? "2px solid #2E9E5B" : pick === k ? "2px solid #D13B3B" : undefined }} onClick={() => answer(k)}>{String.fromCharCode(65 + k)}. {o}{pick !== null && k === q.answer ? " ✓" : pick === k ? " ✗" : ""}</button>)}</div>
        {pick !== null && <div role="status"><p><b>{pick === q.answer ? "¡Correcto!" : "No es esa."}</b> {q.why}</p>
          {pick !== q.answer && !expl && <button className="btn" disabled={busy} onClick={explain}>{busy ? "Pensando…" : "Explícamelo paso a paso"}</button>}{expl && <p style={{ whiteSpace: "pre-wrap" }}>{expl}</p>}
          <button className="btn" onClick={() => { setI(i + 1); setPick(null); setExpl(""); }}>{i + 1 < qs.length ? "Siguiente" : "Terminar"}</button></div>}</div>}
      {done && <div role="status"><p><b>{score[0]} de {score[1]}</b> aciertos. {gaps.length ? "La siguiente tanda se centrará en tus lagunas." : "Sin lagunas abiertas por ahora."}</p><button className="btn" disabled={busy} onClick={() => { setQs([]); gen(); }}>Otra tanda</button></div>}
      {note && <p className="sub">{note}</p>}{err && <p role="alert" className="err">{err}</p>}</div>}</div>;
}
