import Link from "next/link";
const L = [["/rachas", "🔥", "Rachas"], ["/historia", "📜", "Historia"], ["/examenes", "🎓", "Exámenes"], ["/aleman", "🇩🇪", "Alemán"], ["/resumen", "📰", "Resumen de hoy"], ["/comunicacion", "💬", "Comunicación semanal"], ["/cuadrante", "🧭", "Cuadrante de tareas"], ["/personaje", "🧑", "Personaje"], ["/ajustes", "⚙️", "Ajustes"]];
export default function Mas() {
  return <main><h1>Más</h1><section className="card"><ul>{L.map(([h, i, l]) => <li key={h}><Link className="row" href={h} style={{ textDecoration: "none", color: "var(--ink)" }}><span aria-hidden style={{ fontSize: 22 }}>{i}</span><span className="label">{l}</span></Link></li>)}</ul></section></main>;
}
