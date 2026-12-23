"use client";
import { C } from "@midia/core";
import MasList from "@midia/ui/components/MasList";
export default function Mas() {
  const L = [["/revision", "calendario", "Revisión semanal"], ["/rachas", "llama", "Rachas"], ["/historia", "reloj", "Historia"], ["/examenes", "lapiz", "Exámenes"], C.features?.tutor !== false && ["/tutor", "bocadillo", "Tutor de idiomas"], C.features?.resumen !== false && ["/resumen", "libro", "Resumen de hoy"], ["/foco", "crono", "Foco"], ["/plan", "billete", "Plan y facturación"], ["/ajustes", "paleta", "Ajustes"]].filter(Boolean) as string[][];
  return <MasList links={L} />;
}
