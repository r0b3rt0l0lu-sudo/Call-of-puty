"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// El 3D se carga aparte y solo si el equipo puede con él; si no, quedan las estelas 2D de siempre.
const Trails3D = dynamic(() => import("./Trails3D"), { ssr: false });
const can3d = () => { try { return !matchMedia("(prefers-reduced-motion: reduce)").matches && (navigator.hardwareConcurrency ?? 4) > 2 && !!document.createElement("canvas").getContext("webgl"); } catch { return false; } };

// Exposición larga: cada hábito hecho deja su estela. La nota usa la misma fórmula de la app (puntos / máximo, con un decimal).
const H: { id: string; t: string; w: number; c: string; d: string }[] = [
  { id: "estudio", t: "Estudiar", w: 3, c: "#E8442E", d: "M-20 520 C 60 300, 160 380, 240 120 S 380 -20, 430 20" },
  { id: "entreno", t: "Entrenar", w: 3, c: "#F2A516", d: "M-20 560 C 100 420, 120 200, 280 160 S 400 60, 430 80" },
  { id: "lectura", t: "Leer", w: 2, c: "#B05CA8", d: "M-20 480 C 120 520, 200 300, 300 280 S 380 200, 430 140" },
  { id: "agua", t: "Beber agua", w: 1, c: "#7ED957", d: "M-20 600 C 160 560, 260 420, 340 360 S 400 300, 430 260" },
  { id: "cuidado", t: "Cuidado personal", w: 1, c: "#FF9E7A", d: "M-20 440 C 80 400, 220 460, 300 400 S 400 380, 430 340" },
];
export default function Demo() {
  const [on, setOn] = useState<string[]>(["estudio", "agua"]), [d3, setD3] = useState(false);
  useEffect(() => setD3(can3d()), []);
  const all = H.reduce((a, h) => a + h.w, 0), pts = H.filter((h) => on.includes(h.id)).reduce((a, h) => a + h.w, 0), nota = Math.round((pts / all) * 100) / 10;
  const toggle = (id: string) => setOn((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return <div className="lp-demo">
    {d3 && <Trails3D trails={H.map((h) => ({ id: h.id, c: h.c }))} on={on} />}
    {!d3 && <svg className="lp-trails" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs><filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" /></filter></defs>
      {H.map((h) => { const lit = on.includes(h.id); return <g key={h.id} className={lit ? "lit" : ""} style={{ ["--c" as string]: h.c }}>
        <path d={h.d} className="lp-glow" filter="url(#glow)" /><path d={h.d} className="lp-core" /></g>; })}
    </svg>}
    <p className="lp-num" role="status" aria-label={`Nota de hoy: ${nota.toLocaleString("es-ES", { minimumFractionDigits: 1 })}`}>{nota.toLocaleString("es-ES", { minimumFractionDigits: 1 })}</p>
    <div className="lp-body">
      <p className="lp-lead">Marca lo que has hecho hoy y mira cómo se mueve la nota.</p>
      <ul className="lp-list">{H.map((h) => <li key={h.id}><button type="button" aria-pressed={on.includes(h.id)} onClick={() => toggle(h.id)} style={{ ["--c" as string]: h.c }}><span>{h.t}</span><small>pesa {h.w}</small></button></li>)}</ul>
    </div>
  </div>;
}
