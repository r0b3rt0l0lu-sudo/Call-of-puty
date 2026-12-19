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
.lp{position:fixed;inset:0;overflow:auto;z-index:5;background:radial-gradient(120% 55% at 105% -5%,rgba(0,126,167,.45),rgba(0,126,167,0) 60%),radial-gradient(90% 45% at -10% 105%,rgba(0,194,255,.16),rgba(0,194,255,0) 62%),linear-gradient(180deg,#00283A,#001F2E 55%,#00141F);color:#E6FCFF;font:400 16px/1.5 var(--font-rf),Roboto,system-ui,sans-serif}
.lp-demo{min-height:100svh;display:flex;flex-direction:column;justify-content:space-between;padding:36px 24px 28px;max-width:520px;margin:0 auto}
.lp-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:28px 12px;justify-items:center}
.lp-grid li{animation:lpf 5s ease-in-out infinite;animation-delay:var(--d)}
.lp-grid button{all:unset;box-sizing:border-box;min-width:44px;min-height:44px;cursor:pointer;border-radius:20px;padding:4px}
.lp-grid button:focus-visible,.lp-go:focus-visible,.lp a:focus-visible{outline:3px solid #7BEFFF;outline-offset:3px}
@keyframes lpf{50%{transform:translateY(-8px)}}
.lp-br{margin:0 0 6px;color:#7BEFFF;font-weight:700}
.lp h1{font:800 clamp(34px,9vw,44px)/1.08 var(--font-rf),Roboto,sans-serif;font-variation-settings:"wdth" 112;letter-spacing:-.02em;margin:0 0 14px}
.lp-sub{margin:0 0 14px;color:#BFEFFF;font-size:17px}
.lp-num{margin:0 0 18px;color:#9ED8E6;font-size:14px}.lp-num b{color:#E6FCFF}
.lp-go{display:flex;align-items:center;justify-content:center;min-height:56px;border-radius:28px;background:linear-gradient(180deg,#7BEFFF,#00C2FF 60%,#00A8E0);color:#001F2E;font-weight:700;text-decoration:none;font-size:17px;box-shadow:0 1px 0 rgba(255,255,255,.4) inset,0 -2px 0 rgba(0,0,0,.18) inset,0 10px 22px -6px rgba(0,194,255,.5)}
.lp-ya{display:inline-flex;align-items:center;min-height:48px;margin-top:10px;color:#7BEFFF;font-weight:600;text-decoration:none}
.lp-foot{font-size:14px;text-align:center;color:#BFEFFF;margin:10px 0 0}.lp-foot a{color:#7BEFFF}
.lp-facts{max-width:520px;margin:0 auto;padding:12px 24px 72px}.lp-facts p{margin:0 0 20px}
@media (prefers-reduced-motion:reduce){.lp-grid li{animation:none}}
`;
