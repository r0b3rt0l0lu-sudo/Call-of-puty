"use client";
import { useSyncExternalStore } from "react";
import { C, DIAS_LIGHT, TABS_BASE, TABS_LIGHT, diaLight, enLight, isoDate, pantallas, ud } from "@midia/core";
import MasList from "@midia/ui/components/MasList";
import { useAncho } from "@midia/ui/lib/ancho";
import { BLOQUEO, hayBloqueo, oyeBloqueo } from "../../lib/puente";
const QUE: Record<string, string> = { "/coach": "Consejos a partir de lo registrado", "/examenes": "Fechas y temas", "/tutor": "Palabras y ejercicios", "/foco": "Mide el tiempo efectivo", "/progreso": "La semana, el calendario y las rachas", "/crecimiento": "Hábitos, rutinas, técnicas y retos" };
/** Lo que no está en la barra, cómo aprender a usar la aplicación y los ajustes. */
export default function Mas() {
  const L = enLight(), ancho = useAncho(), bloqueo = useSyncExternalStore(oyeBloqueo, hayBloqueo, () => false), barra = L ? TABS_LIGHT : C.tabs ?? TABS_BASE;
  return <MasList grupos={[
    ["Herramientas", pantallas(C.features).filter(([h]) => !(ancho && !L) && !barra.includes(h)).map(([h, l]) => [h, l, QUE[h]])],
    ["Aprender y ajustar", [
      ["/tutoriales", L ? "Guía y tutoriales" : "Tutoriales", L ? `Día ${diaLight(C, isoDate(new Date()))} de ${DIAS_LIGHT}. Desde aquí se pasa a la versión total` : "Un vídeo breve por cada sección"],
      ...(L ? [] : [["/medida", C.setup?.revisado ? "Puesta al día" : ud("Ritmia a su medida", "Ritmia a tu medida"), "Preguntas de un toque que ajustan la aplicación"]]),
      ["/personalizar", "Personalizar", ud("Adapte la aplicación a su día", "Adapta la aplicación a tu día")],
      ["/widgets", "Widgets", "Ritmia en la pantalla de inicio de Android"],
      ...(bloqueo ? [[BLOQUEO, "Bloqueo", ud("Reels, Shorts y otras apps, en pausa a las horas que elija", "Reels, Shorts y otras apps, en pausa a las horas que elijas")]] : [])]],
    ["Cuenta", [...(C.compromiso ? [["/compromiso", "Mi compromiso", ud("Su objetivo y su firma", "Tu objetivo y tu firma")]] : []), ["/ajustes", "Ajustes", "Aspecto, avisos, datos y cuenta"], ["/plan", "Plan y facturación", "Qué incluye cada plan"]]]]} />;
}
