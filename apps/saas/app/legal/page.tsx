import { BRAND } from "@midia/core";

export const metadata = { title: `Privacidad y condiciones · ${BRAND.name}` };
// El repositorio es público: quién responde de los datos se pone en el panel del alojamiento (LEGAL_*) y nunca en el código. Se lee al compilar: tras cambiarlo hay que volver a desplegar.
// Describe lo que la app hace de verdad. Si cambia para qué se usan los datos o quién los recibe, subir PERMISO_V.
const { LEGAL_RESPONSABLE: QUIEN, LEGAL_CORREO: CORREO, LEGAL_REGION: REGION, LEGAL_DIRECCION: DIRECCION, LEGAL_NIF: NIF } = process.env, CF = process.env.NEXT_PUBLIC_ALOJAMIENTO === "Cloudflare";
const F = ({ t, c }: { t: string; c: React.ReactNode }) => <li><b>{t}.</b> {c}</li>;
export default function Legal() {
  return <main>
    <h1>Privacidad y condiciones</h1>
    <p className="sub">En vigor desde el 25 de diciembre de 2026.</p>
    <h2>En resumen</h2>
    <ul>
      <li>Ritmia guarda lo que usted escribe para mostrárselo a usted. No vende datos, no hay publicidad y nadie los usa para crear perfiles comerciales.</li>
      <li>Parte de lo que escribe es delicado. Solo se guarda si lo permite, y puede cambiar de idea cuando quiera.</li>
      <li>La inteligencia artificial está aparte: sin su permiso no recibe nada.</li>
      <li>Puede descargar todo o borrarlo desde Ajustes, sin dar explicaciones.</li>
    </ul>

    <h2>Quién responde de sus datos</h2>
    <p>{QUIEN ?? "[PENDIENTE: responsable]"}{NIF && `, NIF ${NIF}`}{DIRECCION && `, ${DIRECCION}`}. Contacto para usuarios y autoridades, en español: {CORREO ? <a href={`mailto:${CORREO}`}>{CORREO}</a> : "[PENDIENTE: correo]"}.</p>

    <h2>Qué se guarda, para qué y con qué base legal</h2>
    <ul>
      <F t="Cuenta" c="Correo y contraseña cifrada, para que pueda entrar. Base: prestarle el servicio que pide (artículo 6.1.b del Reglamento General de Protección de Datos, RGPD)." />
      <F t="Registros" c="Hábitos, tareas, ánimo, sueño, diario, notas, horas, entrenos, pausas, tentaciones, objetivos, compromiso y firma simbólica, cuestionario y ajustes, para mostrarle su día y su evolución. Pueden revelar su salud y, según lo que escriba, su vida íntima, sus creencias o sus ideas. Base: su consentimiento explícito (artículos 6.1.a y 9.2.a del RGPD)." />
      <F t="Uso de la IA" c="Cuántas consultas hace al mes, para aplicar el límite. Base: prestarle el servicio. Las conversaciones con el Coach se guardan con sus registros, con la misma base que ellos." />
      <F t="Avisos" c="Si los activa, la dirección técnica de su dispositivo, las horas que elija y su zona horaria. Base: su consentimiento." />
      <F t="Permiso" c="La fecha y la versión del texto que aceptó, para poder demostrarlo. Base: una obligación legal (artículo 6.1.c)." />
      <F t="Seguridad" c="Las empresas que alojan Ritmia registran datos técnicos de las conexiones, como la dirección IP, para mantener el servicio y evitar abusos. Base: el interés legítimo en protegerlo (artículo 6.1.f)." />
    </ul>
    <p>Todo lo que escribe es voluntario. Sin el permiso para guardar sus registros la aplicación no puede funcionar, porque consiste en eso. Las notas y rachas son cuentas sencillas con sus propios datos: no se toma ninguna decisión automática que le afecte legalmente.</p>
    <p>Si en el diario habla de otras personas, evite dar su nombre completo o detalles delicados sobre ellas.</p>

    <h2>La inteligencia artificial</h2>
    <p>El Coach, los análisis y los planes, cuando están disponibles, los escribe Claude, una inteligencia artificial, no una persona. Solo si lo permite, y solo cuando pide algo, se envía lo necesario: según la función, sus últimos días con un extracto del diario, sus objetivos, el cuestionario y lo que haya escrito para el Coach. No se añaden su correo ni su contraseña, pero sí llegaría su nombre si usted lo escribe. Puede retirar este permiso en Ajustes y seguir usando el resto.</p>

    <h2>La aplicación de Android</h2>
    <ul>
      <F t="Bloqueo" c="Si lo activa, usa el servicio de accesibilidad de Android para saber qué pantalla está abierta en las aplicaciones que usted elige y, si tienen web, la dirección de la página abierta en el navegador. Sirve solo para cerrarlas en su horario. No lee mensajes ni contraseñas. Lo que ve no se guarda ni sale del móvil. Se apaga en los Ajustes de Android." />
      <F t="Widgets" c="La imagen que ve en la pantalla de inicio se guarda en el móvil. Quien vea su pantalla puede leerla: en Más, Widgets, puede ocultar los nombres de sus hábitos y su objetivo." />
    </ul>

    <h2>Quién más los recibe</h2>
    <p>Estas empresas trabajan para Ritmia con contrato y solo para prestar el servicio:</p>
    <ul>
      <F t="Supabase" c={<>Guarda la base de datos y las cuentas. Servidor situado en: {REGION ?? "[PENDIENTE: país del servidor]"}. <a href="https://supabase.com/legal/customer-resources/data-processing-addendum">Sus garantías</a>.</>} />
      <F t={CF ? "Cloudflare" : "Vercel"} c={<>Aloja la web y tramita las peticiones. <a href={CF ? "https://www.cloudflare.com/cloudflare-customer-dpa/" : "https://vercel.com/legal/dpa"}>Sus garantías</a>.</>} />
      <F t="Anthropic" c={<>Genera las respuestas de la IA, si la permite. Sus condiciones le prohíben entrenar modelos con estos datos. <a href="https://www.anthropic.com/legal/data-processing-addendum">Sus garantías</a>.</>} />
    </ul>
    <p>Y estas actúan por su cuenta, solo si usted usa la función:</p>
    <ul>
      <F t="Google, para entrar o ver su calendario" c="Si entra con su cuenta de Google, nos facilita su correo y los datos básicos de su perfil. Si conecta su calendario, se leen los actos del día para mostrárselos y no se guardan; el permiso queda en su navegador. Si pulsa el enlace para añadir un examen o un entreno a Google Calendar, Google recibe esa cita." />
      <F t="El servicio de su navegador" c="Si dicta con la voz, el navegador (Google en Chrome, Apple en Safari) convierte el audio en texto; a Ritmia solo le llega el texto. Los avisos también pasan por el servicio de su navegador, cifrados." />
    </ul>
    <p>También se entregarían a un juez o a una autoridad si la ley obligase a hacerlo.</p>
    <p>Algunas de estas empresas o sus proveedores pueden tratar datos fuera del Espacio Económico Europeo. Las que trabajan para Ritmia aplican en ese caso las cláusulas contractuales tipo de la Comisión Europea o, si procede, una decisión de adecuación. Puede pedir más información en el contacto de arriba.</p>

    <h2>Cuánto tiempo</h2>
    <ul>
      <li>La cuenta y los registros, mientras tenga la cuenta. Al borrarla se eliminan de inmediato de la base de datos; las copias de seguridad, si las hay, dejan de contenerlos cuando se renuevan.</li>
      <li>Los avisos, hasta que los desactive.</li>
      <li>Los datos técnicos de las conexiones, el plazo breve que fija cada empresa.</li>
      <li>Lo enviado a la IA, el tiempo limitado que fijan las condiciones de Anthropic, que es mayor si detecta un uso indebido o la ley lo exige.</li>
      <li>Los correos que nos escriba, mientras haga falta para atenderle y para demostrar que se hizo, tres años como mucho.</li>
    </ul>

    <h2>Sus derechos</h2>
    <p>En Ajustes puede descargar sus registros, retirar el permiso de la IA y borrar la cuenta, que retira también el permiso para guardar sus datos. Retirarlo no hace ilegal lo que se hizo antes con su permiso. Puede corregir lo que escribe en cualquier momento.</p>
    <p>También puede pedir acceso, rectificación, supresión, oposición, limitación o portabilidad en el contacto de arriba. Es gratis y se contesta en un mes, ampliable a tres en casos complejos, y en ese caso se le avisa. Si cree que no se ha atendido bien, puede reclamar ante la <a href="https://www.aepd.es">Agencia Española de Protección de Datos</a>.</p>

    <h2>Lo que se guarda en su dispositivo</h2>
    <p>Solo lo necesario para mantener la sesión, recordar sus preferencias y funcionar sin conexión, incluida una copia de sus registros que se borra al cerrar la sesión. No hay cookies de seguimiento ni de análisis. En un dispositivo compartido, cierre la sesión al terminar.</p>

    <h2>Seguridad</h2>
    <p>Las conexiones van cifradas y cada cuenta solo puede leer lo suyo. Ningún sistema es infalible: si hubiera una filtración que le pusiera en un riesgo alto, se le avisaría sin demora y con palabras claras. Quien administra Ritmia tiene acceso técnico a la base de datos y se compromete a no leer sus registros salvo que usted lo pida o la ley lo exija.</p>

    <h2>Condiciones de uso</h2>
    <ul>
      <li>Estas condiciones son el acuerdo entre usted y el responsable indicado arriba. {BRAND.name} es solo para mayores de 18 años. Si se sabe que una cuenta es de un menor, se cerrará y se borrarán sus datos, dando antes la posibilidad de descargarlos.</li>
      <li>Es una herramienta de organización personal. No es un producto sanitario, no diagnostica ni trata nada, y no ofrece consejo médico, psicológico ni financiero. No cambie un tratamiento por lo que lea aquí.</li>
      <li><b>Si está pensando en hacerse daño, llame al 024, gratis y a cualquier hora. En una emergencia, al 112.</b> Nadie revisa lo que escribe en {BRAND.name}: no lo use para pedir ayuda urgente.</li>
      <li>La IA puede equivocarse. Compruebe lo importante antes de fiarse.</li>
      <li>El Bloqueo es una ayuda y puede fallar, por ejemplo si cambian las otras aplicaciones. {BRAND.name} no tiene relación con Instagram, YouTube ni las demás aplicaciones que permite cerrar.</li>
      <li>Lo que escribe es suyo. Solo nos permite guardarlo y mostrárselo para prestar el servicio. El diseño y el programa de {BRAND.name} pertenecen a sus titulares.</li>
      <li>No la use para algo ilegal, para entrar en cuentas ajenas ni para dañar el servicio. En ese caso se puede suspender la cuenta; se le explicará el motivo, y puede responder al contacto de arriba para que lo revise una persona.</li>
      <li>Hoy es gratuita, con un límite mensual de consultas de IA. Si algún día hay un plan de pago, no se le cobrará nada sin que lo contrate.</li>
      <li>Se procura que funcione siempre, pero puede haber cortes. Descargue de vez en cuando una copia de sus registros. Nada de lo dicho aquí limita los derechos que la ley le da como consumidor ni la responsabilidad que no se puede excluir.</li>
      <li>Puede dejar de usarla y borrar la cuenta cuando quiera. Si el servicio va a cerrar, o si estas condiciones cambian de forma importante, se le avisará dentro de la aplicación o por correo con 30 días de antelación, salvo que la ley o la seguridad obliguen a actuar antes. Si cambia para qué se usan sus datos, se le pedirá permiso de nuevo.</li>
      <li>Se aplica la ley española, sin quitarle la protección de la ley del país donde viva. Los tribunales competentes son los que correspondan a su domicilio.</li>
    </ul>
  </main>;
}
