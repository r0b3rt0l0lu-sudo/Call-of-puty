"use client";
import { apiFetch } from "../lib/api";
import { useEffect, useState } from "react";
import { C, coachData, isoDate } from "@midia/core";
import Objeto3D from "../components/Objeto3D";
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
  return <main className="co">
    <header className="dh" style={{ alignItems: "center", gap: 12 }}><Objeto3D kind="bocadillo" level={1} size={44} /><div className="dh-t"><h1 className="hl" style={{ fontSize: 20 }}>Coach</h1><p className="lb">Lee tus hábitos y tus últimos 7 días</p></div></header>
    <div className="co-m" aria-live="polite">
      {at && <p className="lb" style={{ textAlign: "center" }}>{new Date(at).toLocaleString("es-ES", { weekday: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p>}
      <div className="msg ai">{text ? <span style={{ whiteSpace: "pre-wrap" }}>{text}</span> : "Hola. Puedo mirar tus últimos 7 días y decirte qué hacer mañana. Pídemelo cuando quieras."}</div>
      {busy && <div className="msg me">Analiza mi semana</div>}
      {busy && <div className="msg ai"><span className="dots"><i /><i /><i /></span></div>}
      {err && <div className="msg ai" role="alert" style={{ background: "var(--err-c)", color: "var(--err-tx)" }}>{err}</div>}
    </div>
    <div className="co-c"><button className="b b-out" style={{ minHeight: 40 }} onClick={run} disabled={busy || !ready}>{busy ? "Analizando…" : "Analizar mi semana"}</button></div>
  </main>;
}
