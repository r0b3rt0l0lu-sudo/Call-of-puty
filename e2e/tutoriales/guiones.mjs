// Guion de cada tutorial. `t` se oye y se lee; `a` es lo que ocurre en la app mientras tanto (ver escena.mjs).
// Al cambiar una pantalla: corregir aquí y volver a grabar con grabar.mjs.
const b = (n) => `role=button[name=/${n}/]`, fila = (n) => `.fila:has-text("${n}")`, vuelve = (n) => `role=link[name="Volver a ${n}"]`, pest = (n) => `.tabs a:has-text("${n}")`;
const si = { ayuda: "si", amable: "si", agobio: "si", momento: "si" };
const TODAS = { tutor: true, horas: true, examenes: true, comunicacion: true, crono: false };

export const GUIONES = [
  { id: "hoy", t: "La pantalla Hoy", o: "diana", ruta: "/", hora: "16:20", datos: { hoy: { water: 5, answers: si, tasks: [{ text: "Enviar el informe", done: true, imp: 3 }, { text: "Llamar a Marta", done: false, imp: 1 }] } }, lineas: [
    { t: "Hoy es el centro de Ritmia. Arriba se lee qué queda por hacer y la nota del día, de cero a diez." },
    { t: "Un toque completa un hábito: el objeto se llena, el fondo pasa a azul y la nota sube.", a: async (x) => { await x.baja(b("^Trabajo profundo:"), 190); await x.toca(b("^Trabajo profundo:")); await x.toca(b("^Lectura:")); } },
    { t: "Algunos tienen una meta. Al beber agua, cada toque suma un vaso.", a: async (x) => { await x.baja(b("^Beber agua:"), 200, 700); for (let i = 0; i < 3; i++) await x.toca(b("^Beber agua:"), { tras: 150 }); } },
    { t: "Debajo están las tareas. También cuentan en la nota.", a: async (x) => { await x.baja('role=heading[name="Tareas"]', 150, 800); await x.toca('role=checkbox[name=/Llamar a Marta/]', { tras: 300 }); } },
    { t: "Toque la nota para ver de dónde sale y decidir cuánto pesa cada hábito.", a: async (x) => { await x.baja(0, 0, 900); await x.toca(b("^Nota del día"), { tras: 900 }); await x.toca(".hoja .hstar >> nth=0", { tras: 500 }); } },
    { t: "Con las flechas puede consultar otros días.", a: async (x) => { await x.toca('.hoja >> text="Cerrar"', { tras: 200 }); await x.toca(b("Día anterior"), { tras: 700 }); } }] },

  { id: "partes", t: "Rutinas, tareas y diario", o: "sol", ruta: "/?p=manana", hora: "08:10", desde: "/", lineas: [
    { t: "Cuando llega la hora de una rutina, Hoy la propone arriba. Basta con tocar el botón.", a: async (x) => { await x.espera(1600); await x.toca(".ya .b-fill"); } },
    { t: "Por la mañana se escriben los objetivos del día, que pasan directamente a Tareas.", a: async (x) => { await x.toca('[aria-label="Objetivo 1"]', { tras: 100 }); await x.escribe('[aria-label="Objetivo 1"]', "Cerrar el presupuesto"); await x.baja("text=Guardar objetivos", 430, 500); await x.toca("text=Guardar objetivos", { tras: 400 }); } },
    { t: "En Tareas puede añadir otras y decidir su importancia. Lo que quede pendiente pasa al día siguiente.", a: async (x) => { await x.baja(0, 0, 500); await x.toca(vuelve("Hoy"), { tras: 300 }); await x.baja('role=heading[name="Tareas"]', 130, 900); await x.toca('role=checkbox[name=/Enviar el informe/]', { tras: 200 }); await x.toca(b("^Importancia .* de Llamar a Marta")); } },
    { t: "El resto del día está debajo. En Lectura y tiempo se anotan las páginas y las horas.", a: async (x) => { await x.baja(fila("Lectura y tiempo"), 300, 700); await x.toca(fila("Lectura y tiempo"), { tras: 400 }); await x.toca('.pg >> text="+10"', { tras: 300 }); } },
    { t: "El Diario guarda cómo ha ido el día, el estado de ánimo y unas preguntas de sí o no.", a: async (x) => { await x.toca(vuelve("Hoy"), { tras: 300 }); await x.baja(fila("Diario"), 300, 300); await x.toca(fila("Diario"), { tras: 300 }); await x.baja(".mood", 250, 500); await x.toca('role=radio[name="Muy bien"]'); } },
    { t: "Y la rutina de noche le ayuda a cerrar el día, paso a paso.", a: async (x) => { await x.baja(0, 0, 300); await x.toca(vuelve("Hoy"), { tras: 300 }); await x.baja(fila("Rutina de noche"), 330, 300); await x.toca(fila("Rutina de noche"), { tras: 400 }); await x.toca(b("^Siguiente$")); } }] },

  { id: "crecimiento", t: "Crecimiento", o: "brujula", ruta: "/crecimiento", desde: "/crecimiento", lineas: [
    { t: "En Crecimiento se eligen los hábitos, las rutinas y los retos." },
    { t: "Empiece por lo que desea mejorar. Por ejemplo, dormir mejor.", a: async (x) => { await x.espera(900); await x.toca('.cr-o a:has-text("Dormir mejor")', { tras: 700 }); } },
    { t: "Cada objetivo incluye un grupo de hábitos preparado, que se activa de una vez.", a: async (x) => { await x.toca(b("^Activar los"), { tras: 900 }); await x.toca(b("Añadir a los que ya hay"), { tras: 800 }); } },
    { t: "En «Ver todo» están las rutinas de mañana, de tarde y de noche. Al elegir una, sus pasos aparecen en Hoy.", a: async (x) => { await x.baja(0, 0, 300); await x.toca(vuelve("Crecimiento"), { tras: 300 }); await x.baja(fila("Rutinas"), 300, 900); await x.toca(fila("Rutinas"), { tras: 400 }); await x.baja('role=switch[name=/Diez minutos de atención plena/]', 200, 700); await x.toca('role=switch[name=/Diez minutos de atención plena/]', { tras: 600 }); } },
    { t: "En «Ver los pasos» se explica en qué consiste y se enlaza la fuente en la que se basa.", a: async (x) => { await x.toca('role=button[name="Ver los pasos: Diez minutos de atención plena"]', { tras: 900 }); await x.baja(400, 0, 1300, ".hoja>div"); } },
    { t: "Si prefiere un hábito propio, puede crearlo en el apartado Hábitos.", a: async (x) => { await x.toca('.hoja >> text="Cerrar"', { tras: 200 }); await x.baja(0, 0, 200); await x.toca(vuelve("Crecimiento"), { tras: 200 }); await x.baja(fila("Hábitos"), 300, 400); await x.toca(fila("Hábitos"), { tras: 200 }); await x.baja("#cr-n", 250, 900); } }] },

  { id: "progreso", t: "Progreso", o: "grafica", ruta: "/progreso", desde: "/progreso", datos: { hoy: { habits: { foco: true, ejercicio: false, lectura: true, meditacion: false, agua: true }, water: 8, answers: si } }, lineas: [
    { t: "Progreso responde a una pregunta: ¿cómo va la semana? La cifra es la nota media.", a: (x) => x.ladea(0, 60) },
    { t: "Cada columna es la nota de un día, y la línea de puntos señala su meta.", a: async (x) => { await x.cerca(".sm-chart", 1.12, 700); await x.ladea(13, 600); await x.ladea(-13, 900); await x.ladea(0, 600); await x.lejos(); } },
    { t: "Si un hábito suele fallar el mismo día, Ritmia lo detecta y le propone cómo resolverlo.", a: async (x) => { await x.baja('[aria-label="Patrón detectado"]', 220, 1000); } },
    { t: "Más abajo está todo lo demás: los objetivos, el calendario, las rachas, la revisión y el tiempo.", a: async (x) => { await x.baja(fila("Objetivos de la semana"), 120, 1100); } },
    { t: "Y al final, sus indicadores: las cifras que ha elegido seguir de cerca.", a: async (x) => { await x.baja('role=heading[name="Indicadores"]', 200, 1000); } }] },

  { id: "semana", t: "Objetivos de la semana", o: "puerta", ruta: "/semana", desde: "/progreso", lineas: [
    { t: "Los objetivos de la semana están dentro de Progreso.", a: async (x) => { await x.baja(fila("Objetivos de la semana"), 250, 900); await x.toca(fila("Objetivos de la semana"), { tras: 500 }); } },
    { t: "Los rutinarios son los que conviene mantener cada semana.", a: async (x) => { await x.toca('[aria-label="Nuevo objetivo: rutinarios"]', { tras: 50 }); await x.escribe('[aria-label="Nuevo objetivo: rutinarios"]', "Dormir ocho horas"); await x.toca('form:has([aria-label="Nuevo objetivo: rutinarios"]) button >> nth=-1'); } },
    { t: "Al marcarlos sube la nota de la semana, que aparece arriba.", a: async (x) => { await x.espera(300); await x.toca('label:has-text("Leer 60") .box', { tras: 300 }); } },
    { t: "Los disruptivos son hasta cinco metas fuera de lo habitual, aparte de esa nota.", a: async (x) => { await x.baja('role=heading[name="Objetivos disruptivos"]', 160, 800); await x.toca('label:has-text("Presentar el proyecto") .box', { tras: 300 }); } }] },

  { id: "calendario", t: "Calendario y tiempo", o: "calendario", ruta: "/calendario", desde: "/progreso", lineas: [
    { t: "El Calendario, dentro de Progreso, conserva todo lo registrado.", a: async (x) => { await x.baja(fila("Calendario"), 250, 700); await x.toca(fila("Calendario"), { tras: 500 }); } },
    { t: "Toque un día para ver su nota y los hábitos que cumplió.", a: async (x) => { await x.toca('role=button[name=/^(martes )?10\\b|10 de noviembre/]', { tras: 1500 }); } },
    { t: "Debajo, la cuadrícula resume los últimos siete días. Puede compartirla como imagen.", a: async (x) => { await x.toca('.hoja >> text="Cerrar"', { tras: 200 }); await x.baja(".hg", 150, 1000); } },
    { t: "En Tiempo se apuntan las horas de estudio o de trabajo, y se comparan con su objetivo.", a: async (x) => { await x.baja(0, 0, 400); await x.toca(vuelve("Progreso"), { tras: 300 }); await x.baja(fila("Tiempo"), 300, 600); await x.toca(fila("Tiempo"), { tras: 400 }); await x.baja("#hc-t", 150, 600); } },
    { t: "Si desea medirlas al momento, puede activar un cronómetro en Personalizar.", a: async (x) => { await x.baja(".wlog", 220, 1000); } }] },

  { id: "rachas", t: "Rachas", o: "llama", ruta: "/rachas", desde: "/progreso", lineas: [
    { t: "Rachas, dentro de Progreso, le dice cuántos días seguidos lleva con cada hábito.", a: async (x) => { await x.baja(fila("Rachas"), 300, 800); await x.toca(fila("Rachas")); } },
    { t: "Arriba aparece su mejor hábito del momento y cuánto falta para la próxima meta.", a: async (x) => { await x.cerca(".rc-hero", 1.12, 800); await x.espera(1700); await x.lejos(); } },
    { t: "Debajo está la racha de cada hábito, junto a la mejor que ha conseguido.", a: async (x) => { await x.baja('role=heading[name="Por hábito"]', 90, 1100); } },
    { t: "Y al final, lo que desea evitar: los días que lleva sin recaer y las últimas dos semanas.", a: async (x) => { await x.baja(".fuga", 220, 1200); } }] },

  { id: "revision", t: "Revisión semanal", o: "lapiz", ruta: "/calendario?p=revision", desde: "/progreso", ia: { "/api/ai/plan": { resumen: "Una semana constante, con 25 de 35 hábitos cumplidos.", bien: ["La lectura no ha fallado ningún día."], mejorar: [{ que: "Ejercicio", dato: "4 de 7 días, igual que la semana anterior. Faltó el martes, el jueves y el viernes.", accion: "Dejar preparada una versión de diez minutos para el martes y el jueves." }] } }, lineas: [
    { t: "Una vez a la semana conviene hacer balance. La revisión está dentro de Progreso.", a: async (x) => { await x.baja(fila("Revisión semanal"), 300, 900); await x.toca(fila("Revisión semanal")); } },
    { t: "Primero se repasan los objetivos y los hábitos cumplidos.", a: async (x) => { await x.toca('.rv-i:has-text("Objetivos y hábitos")', { tras: 700 }); await x.baja(260, 0, 1100); } },
    { t: "Después, la comunicación con los demás, puntuada por aspectos.", a: async (x) => { await x.baja(".rv-s a", 380, 700); await x.toca(".rv-s a", { tras: 300 }); await x.baja(".rt-r.col", 220, 800); await x.toca('role=radio[name="Escuchar sin interrumpir: 4"]', { tras: 200 }); } },
    { t: "Y por último, el trabajo o el estudio. Lo que fije como objetivo aparecerá en los de la semana.", a: async (x) => { await x.baja(".rv-s a", 380, 900); await x.toca(".rv-s a", { tras: 300 }); await x.baja('[aria-label^="Nuevo objetivo"]', 380, 900); } },
    { t: "Al terminar, la inteligencia artificial compara la semana y le propone hasta tres cambios concretos.", a: async (x) => { await x.baja(".rv-s a", 380, 500); await x.toca(".rv-s a", { tras: 300 }); await x.baja(b("Analizar la semana"), 330, 700); await x.toca(b("Analizar la semana"), { tras: 400 }); await x.baja(".ia-r", 160, 900); } }] },

  { id: "coach", t: "Coach", o: "bocadillo", ruta: "/coach", desde: "/", ia: { "/api/ai/coach": { text: "El ejercicio. Faltó el viernes y también ayer, los mismos días en que no llegó a los ocho vasos de agua.\n\nPara mañana le propongo una sola cosa: diez minutos de ejercicio antes de comer." } }, lineas: [
    { t: "El Coach es un asistente de inteligencia artificial que conoce sus hábitos y sus últimos siete días.", a: async (x) => { await x.espera(600); if (x.android) { await x.toca(pest("Crecimiento"), { tras: 300 }); await x.toca(fila("Coach")); } else await x.toca(pest("Coach")); } },
    { t: "Escriba su consulta o toque una de las que propone.", a: async (x) => { await x.toca(b("Qué hábito me cuesta más"), { tras: 900 }); } },
    { t: "La respuesta parte de sus propios registros, no de consejos generales." },
    { t: "En Personalizar hay doce preguntas de un toque. Cuantas más responda, más precisos serán los consejos.", a: async (x) => { await x.toca(".co-q", { tras: 600 }); await x.toca(".cq-o button >> nth=0", { tras: 500 }); await x.baja(b("^Siguiente$"), 480, 500); await x.toca(b("^Siguiente$"), { tras: 500 }); } },
    { t: "Los mensajes de cada mes son limitados, y el Coach puede equivocarse: no sustituye a un profesional." }] },

  { id: "examenes", t: "Exámenes", o: "tablilla", ruta: "/examenes", desde: "/examenes", datos: { extra: { "exams:ex1": { subject: "Derecho", title: "Primer parcial", date: "2026-12-10", created: 1, topics: [{ id: "a", name: "Tema 1", cells: { "2026-11-12": { min: 90, color: "naranja" }, "2026-11-16": { min: 60, color: "verde" } } }, { id: "b", name: "Tema 2", cells: { "2026-11-17": { min: 45, color: "naranja" } } }] } } }, lineas: [
    { t: "Exámenes organiza el estudio por asignaturas y le recuerda cuántos días quedan." },
    { t: "Para añadir uno, escriba la asignatura, el título y la fecha.", a: async (x) => { await x.toca('[aria-label="Asignatura"]', { tras: 50 }); await x.escribe('[aria-label="Asignatura"]', "Historia"); await x.toca('[aria-label="Título"]', { tras: 50 }); await x.escribe('[aria-label="Título"]', "Final"); await x.app.locator('[aria-label="Fecha"]').fill("2026-12-17"); await x.espera(300); await x.toca('form:has([aria-label="Asignatura"]) button'); } },
    { t: "Dentro de cada examen se guardan los temas. Aquí se suman los minutos dedicados a cada uno.", a: async (x) => { await x.baja('.fold:has-text("Derecho")', 90, 1000); await x.toca('.fold:has-text("Derecho")'); await x.baja('[aria-label="Nombre del tema Tema 2"]', 250, 700); await x.toca(b("Sumar 30 minutos a Tema 2")); } },
    { t: "Indique también cómo lo lleva, de «No» a «Lo sé». El color muestra qué conviene repasar.", a: async (x) => { await x.toca('[aria-label="Valoración de Tema 2"] >> text="Casi"', { tras: 700 }); } }] },

  { id: "idiomas", t: "Tutor de idiomas", o: "planeta", ruta: "/tutor", desde: "/tutor", datos: { cfg: { features: TODAS } }, ia: { "/api/ai/tutor": { word: { de: { palabra: "to thrive", articulo: "", traduccion: "prosperar, desarrollarse con fuerza", pronunciacion: "/θraɪv/", ejemplo: "Some plants thrive with very little water.", ejemplo_es: "Algunas plantas prosperan con muy poca agua." }, es: { palabra: "sosiego", tipo: "sustantivo", definicion: "Tranquilidad, calma.", ejemplo: "Leía con sosiego junto a la ventana." } } } }, lineas: [
    { t: "Si estudia un idioma, el Tutor le propone una palabra nueva cada día.", a: async (x) => { await x.espera(500); await x.toca(b("Generar palabras de hoy")); } },
    { t: "Márquela como aprendida o guárdela en el cuaderno.", a: async (x) => { await x.toca('.row:has-text("Aprendida") >> nth=0'); await x.toca(b("Guardar en el cuaderno")); } },
    { t: "En Test puede practicar gramática y vocabulario. Las preguntas insisten en lo que ha fallado.", a: async (x) => { await x.toca('role=tab[name="Test"]'); } },
    { t: "El Cuaderno reúne sus apuntes, y el Asesor corrige las frases que escriba.", a: async (x) => { await x.toca('role=tab[name="Cuaderno"]', { tras: 1100 }); await x.toca('role=tab[name="Asesor"]'); } },
    { t: "El idioma y el nivel se eligen en Personalizar. Si no estudia ninguno, puede ocultarlo.", a: async (x) => { await x.toca(pest("Más"), { tras: 200 }); await x.baja('main a:has-text("Personalizar")', 330, 400); await x.toca('main a:has-text("Personalizar")', { tras: 200 }); await x.baja('a.ar:has-text("Idiomas")', 300, 600); await x.toca('a.ar:has-text("Idiomas")', { tras: 600 }); } }] },

  { id: "personalizar", t: "Personalizar la aplicación", o: "paleta", ruta: "/personalizar", desde: "/mas", lineas: [
    { t: "Todo en Ritmia se puede adaptar. Abra Más y toque Personalizar.", a: async (x) => { await x.espera(500); await x.baja('main a:has-text("Personalizar")', 330, 500); await x.toca('main a:has-text("Personalizar")', { tras: 300 }); } },
    { t: "Están los hábitos, el horario, las rutinas y las preguntas de cada noche.", a: async (x) => { await x.baja(220, 0, 1600); } },
    { t: "En «Pantalla de Hoy» decide qué partes desea ver. Lo que se oculta no se borra.", a: async (x) => { await x.baja('a.ar:has-text("Pantalla de Hoy")', 260, 800); await x.toca('a.ar:has-text("Pantalla de Hoy")', { tras: 400 }); await x.toca('role=switch[name="Mostrar Lectura y tiempo"]', { tras: 700 }); } },
    { t: "En «Trato y tono» elige si la aplicación le habla de usted o de tú.", a: async (x) => { await x.toca('[aria-label="Volver a Personalizar"]', { tras: 200 }); await x.baja('a.ar:has-text("Trato y tono")', 330, 800); await x.toca('a.ar:has-text("Trato y tono")', { tras: 300 }); await x.toca(b("^De tú$")); } },
    { t: "Y en Ajustes puede cambiar el tema, aumentar el texto y descargar una copia de sus datos.", a: async (x) => { await x.toca(pest("Más"), { tras: 200 }); await x.baja('main a:has-text("Ajustes")', 330, 400); await x.toca('main a:has-text("Ajustes")', { tras: 200 }); await x.baja('main p:text-is("Apariencia")', 90, 900); } }] },

  // Bloqueo es de la app de Android: estos dos solo se enseñan allí (ver app/tutoriales).
  { id: "bloqueo", t: "Bloquear Reels y Shorts", o: "candado", ruta: "/bloqueo", desde: "/", android: { permiso: false, reels: [], uso: { "reelscom.instagram.android": 480 } }, lineas: [
    { t: "Bloqueo está en el centro de la barra. Sirve para pausar los Reels de Instagram y los Shorts de YouTube.", a: async (x) => { await x.espera(900); await x.toca(pest("Bloqueo"), { tras: 600 }); } },
    { t: "Elija cuáles. La primera vez, Ritmia le pedirá un permiso de accesibilidad.", a: async (x) => { await x.baja('role=switch[name=/Reels/]', 300, 700); await x.toca('role=switch[name=/Reels/]', { tras: 700 }); } },
    { t: "Acéptelo, busque «Bloqueo de Ritmia» en los ajustes del móvil y actívelo. Sin él, Android no deja cerrar nada.", a: async (x) => { await x.espera(2600); await x.toca(b("Aceptar y abrir Ajustes"), { tras: 1300 }); await x.toca('role=switch[name=/Shorts/]', { tras: 400 }); } },
    { t: "En «Tiempo al día» puede poner un máximo de minutos. Al agotarlo, se cierran hasta medianoche.", a: async (x) => { await x.baja('role=heading[name="Tiempo al día"]', 116, 800); await x.toca('.franjas button:has-text("Reels")', { tras: 800 }); await x.toca(b("Menos tiempo"), { tras: 250 }); await x.toca(b("Menos tiempo"), { tras: 600 }); await x.toca('.hoja >> text="Guardar"', { tras: 400 }); } },
    { t: "En Horario decide los días y las horas. Puede añadir todas las franjas que necesite.", a: async (x) => { await x.baja('role=heading[name="Horario"]', 116, 900); await x.espera(300); await x.toca(b("Añadir horario"), { tras: 700 }); await x.toca(b("^Sábado$"), { tras: 150 }); await x.toca(b("^Domingo$"), { tras: 400 }); await x.toca('.hoja >> text="Guardar"', { tras: 500 }); } },
    { t: "Durante la pausa, el vídeo corto se cierra solo, también en navegadores como Chrome. Lo demás sigue funcionando.", a: async (x) => { await x.va("/__parada?app=com.google.android.youtube&nav"); } },
    { t: "Y en Hoy verá siempre qué está en pausa y hasta cuándo.", a: async (x) => { await x.va("/"); } }] },

  { id: "bloqueo-apps", t: "Bloquear apps enteras", o: "movil", ruta: "/bloqueo", desde: "/bloqueo", android: { uso: { appsnf: 1500 } }, lineas: [
    { t: "Bloqueo también puede pausar apps enteras. Toque «Apps enteras» y después «Elegir apps».", a: async (x) => { await x.espera(700); await x.toca(b("Apps enteras"), { tras: 900 }); await x.baja(b("^Elegir apps$"), 430, 500); await x.toca(b("^Elegir apps$"), { tras: 500 }); } },
    { t: "Marque las que más le distraen. El buscador ayuda si tiene muchas.", a: async (x) => { await x.toca('.bq-l .ar:has-text("Facebook")', { tras: 200 }); await x.toca('.bq-l .ar:has-text("Netflix")', { tras: 400 }); } },
    { t: "Si debajo aparece una dirección, esa web también se cierra en el navegador.", a: async (x) => { await x.toca('.hoja >> text="Listo"', { tras: 500 }); await x.cerca('.bq-a .ar:has-text("Facebook")', 1.3); await x.espera(2000); await x.lejos(500); } },
    { t: "Cada app puede tener su tiempo al día. Ritmia lo cuenta y, al agotarlo, la bloquea hasta medianoche.", a: async (x) => { await x.baja('role=heading[name="Tiempo al día"]', 116, 800); await x.toca('.franjas button:has-text("Netflix")', { tras: 800 }); await x.toca(b("^1 h$"), { tras: 700 }); await x.toca('.hoja >> text="Guardar"', { tras: 400 }); } },
    { t: "El horario es independiente del de los vídeos cortos. Toque una franja para cambiarla o quitarla.", a: async (x) => { await x.baja('role=heading[name="Horario"]', 116, 800); await x.toca('.franjas button:has-text("De lunes a viernes")', { tras: 900 }); await x.app.locator('.hoja input[type=time] >> nth=1').fill("18:00"); await x.espera(800); await x.toca('.hoja >> text="Guardar"', { tras: 400 }); } },
    { t: "Si abre una app en pausa, verá cuánto falta para que termine.", a: async (x) => { await x.va("/__parada?app=fb&lista=apps"); } },
    { t: "Y si cambia de idea, puede quitarla de la lista en cualquier momento.", a: async (x) => { await x.va("/bloqueo"); await x.toca(b("Apps enteras"), { tras: 500 }); await x.toca('.bq-a >> role=switch[name="Facebook"]', { tras: 400 }); } }] },
];
