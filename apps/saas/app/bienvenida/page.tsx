import Link from "next/link";
import { BRAND } from "@midia/core";
import Demo from "./Demo";

export const metadata = { title: `${BRAND.name}: la nota de tu día`, description: "Una nota de 0 a 10 para cada día, rutinas que eliges tú y un estudio que vuelve sobre lo que fallas." };
// shortcut: textos y precio provisionales, hasta fijar nombre definitivo y plan de pago.
export default function Bienvenida() {
  return <div className="lp">
    <Demo />
    <section className="lp-body lp-facts" aria-label="Cómo funciona">
      <p>Cada hábito pesa lo que tú digas, de 1 a 3. Estudiar puede valer el triple que beber agua.</p>
      <p>Hasta las diez de la mañana puedes volver a ayer y corregirlo, con el motivo por escrito. Pasadas las diez, ayer se queda como fue.</p>
      <p>Los objetivos del día se escriben entre las seis y las ocho de la mañana. Después ya no.</p>
      <p>Si estudias, cada tema tiene sus propias preguntas. Fallas una y vuelve. La aciertas dos veces seguidas y se da por resuelta.</p>
      <p>Empiezas como estudiante, opositor, deportista, trabajador, desde el bienestar o en blanco, y cambias lo que no te sirva.</p>
      <p>Es gratis con un cupo mensual de IA. El plan de pago todavía no existe.</p>
      <Link className="lp-go" href="/acceso">Crear mi cuenta</Link>
      <p className="lp-foot"><Link href="/legal">Privacidad y términos</Link> · <Link href="/acceso">Ya tengo cuenta</Link></p>
    </section>
    <style>{CSS}</style>
  </div>;
}
const CSS = `
.lp{position:fixed;inset:0;overflow:auto;z-index:5;background:#0F0B14;color:#EFE9F2;font-size:18px;line-height:1.5}
.lp-demo{position:relative;min-height:100svh;display:grid;grid-template-columns:auto 1fr;overflow:hidden}
.lp-trails{position:absolute;inset:0;width:100%;height:100%}
.lp-trails path{fill:none;stroke:var(--c);stroke-linecap:round}
.lp-glow{stroke-width:14;opacity:.0;transition:opacity .6s}.lp-core{stroke-width:3;opacity:.12;transition:opacity .6s}
.lit .lp-glow{opacity:.55}.lit .lp-core{opacity:1}
.lp-num{position:relative;margin:0;padding:12px 0 12px 10px;font-weight:800;font-size:clamp(120px,40vw,230px);line-height:.8;letter-spacing:-.04em;writing-mode:vertical-rl;transform:rotate(180deg);font-variant-numeric:tabular-nums;text-shadow:0 0 40px rgba(240,122,30,.35);color:#FFF6EA;align-self:end}
.lp-body{position:relative;max-width:520px;padding:24px 20px 28px 12px;align-self:center}
.lp-lead{font-size:22px;line-height:1.25;margin:0 0 18px;font-weight:600;background:rgba(15,11,20,.78);padding:8px 10px;display:inline-block}
.lp-list{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.lp-list button{all:unset;box-sizing:border-box;width:100%;min-height:48px;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:0 14px;border-left:6px solid var(--c);background:rgba(15,11,20,.72);cursor:pointer;color:#EFE9F2;font-size:18px}
.lp-list button[aria-pressed=true]{background:color-mix(in srgb,var(--c) 28%,#0F0B14)}
.lp-list button:focus-visible,.lp-go:focus-visible{outline:3px solid #fff;outline-offset:2px}
.lp-list small{opacity:.85;font-size:14px;white-space:nowrap}
.lp-facts{max-width:560px;margin:0 auto;padding:40px 20px 72px}
.lp-facts p{margin:0 0 20px}
.lp-go{display:inline-flex;align-items:center;min-height:52px;padding:0 26px;background:#F2A516;color:#1A1208;font-weight:800;text-decoration:none;font-size:18px}
.lp-facts .lp-foot{margin-top:28px;font-size:15px;opacity:.85}.lp-foot a{color:inherit}
@media (prefers-reduced-motion:reduce){.lp-glow,.lp-core{transition:none}}
`;
