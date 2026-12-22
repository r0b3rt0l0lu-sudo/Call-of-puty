"use client";
import { useState } from "react";
import { apiFetch } from "@midia/ui/lib/api";
const BILLING = process.env.NEXT_PUBLIC_BILLING_ENABLED === "true";
// Debe coincidir con LIMITS de lib/guard.ts (valores por defecto).
const FREE = 10, PRO = 300;
const ROWS: [string, string, string][] = [
  ["Hábitos, tareas, rutinas, semana, calendario, rachas y exámenes", "✓", "✓"],
  ["Tus datos, exportar y modo oscuro", "✓", "✓"],
  ["Mensajes de IA al mes (Coach, plan de hoy, tutor, resumen, revisión semanal)", String(FREE), String(PRO)],
];
export default function Plan() {
  const [msg, setMsg] = useState("");
  const up = async () => { setMsg(""); const r = await apiFetch("/api/stripe/checkout", { method: "POST" }); const j = await r.json(); if (!r.ok) { setMsg(j.error); return; } location.href = j.url; };
  return <main><h1 className="hl">Plan</h1><p className="lb" style={{ margin: "0 4px 12px" }}>Todo lo básico es gratis para siempre. Pro es solo para quien usa mucho la IA.</p>
    <section className="panel sec"><table style={{ width: "100%", borderCollapse: "collapse" }}><caption className="ti" style={{ textAlign: "left", paddingBottom: 8 }}>Qué incluye cada plan</caption>
      <thead><tr className="lb"><th scope="col" style={{ textAlign: "left" }}>&nbsp;</th><th scope="col">Gratis</th><th scope="col">Pro</th></tr></thead>
      <tbody>{ROWS.map(([t, a, b]) => <tr key={t}><th scope="row" style={{ textAlign: "left", fontWeight: 500, padding: "8px 8px 8px 0" }}>{t}</th><td style={{ textAlign: "center" }}>{a}</td><td style={{ textAlign: "center", fontWeight: 700 }}>{b}</td></tr>)}</tbody></table></section>
    <section className="panel sec"><h2 className="ti">{BILLING ? "Pasarte a Pro" : "Pro llega pronto"}</h2><p className="lb" style={{ margin: "4px 0 12px" }}>{BILLING ? "Cancelas cuando quieras desde el portal de pago." : "Todavía no se cobra nada. Mientras tanto tienes los usos gratis de cada mes."}</p>
      <button className="b b-fill" disabled={!BILLING} onClick={up}>{BILLING ? "Pasarme a Pro" : "Aún no disponible"}</button>{msg && <p className="msg" role="alert">{msg}</p>}</section></main>;
}
