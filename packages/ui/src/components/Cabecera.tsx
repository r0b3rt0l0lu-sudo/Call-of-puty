"use client";
import { refracta } from "../lib/refraccion";
/** Cabecera de pantalla: barra de cristal que se queda arriba al bajar, con la flecha de vuelta, el título y las acciones siempre a mano. */
export default function Cabecera({ children }: { children: React.ReactNode }) {
  return <header ref={refracta} className="dh cristal">{children}</header>;
}
