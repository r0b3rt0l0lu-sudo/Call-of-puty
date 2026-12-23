"use client";
import { C, TABS_BASE, pantallas, ud } from "@midia/core";
import MasList from "@midia/ui/components/MasList";
/** Todo lo que no está en la barra inferior. */
export default function Mas() {
  const barra = C.tabs ?? TABS_BASE;
  return <MasList links={[...pantallas(C.features).filter(([h]) => !barra.includes(h)).map(([h, l]) => [h, l]), ["/tutoriales", "Tutoriales"], ["/medida", C.setup?.revisado ? "Puesta al día" : ud("Ritmia a su medida", "Ritmia a tu medida")], ["/personalizar", "Personalizar"], ["/plan", "Plan y facturación"], ["/ajustes", "Ajustes"]]} />;
}
