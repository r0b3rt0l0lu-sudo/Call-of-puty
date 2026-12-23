"use client";
import { C, EN_PROGRESO, TABS_BASE, pantallas, ud } from "@midia/core";
import MasList from "@midia/ui/components/MasList";
const QUE: Record<string, string> = { "/progreso": "La semana, el calendario y las rachas", "/crecimiento": "Hábitos y rutinas para elegir", "/coach": "Consejos a partir de lo registrado", "/examenes": "Fechas y temas", "/tutor": "Palabras y ejercicios", "/foco": "Mide el tiempo efectivo" };
/** Lo que no está en la barra inferior ni se abre desde Progreso. */
export default function Mas() {
  const barra = C.tabs ?? TABS_BASE;
  return <MasList links={[...pantallas(C.features).filter(([h]) => !barra.includes(h) && !EN_PROGRESO.includes(h)).map(([h, l]) => [h, l, QUE[h]]), ["/personalizar", "Personalizar", ud("Adapte la aplicación a su día", "Adapta la aplicación a tu día")], ["/tutoriales", "Tutoriales", "Vídeos de menos de un minuto"], ["/ajustes", "Ajustes", "Aspecto, avisos, datos y cuenta"], ["/plan", "Plan y facturación"]]} />;
}
