import { BRAND } from "@midia/core";

export const metadata = { title: `Eliminar cuenta · ${BRAND.name}` };
// Google Play exige una URL web pública que explique cómo borrar la cuenta y los datos.
export default function EliminarCuenta() {
  return <main style={{ maxWidth: 680, margin: "0 auto", padding: 16, lineHeight: 1.55 }}>
    <h1>Eliminar tu cuenta y tus datos</h1>
    <ol>
      <li>Abre {BRAND.name} e inicia sesión.</li>
      <li>Ve a <b>Ajustes</b> → <b>Borrar mi cuenta y mis datos</b> y pulsa otra vez para confirmar.</li>
    </ol>
    <p>Se borran de inmediato tu cuenta y todo lo que guardaste (hábitos, tareas, diario, notas, ajustes). No conservamos copias de tu contenido. Antes puedes descargarlo en JSON desde Ajustes.</p>
    <p>Si ya no puedes entrar, escribe al contacto del responsable indicado en la <a href="/legal">política de privacidad</a> desde el correo de tu cuenta y la eliminaremos.</p>
  </main>;
}
