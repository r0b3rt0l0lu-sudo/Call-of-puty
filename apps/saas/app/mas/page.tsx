"use client";
import { C, DIAS_LIGHT, EN_PROGRESO, TABS_BASE, TABS_LIGHT, diaLight, enLight, isoDate, pantallas, ud } from "@midia/core";
import MasList from "@midia/ui/components/MasList";
const QUE: Record<string, string> = { "/coach": "Consejos a partir de lo registrado", "/examenes": "Fechas y temas", "/tutor": "Palabras y ejercicios", "/foco": "Mide el tiempo efectivo", "/semana": "Notas y objetivos de la semana", "/calendario": "Lo registrado cada día", "/calendario?p=revision": "Balance de la semana, con calma", "/progreso": "Días seguidos de cada hábito", "/crecimiento": "Hábitos, rutinas, técnicas y retos" };
/** Todo lo que no está en la barra inferior. */
export default function Mas() {
  const mio = C.compromiso ? [["/compromiso", "Mi compromiso", ud("Su objetivo y su firma", "Tu objetivo y tu firma")]] : [], cuenta = [["/personalizar", "Personalizar", ud("Adapte la aplicación a su día", "Adapta la aplicación a tu día")], ["/widgets", "Widgets", "Ritmia en la pantalla de inicio de Android"], ["/ajustes", "Ajustes", "Aspecto, avisos, datos y cuenta"], ["/plan", "Plan y facturación", "Qué incluye cada plan"]];
  if (enLight()) return <MasList titulos={["", "Cuenta"]} links={[...pantallas(C.features).filter(([h]) => ![...TABS_LIGHT, ...EN_PROGRESO].includes(h)).map(([h, l]) => [h, l, QUE[h]]), ...mio, ["/tutoriales", "Guía y tutoriales", `Día ${diaLight(C, isoDate(new Date()))} de ${DIAS_LIGHT}. Desde aquí se pasa a la versión total`], ...cuenta]} />;
  const barra = C.tabs ?? TABS_BASE;
  return <MasList titulos={["Seguimiento", "Cuenta"]} links={[...pantallas(C.features).filter(([h]) => !barra.includes(h)).map(([h, l]) => [h, l, QUE[h]]), ...mio, ["/tutoriales", "Tutoriales", "Un vídeo breve por cada sección"], ["/medida", C.setup?.revisado ? "Puesta al día" : ud("Ritmia a su medida", "Ritmia a tu medida"), "Preguntas de un toque que ajustan la aplicación"], ...cuenta]} />;
}
