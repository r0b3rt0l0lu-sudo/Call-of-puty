import Link from "next/link";
import { BRAND } from "@midia/core";
import Objeto3D from "@midia/ui/components/Objeto3D";
import Barra from "./Barra";
import Dia from "./Dia";
import Pruebe from "./Pruebe";

const description = "Ritmia convierte sus hábitos en una nota de 0 a 10. Usted decide cuáles cuentan y cuánto pesa cada uno.";
export const metadata = { title: `${BRAND.name}: póngale nota a su día`, description, openGraph: { title: `${BRAND.name}: póngale nota a su día`, description, locale: "es_ES", type: "website" } };
// shortcut: precio provisional, hasta que exista el plan de pago.
export default function Bienvenida() {
  return <main className="lp">
    <Barra />
    <section className="lp-h">
      <Objeto3D kind="sol" level={1} size={210} />
      <h1>Póngale nota a su día</h1>
      <div><p>{BRAND.name} convierte sus hábitos en una cifra de 0 a 10. Usted decide cuáles cuentan y cuánto pesa cada uno.</p>
        <Link className="lp-go" href="/acceso?alta=1">Crear mi cuenta</Link>
        <p className="lp-m">Es gratis. Basta un correo y una contraseña.</p></div>
    </section>
    <Dia />
    <Pruebe />
    <section className="lp-r" aria-label="Cómo le acompaña">
      <article><div><h2>El pasado no se retoca</h2><p>Puede corregir el día de ayer hasta las diez de la mañana, dejando escrito el motivo. Después queda como fue, y por eso la media de su mes es de fiar.</p></div><Objeto3D kind="calendario" level={1} size={150} /></article>
      <article><div><h2>El Coach ya ha leído su semana</h2><p>Antes de responder consulta sus últimos siete días. Doce preguntas opcionales, de un toque cada una, le explican cómo vive usted y qué temas prefiere no tratar.</p></div><Objeto3D kind="bocadillo" level={1} size={150} /></article>
      <article><div><h2>Sus datos se van con usted</h2><p>Puede descargarlos completos o borrar la cuenta desde Ajustes. No hay publicidad ni cookies de seguimiento.</p></div><Objeto3D kind="maleta" level={1} size={150} /></article>
    </section>
    <section className="lp-f">
      <h2>Mañana la nota vuelve a 0,0</h2>
      <div><p>Elija su tipo de día y empiece por ahí. Los hábitos, los pesos y la meta se pueden cambiar cuando quiera.</p>
        <Link className="lp-go" href="/acceso?alta=1">Crear mi cuenta</Link>
        <Link className="lp-ya" href="/acceso">Ya tengo cuenta</Link>
        <p className="lp-m">Gratis, con un cupo mensual de consultas de IA. El plan de pago todavía no existe. Al continuar acepta las <Link href="/legal">condiciones y la política de privacidad</Link>.</p></div>
    </section>
  </main>;
}
