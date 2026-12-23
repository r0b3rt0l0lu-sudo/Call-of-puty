const T: [string, string][] = [
  ["Hoy: el día a día", "Hoy se divide en partes: Hábitos, Mañana, Tareas, Registro, Diario y Noche. Cada objeto de la fila superior se llena según lo completado, y la app se abre en la parte que corresponde a esa hora. Un toque en un hábito suma: el objeto se llena y, al completarlo, su plancha pasa a azul. La nota de arriba (0 a 10) sube con hábitos, tareas y preguntas. Los tres puntos marcan cuánto pesa ese hábito en la nota."],
  ["Hábitos con meta (vasos, minutos…)", "Con una meta, cada toque suma una parte y el objeto se llena al alcanzarla. Se cambia en «Editar», dentro de Hábitos."],
  ["Tareas, rutinas y diario", "«Añadir» crea una tarea del día. Las rutinas son listas de pasos para la mañana y la noche. El diario es para escribir cómo ha ido; la cara de ánimo cuenta para las rachas."],
  ["Semana y Calendario", "Semana muestra la nota de cada día y avisa si un hábito falla siempre el mismo día. Calendario se divide en Mes (estudio, entrenamiento y planes de cada fecha), Estudio (horas y sesiones) y Revisión: la revisión semanal, con una parte para objetivos y hábitos, otra para comunicación y otra para estudio o trabajo."],
  ["Rachas y Foco", "Rachas cuenta los días seguidos en que se alcanza la meta. Foco es un reloj de arena para estudiar o trabajar sin móvil: 15, 25 o 50 minutos."],
  ["Coach", "Una conversación que tiene en cuenta los últimos días. Sirve para saber qué mejorar u organizar la semana. Responder a sus doce preguntas, en «Personalizar», afina mucho los consejos. Tiene un límite mensual de mensajes."],
  ["Personalizar la app", "No es necesario configurarlo todo el primer día: Hoy propone un ajuste cada vez. Todos están en «Personalizar»: hábitos, horario, rutinas, partes visibles en Hoy, barra inferior, idiomas, y el trato y el tono del Coach. También se puede sumar otro perfil."],
  ["Datos", "«Exportar» descarga todo en un archivo. Nada se pierde al cambiar de móvil: basta con iniciar sesión."],
];
/** Ayuda breve y plegable; cada entrada explica para qué sirve una parte de la app. */
export default function Tutorial() {
  return <><p className="lb">Tutorial</p><div className="group">{T.map(([t, d]) => <details key={t} className="ar" style={{ display: "block", padding: "8px 20px" }}><summary style={{ minHeight: 44, display: "flex", alignItems: "center", cursor: "pointer", fontWeight: 600, justifyContent: "space-between", gap: 8 }}>{t}<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }} aria-hidden><path d="m6 9 6 6 6-6" /></svg></summary><p className="lb" style={{ margin: "0 0 8px" }}>{d}</p></details>)}</div></>;
}
