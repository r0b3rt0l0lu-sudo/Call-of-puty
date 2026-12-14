"use client";
import Link from "next/link";
import { C } from "@midia/core";
export default function Mas() {
  const L = [["/rachas", "🔥", "Rachas"], ["/historia", "📜", "Historia"], ["/examenes", "🎓", "Exámenes"], C.features?.tutor !== false && ["/tutor", "🗣️", "Tutor de idiomas"], C.features?.resumen !== false && ["/resumen", "📰", "Resumen de hoy"], ["/comunicacion", "💬", "Comunicación semanal"], ["/cuadrante", "🧭", "Cuadrante de tareas"], ["/plan", "⭐", "Plan y facturación"], ["/ajustes", "⚙️", "Ajustes"]].filter(Boolean) as string[][];
  return <main><h1>Más</h1><section className="card"><ul>{L.map(([h, i, l]) => <li key={h}><Link className="row" href={h} style={{ textDecoration: "none", color: "var(--ink)" }}><span aria-hidden style={{ fontSize: 22 }}>{i}</span><span className="label">{l}</span></Link></li>)}</ul></section></main>;
}
