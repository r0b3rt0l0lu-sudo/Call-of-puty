import Link from "next/link";
import { BRAND } from "@midia/core";
import Demo from "./Demo";

export const metadata = { title: `${BRAND.name}: la nota de su día`, description: "Una nota de 0 a 10 para cada día, rutinas a su medida y un estudio que insiste en lo que falla." };
// shortcut: textos y precio provisionales, hasta fijar nombre definitivo y plan de pago.
export default function Bienvenida() {
  return <main className="lp">
    <Demo />
    <section className="lp-facts" aria-label="Cómo funciona">
      <p>Cada hábito pesa lo que usted decida, de 1 a 3. Estudiar puede valer el triple que beber agua.</p>
      <p>Hasta las diez de la mañana puede volver a ayer y corregirlo, con el motivo por escrito. Pasadas las diez, ayer se queda como fue.</p>
      <p>Los objetivos del día se escriben en la franja que elija, de seis a ocho si no la cambia. Después ya no.</p>
      <p>Si estudia, cada tema tiene sus propias preguntas. La que falla vuelve a aparecer; con dos aciertos seguidos se da por resuelta.</p>
      <p>Elija cómo es su día (estudio, oposición, deporte, trabajo, bienestar, familia o en blanco) y empiece. Después puede combinar perfiles y cambiarlo todo.</p>
      <p>Es gratis con un cupo mensual de IA. El plan de pago todavía no existe.</p>
    </section>
  </main>;
}
