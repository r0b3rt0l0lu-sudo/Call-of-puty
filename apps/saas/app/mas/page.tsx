"use client";
import { C, TABS_BASE, pantallas } from "@midia/core";
import MasList from "@midia/ui/components/MasList";
/** Todo lo que no está en la barra inferior. */
export default function Mas() {
  const barra = C.tabs ?? TABS_BASE;
  return <MasList links={[...pantallas(C.features).filter(([h]) => !barra.includes(h)).map(([h, l]) => [h, l]), ["/tutoriales", "Tutoriales"], ["/personalizar", "Personalizar"], ["/plan", "Plan y facturación"], ["/ajustes", "Ajustes"]]} />;
}
