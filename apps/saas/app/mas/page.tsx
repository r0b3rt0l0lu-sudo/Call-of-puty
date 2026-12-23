"use client";
import { C } from "@midia/core";
import MasList from "@midia/ui/components/MasList";
export default function Mas() {
  const L = [["/calendario?p=revision", "Revisión semanal"], ["/rachas", "Rachas"], ["/historia", "Historia"], ["/examenes", "Exámenes"], C.features?.tutor !== false && ["/tutor", "Tutor de idiomas"], C.features?.resumen !== false && ["/resumen", "Resumen de hoy"], ["/foco", "Foco"], ["/plan", "Plan y facturación"], ["/ajustes", "Ajustes"]].filter(Boolean) as string[][];
  return <MasList links={L} />;
}
