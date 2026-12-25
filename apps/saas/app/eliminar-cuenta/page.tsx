import { BRAND } from "@midia/core";

export const metadata = { title: `Eliminar cuenta · ${BRAND.name}` };
// Google Play exige una URL web pública que explique cómo borrar la cuenta y los datos.
export default function EliminarCuenta() {
  return <main>
    <h1>Eliminar su cuenta y sus datos</h1>
    <ol>
      <li>Abra {BRAND.name} e inicie sesión.</li>
      <li>Vaya a <b>Ajustes</b> y luego <b>Borrar mi cuenta y mis datos</b> y pulse de nuevo para confirmar.</li>
    </ol>
    <p>Se borran de inmediato su cuenta y todo lo que guardó (hábitos, tareas, diario, notas, ajustes). Las copias de seguridad del proveedor, si las hay, se renuevan solas y dejan de contenerlo en unos días. Antes puede descargarlo en JSON desde Ajustes.</p>
    <p>Si ya no puede entrar, escriba al contacto del responsable indicado en la <a href="/legal">política de privacidad</a> desde el correo de su cuenta y la eliminaremos.</p>
  </main>;
}
