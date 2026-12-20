"use client";
import { C } from "@midia/core";
import MasList from "@midia/ui/components/MasList";
export default function Mas() {
  const L = [["/revision", "semana", "Revisión semanal"], ["/rachas", "rachas", "Rachas"], ["/historia", "historia", "Historia"], ["/examenes", "examenes", "Exámenes"], C.features?.tutor !== false && ["/tutor", "tutor", "Tutor de idiomas"], C.features?.resumen !== false && ["/resumen", "resumen", "Resumen de hoy"], ["/foco", "foco", "Foco (temporizador)"], ["/plan", "plan", "Plan y facturación"], ["/ajustes", "ajustes", "Ajustes"]].filter(Boolean) as string[][];
  return <MasList links={L} profile="Cuenta, datos y suscripción" />;
}
