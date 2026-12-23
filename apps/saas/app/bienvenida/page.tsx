import Link from "next/link";
import { BRAND } from "@midia/core";
import Demo from "./Demo";

export const metadata = { title: `${BRAND.name}: la nota de tu día`, description: "Una nota de 0 a 10 para cada día, rutinas que eliges tú y un estudio que vuelve sobre lo que fallas." };
// shortcut: textos y precio provisionales, hasta fijar nombre definitivo y plan de pago.
export default function Bienvenida() {
  return <main className="lp">
    <Demo />
    <section className="lp-facts" aria-label="Cómo funciona">
      <p>Cada hábito pesa lo que tú digas, de 1 a 3. Estudiar puede valer el triple que beber agua.</p>
      <p>Hasta las diez de la mañana puedes volver a ayer y corregirlo, con el motivo por escrito. Pasadas las diez, ayer se queda como fue.</p>
      <p>Los objetivos del día se escriben en la franja que elijas, de seis a ocho si no la cambias. Después ya no.</p>
      <p>Si estudias, cada tema tiene sus propias preguntas. Fallas una y vuelve. La aciertas dos veces seguidas y se da por resuelta.</p>
      <p>Eliges cómo es tu día (estudio, oposición, deporte, trabajo, bienestar, familia o en blanco) y entras. Luego puedes combinar perfiles y cambiarlo todo.</p>
      <p>Es gratis con un cupo mensual de IA. El plan de pago todavía no existe.</p>
    </section>
  </main>;
}
