"use client";
import Link from "next/link";
import { C } from "@midia/core";
import Icon3D from "@midia/ui/components/Icon3D";
export default function Mas() {
  const L = [["/rachas", "rachas", "Rachas"], ["/historia", "historia", "Historia"], ["/examenes", "examenes", "Exámenes"], C.features?.tutor !== false && ["/tutor", "tutor", "Tutor de idiomas"], C.features?.resumen !== false && ["/resumen", "resumen", "Resumen de hoy"], ["/foco", "foco", "Foco (temporizador)"], ["/plan", "plan", "Plan y facturación"], ["/ajustes", "ajustes", "Ajustes"]].filter(Boolean) as string[][];
  return <main><h1>Más</h1><section className="card"><ul>{L.map(([h, i, l]) => <li key={h}><Link className="row" href={h} style={{ textDecoration: "none", color: "var(--ink)" }}><Icon3D name={i} size={34} /><span className="label">{l}</span></Link></li>)}</ul></section></main>;
}
