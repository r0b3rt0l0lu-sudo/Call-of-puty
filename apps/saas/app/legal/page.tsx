import { BRAND } from "@midia/core";

export const metadata = { title: `Privacidad y condiciones · ${BRAND.name}` };
// El repositorio es público: quién responde de los datos se pone en el panel del alojamiento (LEGAL_RESPONSABLE, LEGAL_CORREO) y nunca en el código. Se lee al compilar: tras cambiarlo hay que volver a desplegar.
// Describe lo que la app hace de verdad. Si cambia para qué se usan los datos o quién los recibe, subir PERMISO_V.
const QUIEN = process.env.LEGAL_RESPONSABLE, CORREO = process.env.LEGAL_CORREO, REGION = process.env.LEGAL_REGION, CF = process.env.NEXT_PUBLIC_ALOJAMIENTO === "Cloudflare";
const F = ({ t, c }: { t: string; c: React.ReactNode }) => <li><b>{t}.</b> {c}</li>;
export default function Legal() {
  return <main>
    <h1>Privacidad y condiciones</h1>
    <p className="sub">En vigor desde el 24 de diciembre de 2026.</p>
    <h2>Quién responde de sus datos</h2>
    <p>{QUIEN ?? "[PENDIENTE: responsable]"}. Contacto: {CORREO ? <a href={`mailto:${CORREO}`}>{CORREO}</a> : "[PENDIENTE: correo]"}.</p>
    <h2>Qué se guarda y para qué</h2>
    <ul>
      <F t="Cuenta" c="Correo y contraseña cifrada, para que pueda entrar. Base legal: prestarle el servicio que pide." />
      <F t="Registros" c="Hábitos, tareas, ánimo, diario, notas, horas, entrenos, objetivos, firma simbólica, cuestionario y ajustes, para mostrarle su día y su evolución. Parte de ello puede revelar su salud. Base legal: su permiso expreso." />
      <F t="Uso de la IA" c="Cuántas consultas hace al mes, para aplicar el límite. Las conversaciones con el Coach se guardan con sus registros." />
      <F t="Avisos" c="Si los activa, la dirección técnica de su dispositivo para enviárselos. Base legal: su permiso." />
    </ul>
    <p>Todo lo que escribe es voluntario. No se venden datos, no hay publicidad y no se toman decisiones automáticas que le afecten legalmente.</p>
    <h2>La inteligencia artificial</h2>
    <p>El Coach, los análisis y los planes los escribe Claude, una inteligencia artificial, no una persona. Solo si lo permite, y solo cuando pide algo, se envía lo necesario: según la función, sus últimos días con un extracto del diario, sus objetivos, el cuestionario y lo que haya escrito para el Coach. Nunca se envían su correo ni su contraseña. Puede retirar este permiso en Ajustes y seguir usando el resto.</p>
    <h2>Quién más los recibe</h2>
    <ul>
      <F t="Supabase" c={<>Guarda la base de datos y las cuentas. Servidor situado en: {REGION ?? "[PENDIENTE: país del servidor]"}. <a href="https://supabase.com/legal/dpa">Sus garantías</a>.</>} />
      <F t={CF ? "Cloudflare" : "Vercel"} c={<>Aloja la web y tramita las peticiones. <a href={CF ? "https://www.cloudflare.com/cloudflare-customer-dpa/" : "https://vercel.com/legal/dpa"}>Sus garantías</a>.</>} />
      <F t="Anthropic" c={<>Genera las respuestas de la IA, si la permite. Según sus condiciones no entrena sus modelos con estos datos. <a href="https://www.anthropic.com/legal/commercial-terms">Sus garantías</a>.</>} />
      <F t="El navegador" c="Si dicta con la voz, el servicio de su navegador (Google en Chrome, Apple en Safari) convierte el audio en texto. A Ritmia solo le llega el texto. Los avisos también pasan por el servicio de su navegador." />
      <F t="Google" c="Solo si entra con su cuenta de Google, que nos facilita su correo y los datos básicos de su perfil, o si conecta su calendario: se leen los actos del día para mostrárselos y no se guardan." />
    </ul>
    <p>Algunas de estas empresas pueden tratar datos fuera de Europa. En ese caso se aplican las cláusulas contractuales aprobadas por la Comisión Europea.</p>
    <h2>Cuánto tiempo</h2>
    <p>Mientras tenga la cuenta. Al borrarla se elimina todo de inmediato; las copias de seguridad del proveedor, si las hay, se renuevan solas y dejan de contenerlo en unos días. Anthropic puede conservar las consultas un tiempo limitado según sus condiciones.</p>
    <h2>Sus derechos</h2>
    <p>En Ajustes puede descargar sus registros, retirar el permiso de la IA y borrar la cuenta, que retira también el permiso para guardar sus datos. Puede corregir lo que escribe en cualquier momento. Para cualquier otra petición de acceso, rectificación, supresión, oposición, limitación o portabilidad, escriba al contacto de arriba. Si cree que no se ha atendido bien, puede reclamar ante la <a href="https://www.aepd.es">Agencia Española de Protección de Datos</a>.</p>
    <h2>Lo que se guarda en su dispositivo</h2>
    <p>Solo lo necesario para mantener la sesión, recordar sus preferencias y funcionar sin conexión. No hay cookies de seguimiento ni de análisis.</p>
    <h2>Condiciones de uso</h2>
    <ul>
      <li>{BRAND.name} es solo para mayores de 18 años.</li>
      <li>Es una herramienta de organización personal. No es un producto sanitario ni ofrece consejo médico, psicológico ni financiero. Ante un problema de salud, consulte a un profesional; en una emergencia, llame al 112.</li>
      <li>La IA puede equivocarse. Compruebe lo importante antes de fiarse.</li>
      <li>Hoy es gratuita, con un límite mensual de consultas de IA. Si algún día hay un plan de pago, no se le cobrará nada sin que lo contrate.</li>
      <li>Puede dejar de usarla y borrar la cuenta cuando quiera. Si el servicio va a cerrar o a cambiar de forma importante, se le avisará antes para que pueda descargar sus datos.</li>
      <li>Se aplica la ley española.</li>
    </ul>
  </main>;
}
