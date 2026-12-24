import { BRAND } from "@midia/core";

export const metadata = { title: `Privacidad y términos · ${BRAND.name}` };
// BORRADOR técnico: describe lo que la app hace de verdad. Debe revisarlo un abogado y rellenar el responsable antes de vender.
export default function Legal() {
  return <main>
    <h1>Privacidad y términos</h1>
    <p className="sub">Borrador pendiente de revisión legal. Responsable del tratamiento: [PENDIENTE: nombre, NIF y contacto].</p>
    <h2>Qué datos guardamos</h2>
    <p>Su correo y contraseña (gestionados por Supabase Auth) y lo que escribe en la app: hábitos, tareas, diario, notas, horas, ajustes y sus respuestas al cuestionario del Coach. No vendemos sus datos ni los usamos para publicidad.</p>
    <h2>Con quién se comparten</h2>
    <ul><li>Supabase: base de datos y autenticación.</li><li>Vercel: alojamiento de la web.</li><li>El navegador: si dicta con la voz, el audio lo convierte en texto el servicio del propio navegador (Google en Chrome, Apple en Safari). Ritmia no recibe ni guarda el audio, solo el texto.</li><li>Anthropic (Claude): solo cuando usa una función de IA; se envían el texto necesario para esa respuesta y lo que haya contado de usted en Personalizar, desde nuestro servidor, nunca con su contraseña.</li><li>Stripe: pagos, cuando se active el plan Pro. No vemos su tarjeta.</li></ul>
    <h2>Sus derechos</h2>
    <p>Puede exportar todos sus datos en JSON y borrar su cuenta con todos sus datos desde Ajustes. Para otras solicitudes (acceso, rectificación, oposición) escriba al contacto del responsable.</p>
    <h2>Cookies</h2>
    <p>Solo usamos almacenamiento técnico necesario para mantener su sesión y sus preferencias. No hay cookies de seguimiento.</p>
    <h2>Condiciones</h2>
    <p>{BRAND.name} es una herramienta de organización personal, no ofrece asesoramiento médico, psicológico ni financiero. Las respuestas de IA pueden contener errores. El plan gratuito tiene un límite mensual de uso de IA; el plan Pro, cuando exista, se podrá cancelar en cualquier momento.</p>
  </main>;
}
