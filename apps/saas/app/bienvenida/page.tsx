import Link from "next/link";
import { BRAND, PROFILES } from "@midia/core";

export const metadata = { title: `${BRAND.name}: tu día, tus hábitos, tu ritmo`, description: "Nota diaria de 0 a 10, rutinas de mañana y noche, estudio con IA que aprende de tus fallos y hábitos a tu medida." };
const FEATURES: [string, string, string][] = [
  ["📊", "Una nota cada día", "Hábitos con peso, preguntas de sí o no y tu ánimo se resumen en una nota de 0 a 10. Ves la tendencia, no solo casillas."],
  ["🌅", "Rutinas a tu medida", "Mañana y noche con los pasos que tú elijas, más los que te inventes. Sin rutinas ajenas."],
  ["🧠", "Estudio que aprende de ti", "Practica cada tema con preguntas centradas en tus lagunas. Cada acierto y cada fallo ajustan la siguiente tanda."],
  ["🌱", "Indicadores que se mueven", "Planta, escudo, pesa, hucha, luna y batería: tu progreso a la vista, con animaciones suaves."],
  ["🔒", "Tus datos, tuyos", "Exporta todo en JSON y borra tu cuenta cuando quieras. Sin publicidad ni venta de datos."],
  ["📱", "En tu móvil", "Se instala como app desde el navegador y funciona con tema claro u oscuro."],
];
// Página pública de presentación. shortcut: textos y precio provisionales, sustituir por los definitivos al fijar nombre y plan Pro.
export default function Bienvenida() {
  return <main style={{ maxWidth: 760, margin: "0 auto", padding: "24px 16px 96px" }}>
    <header style={{ textAlign: "center", padding: "32px 0 16px" }}>
      <p className="sub" style={{ letterSpacing: ".08em", textTransform: "uppercase" }}>{BRAND.name}</p>
      <h1 style={{ fontSize: "clamp(32px, 8vw, 52px)", lineHeight: 1.1, margin: "8px 0 12px" }}>Tu día tiene nota.<br />Hazla subir.</h1>
      <p style={{ fontSize: 18, maxWidth: 520, margin: "0 auto 20px" }}>Hábitos, rutinas y estudio en un solo sitio, con una IA que te conoce y no te agobia.</p>
      <Link className="btn" href="/acceso" style={{ display: "inline-flex", alignItems: "center", minHeight: 48, padding: "0 24px", textDecoration: "none", fontWeight: 700 }}>Empezar gratis</Link>
    </header>
    <section aria-labelledby="f" className="card" style={{ padding: 16 }}><h2 id="f">Qué hace distinto</h2>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))" }}>
        {FEATURES.map(([e, t, d]) => <li key={t}><h3 style={{ margin: "0 0 4px" }}><span aria-hidden>{e} </span>{t}</h3><p style={{ margin: 0 }}>{d}</p></li>)}</ul></section>
    <section aria-labelledby="p" className="card" style={{ padding: 16, marginTop: 14 }}><h2 id="p">Empieza con tu perfil</h2>
      <p className="sub">Elige un punto de partida y cámbialo todo después.</p>
      <ul style={{ display: "flex", flexWrap: "wrap", gap: 8, listStyle: "none", margin: 0, padding: 0 }}>{PROFILES.map((p) => <li key={p.id} className="pill" style={{ padding: "8px 14px" }}>{p.emoji} {p.name}</li>)}</ul></section>
    <section aria-labelledby="pr" className="card" style={{ padding: 16, marginTop: 14 }}><h2 id="pr">Gratis para empezar</h2>
      <p>Hábitos, rutinas, notas y exámenes sin coste, con un cupo mensual de IA. El plan Pro (próximamente) amplía la IA y añade extras.</p></section>
    <footer style={{ textAlign: "center", marginTop: 24 }} className="sub"><Link href="/legal">Privacidad y términos</Link> · <Link href="/acceso">Entrar</Link></footer>
  </main>;
}
