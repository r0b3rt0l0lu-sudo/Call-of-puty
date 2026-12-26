"use client";
import Cabecera from "@midia/ui/components/Cabecera";
import { ud } from "@midia/core";
import { useState } from "react";
import { Volver } from "@midia/ui/components/Camino";
import { apiFetch } from "@midia/ui/lib/api";
const BILLING = process.env.NEXT_PUBLIC_BILLING_ENABLED === "true";
// Debe coincidir con LIMITS de lib/guard.ts (valores por defecto).
const FREE = 10, PRO = 300;
const ROWS: [string, string, string][] = [
  ["Hábitos, tareas, rutinas, semana, calendario, rachas y exámenes", "Sí", "Sí"],
  ["Copia de los datos y modo oscuro", "Sí", "Sí"],
  ["Mensajes de IA al mes (Coach, planes, resumen y revisión semanal)", String(FREE), String(PRO)],
];
export default function Plan() {
  const [msg, setMsg] = useState("");
  const up = async () => { setMsg(""); const r = await apiFetch("/api/stripe/checkout", { method: "POST" }); const j = await r.json(); if (!r.ok) { setMsg(j.error); return; } location.href = j.url; };
  return <main><Cabecera><Volver href="/mas" a="Más" /><h1 className="hl" style={{ flex: 1 }}>Plan</h1></Cabecera><p className="lb">Lo esencial es gratuito para siempre. Pro es para quien hace un uso intensivo de la IA.</p>
    <section className="panel sec"><table style={{ width: "100%", borderCollapse: "collapse" }}><caption className="ti" style={{ textAlign: "left", paddingBottom: 8 }}>Qué incluye cada plan</caption>
      <thead><tr className="lb"><th scope="col" style={{ textAlign: "left" }}>&nbsp;</th><th scope="col">Gratuito</th><th scope="col">Pro</th></tr></thead>
      <tbody>{ROWS.map(([t, a, b]) => <tr key={t}><th scope="row" style={{ textAlign: "left", fontWeight: 500, padding: "8px 8px 8px 0" }}>{t}</th><td style={{ textAlign: "center" }}>{a}</td><td style={{ textAlign: "center", fontWeight: 700 }}>{b}</td></tr>)}</tbody></table></section>
    <section className="panel sec"><h2 className="ti">{BILLING ? "Plan Pro" : "Plan Pro, próximamente"}</h2><p className="lb" style={{ margin: "4px 0 12px" }}>{BILLING ? ud("Puede cancelar cuando desee desde el portal de pago.", "Cancelas cuando quieras desde el portal de pago.") : ud("Todavía no se cobra nada. Mientras tanto dispone de los usos gratuitos de cada mes.", "Todavía no se cobra nada. Mientras tanto tienes los usos gratis de cada mes.")}</p>
      {BILLING && <button className="b b-fill" onClick={up}>Contratar Pro</button>}{msg && <p className="msg" role="alert">{msg}</p>}</section></main>;
}
