import { BRAND } from "@midia/core";

export const metadata = { title: `Privacidad y términos · ${BRAND.name}` };
// BORRADOR técnico: describe lo que la app hace de verdad. Debe revisarlo un abogado y rellenar el responsable antes de vender.
export default function Legal() {
  return <main style={{ maxWidth: 680, margin: "0 auto", padding: 16, lineHeight: 1.55 }}>
    <h1>Privacidad y términos</h1>
    <p className="sub">Borrador pendiente de revisión legal. Responsable del tratamiento: [PENDIENTE: nombre, NIF y contacto].</p>
    <h2>Qué datos guardamos</h2>
    <p>Tu correo y contraseña (gestionados por Supabase Auth) y lo que escribes en la app: hábitos, tareas, diario, notas, horas y ajustes. No vendemos tus datos ni los usamos para publicidad.</p>
    <h2>Con quién se comparten</h2>
    <ul><li>Supabase: base de datos y autenticación.</li><li>Vercel: alojamiento de la web.</li><li>Anthropic (Claude): solo cuando usas una función de IA; se envía el texto necesario para esa respuesta, desde nuestro servidor, nunca con tu clave.</li><li>Stripe: pagos, cuando se active el plan Pro. No vemos tu tarjeta.</li></ul>
    <p>Si creas un enlace para compartir tu rejilla, quien lo tenga verá los nombres de tus hábitos y si los cumpliste en los últimos 7 días, hasta que dejes de compartir.</p>
    <h2>Tus derechos</h2>
    <p>Puedes exportar todos tus datos en JSON y borrar tu cuenta con todos sus datos desde Ajustes. Para otras solicitudes (acceso, rectificación, oposición) escribe al contacto del responsable.</p>
    <h2>Cookies</h2>
    <p>Solo usamos almacenamiento técnico necesario para mantener tu sesión y tus preferencias. No hay cookies de seguimiento.</p>
    <h2>Condiciones</h2>
    <p>{BRAND.name} es una herramienta de organización personal, no ofrece asesoramiento médico, psicológico ni financiero. Las respuestas de IA pueden contener errores. El plan gratuito tiene un límite mensual de uso de IA; el plan Pro, cuando exista, se podrá cancelar en cualquier momento.</p>
  </main>;
}
