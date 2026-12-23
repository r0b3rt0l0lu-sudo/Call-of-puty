"use client";
import { useState } from "react";
import Link from "next/link";
import Objeto3D from "@midia/ui/components/Objeto3D";

// Objetos de la demo: cada uno pesa lo que en la app (1 a 3); la nota usa la misma proporción puntos / máximo.
const H = [
  { id: "agua", k: "vaso", t: "Beber agua", w: 1 }, { id: "ejercicio", k: "pesa", t: "Ejercicio", w: 3 }, { id: "estudio", k: "reloj", t: "Estudiar", w: 3 },
  { id: "lectura", k: "libro", t: "Leer", w: 2 }, { id: "cuidado", k: "hoja", t: "Cuidado personal", w: 1 }, { id: "sueno", k: "luna", t: "Dormir bien", w: 2 },
];
export default function Demo() {
  const [on, setOn] = useState<string[]>(["agua", "estudio"]);
  const all = H.reduce((a, h) => a + h.w, 0), pts = H.filter((h) => on.includes(h.id)).reduce((a, h) => a + h.w, 0), nota = (Math.round((pts / all) * 100) / 10).toLocaleString("es-ES", { minimumFractionDigits: 1 });
  const toggle = (id: string) => setOn((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return <section>
    <ul className="hgrid tres">{H.map((h) => { const si = on.includes(h.id); return <li key={h.id} className={"hcell" + (si ? " on" : "")}>
      <button type="button" className="hobj" aria-pressed={on.includes(h.id)} aria-label={`${h.t}: ${on.includes(h.id) ? "hecho" : "pendiente"}`} onClick={() => toggle(h.id)}><Objeto3D kind={h.k} level={si ? 1 : 0.12} size={96} inv={si} /><b>{h.t}</b></button>
      <span className={"sw" + (si ? " on" : "")} style={{ ["--p" as string]: si ? 1 : 0 }} aria-hidden><i /></span></li>; })}</ul>
    <div>
      <p className="lp-br">Ritmia</p>
      <h1>Cada hábito se llena al cumplirlo</h1>
      <p className="lp-sub">Sume vasos, minutos o sesiones con un toque en el objeto. Al final del día obtendrá una nota de 0 a 10.</p>
      <p className="lp-num" role="status" aria-label={`Nota de la demo: ${nota}`}>Pruebe a tocar un hábito <b>{nota}</b></p>
      <Link className="lp-go" href="/acceso?alta=1">Crear mi cuenta</Link>
      <p><Link className="lp-ya" href="/acceso">Ya tengo cuenta</Link></p>
      <p className="lp-foot">Al continuar acepta las <Link href="/legal">condiciones</Link> y la <Link href="/legal">política de privacidad</Link>.</p>
    </div>
  </section>;
}
