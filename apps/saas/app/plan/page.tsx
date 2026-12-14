"use client";
import { useState } from "react";
import { apiFetch } from "@midia/ui/lib/api";
const BILLING = process.env.NEXT_PUBLIC_BILLING_ENABLED === "true";
export default function Plan() {
  const [msg, setMsg] = useState("");
  const up = async () => { setMsg(""); const r = await apiFetch("/api/stripe/checkout", { method: "POST" }); const j = await r.json(); if (!r.ok) { setMsg(j.error); return; } location.href = j.url; };
  return <main><h1>Plan</h1>
    <section className="card"><h2>Gratis</h2><ul style={{ padding: "0 14px" }}><li>Hábitos, tareas, rutinas, semana, calendario, rachas y exámenes</li><li>Un puñado de usos de IA al mes</li></ul></section>
    <section className="card"><h2>Pro <small>(próximamente)</small></h2><ul style={{ padding: "0 14px" }}><li>Coach IA, plan de hoy, comunicación semanal, tutor de idiomas y resumen de hoy sin límite práctico</li></ul>
      <p style={{ padding: "0 12px" }}><button className="btn" disabled={!BILLING} onClick={up}>{BILLING ? "Pasarme a Pro" : "Aún no disponible"}</button></p>{msg && <p className="msg" role="alert">{msg}</p>}</section></main>;
}
