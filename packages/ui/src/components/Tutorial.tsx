const T: [string, string][] = [
  ["Hoy: lo que haces cada día", "Hoy se divide en partes: Hábitos, Mañana, Tareas, Registro, Diario y Noche. Cada objeto de la fila de arriba se llena según lo que llevas hecho, y al abrir la app sales en la que toca a esa hora. Toca un hábito para sumar: el objeto se llena y, al completarlo, su plancha pasa a azul. La nota de arriba (0 a 10) sube con hábitos, tareas y preguntas. Los tres puntos marcan cuánto pesa ese hábito en la nota."],
  ["Hábitos con meta (vasos, minutos…)", "Si le pones una meta, cada toque suma una parte y el objeto se llena al llegar. Se cambia en «Editar», dentro de Hábitos."],
  ["Tareas, rutinas y diario", "«Añadir» crea una tarea del día. Las rutinas son listas de pasos para la mañana y la noche. El diario es para escribir cómo ha ido; la cara de ánimo cuenta para tus rachas."],
  ["Semana y Calendario", "Semana te enseña la nota de cada día y avisa si un hábito se te cae siempre el mismo día. Calendario se divide en Mes (estudio, entreno y planes de cada fecha), Estudio (horas y sesiones) y Revisión: la revisión semanal, con una parte para objetivos y hábitos, otra para comunicación y otra para estudio o trabajo."],
  ["Rachas y Foco", "Rachas cuenta los días seguidos que llegas a tu meta. Foco es un reloj de arena para estudiar o trabajar sin móvil: 15, 25 o 50 minutos."],
  ["Coach", "Un chat que conoce tus últimos días. Pregúntale qué mejorar o cómo organizar la semana. Tiene un límite mensual de mensajes."],
  ["Cambiar la app a tu gusto", "No hace falta configurarlo todo hoy: en Hoy irá saliendo un ajuste cada vez. Todos están en «Personalizar»: hábitos, horario, rutinas, qué partes ves en Hoy, qué hay en la barra de abajo y cómo te habla el Coach. También puedes sumar otro perfil al tuyo."],
  ["Tus datos", "«Exportar» descarga todo en un archivo. Nada se pierde si cambias de móvil: inicia sesión y estará ahí."],
];
/** Ayuda breve y plegable; cada entrada explica para qué sirve una parte de la app. */
export default function Tutorial() {
  return <><p className="lb">Tutorial</p><div className="group">{T.map(([t, d]) => <details key={t} className="ar" style={{ display: "block", padding: "8px 20px" }}><summary style={{ minHeight: 44, display: "flex", alignItems: "center", cursor: "pointer", fontWeight: 600, justifyContent: "space-between", gap: 8 }}>{t}<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }} aria-hidden><path d="m6 9 6 6 6-6" /></svg></summary><p className="lb" style={{ margin: "0 0 8px" }}>{d}</p></details>)}</div></>;
}
