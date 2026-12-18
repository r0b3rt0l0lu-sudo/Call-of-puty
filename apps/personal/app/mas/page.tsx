import Link from "next/link";
import Icon3D from "@midia/ui/components/Icon3D";
const L = [["/rachas", "rachas", "Rachas"], ["/historia", "historia", "Historia"], ["/examenes", "examenes", "Exámenes"], ["/aleman", "tutor", "Alemán"], ["/resumen", "resumen", "Resumen de hoy"], ["/comunicacion", "coach", "Comunicación semanal"], ["/cuadrante", "semana", "Cuadrante de tareas"], ["/foco", "foco", "Foco (temporizador)"], ["/personaje", "hoy", "Personaje"], ["/ajustes", "ajustes", "Ajustes"]];
export default function Mas() {
  return <main><h1>Más</h1><section className="card"><ul>{L.map(([h, i, l]) => <li key={h}><Link className="row" href={h} style={{ textDecoration: "none", color: "var(--ink)" }}><Icon3D name={i} size={34} /><span className="label">{l}</span></Link></li>)}</ul></section></main>;
}
