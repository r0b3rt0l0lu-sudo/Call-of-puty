import Link from "next/link";
import { BRAND } from "@midia/core";
import Demo from "./Demo";

export const metadata = { title: `${BRAND.name}: la nota de tu día`, description: "Una nota de 0 a 10 para cada día, rutinas que eliges tú y un estudio que vuelve sobre lo que fallas." };
// shortcut: textos y precio provisionales, hasta fijar nombre definitivo y plan de pago.
export default function Bienvenida() {
  return <div className="lp">
    <Demo />
    <section className="lp-facts" aria-label="Cómo funciona">
      <p>Cada hábito pesa lo que tú digas, de 1 a 3. Estudiar puede valer el triple que beber agua.</p>
      <p>Hasta las diez de la mañana puedes volver a ayer y corregirlo, con el motivo por escrito. Pasadas las diez, ayer se queda como fue.</p>
      <p>Los objetivos del día se escriben entre las seis y las ocho de la mañana. Después ya no.</p>
      <p>Si estudias, cada tema tiene sus propias preguntas. Fallas una y vuelve. La aciertas dos veces seguidas y se da por resuelta.</p>
      <p>Empiezas como estudiante, opositor, deportista, trabajador, desde el bienestar o en blanco, y cambias lo que no te sirva.</p>
      <p>Es gratis con un cupo mensual de IA. El plan de pago todavía no existe.</p>
    </section>
    <style>{CSS}</style>
  </div>;
}
const CSS = `
.lp{position:fixed;inset:0;overflow:auto;z-index:5;background:linear-gradient(#00283A,#001F2E);color:#E6FCFF;font-size:18px;line-height:1.5}
.lp-demo{min-height:100svh;display:flex;flex-direction:column;align-items:center;text-align:center;padding:40px 20px 24px}
.lp h1{font-size:clamp(30px,8vw,48px);line-height:1.1;margin:0 0 12px;max-width:14em;font-weight:800}
.lp-sub{max-width:30em;margin:0 0 8px;color:#BFEFFF}
.lp-num{margin:0;font-weight:800;font-size:clamp(72px,22vw,120px);line-height:1;font-variant-numeric:tabular-nums;color:#E6FCFF;text-shadow:0 2px 0 #7BEFFF,0 5px 0 #007EA7,0 10px 22px rgba(0,194,255,.45)}
.lp-grid{list-style:none;margin:8px 0 20px;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:12px;max-width:420px;width:100%}
.lp-grid li{animation:lpf 5s ease-in-out infinite;animation-delay:var(--d)}
.lp-grid button{all:unset;box-sizing:border-box;width:100%;min-height:44px;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;font-size:14px;color:#E6FCFF;border-radius:20px;padding:6px}
.lp-grid button:focus-visible,.lp-go:focus-visible{outline:3px solid #fff;outline-offset:2px}
@keyframes lpf{50%{transform:translateY(-8px)}}
.lp-go{display:inline-flex;align-items:center;min-height:52px;padding:0 28px;border-radius:99px;background:linear-gradient(#7BEFFF,#00C2FF);color:#001F2E;font-weight:800;text-decoration:none;font-size:18px;box-shadow:0 8px 24px rgba(0,194,255,.4)}
.lp-foot{font-size:15px;opacity:.9}.lp-foot a{color:inherit}
.lp-facts{max-width:560px;margin:0 auto;padding:24px 20px 72px}.lp-facts p{margin:0 0 20px}
@media (prefers-reduced-motion:reduce){.lp-grid li{animation:none}}
`;
