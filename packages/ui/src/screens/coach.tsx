"use client";
import { apiFetch } from "../lib/api";
import { useEffect, useState } from "react";
import { C, coachData, isoDate } from "@midia/core";
import { useDays } from "../lib/useDays";
import { loadCol, putDoc } from "../lib/store";

export default function Coach() {
  const { days, ready } = useDays(); const [text, setText] = useState(""), [at, setAt] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  useEffect(() => { loadCol("coach").then((c) => { if (c.latest) { setText(c.latest.text); setAt(c.latest.at); } }).catch(() => {}); }, []);
  const run = async () => {
    setBusy(true); setErr("");
    try {
      const data = coachData(days, isoDate(new Date()), C.habits, C.questions.map(([k]) => k));
      const r = await apiFetch("/api/ai/coach", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error ?? "Error de la IA.");
      const now = new Date().toISOString(); setText(j.text); setAt(now); await putDoc("coach", "latest", { text: j.text, at: now });
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return <main><h1>Coach</h1>
    <section className="card"><p className="sub">Analiza tus últimos 7 días y te dice qué hacer mañana.</p>
      <p style={{ padding: "0 12px" }}><button className="btn" onClick={run} disabled={busy || !ready}>{busy ? "Analizando…" : "Analizar mi semana"}</button></p>
      {err && <p className="msg" role="alert">{err}</p>}
      {text && <div style={{ padding: "0 14px 10px", whiteSpace: "pre-wrap" }}>{text}{at && <p className="note">{new Date(at).toLocaleString("es-ES")}</p>}</div>}</section></main>;
}
