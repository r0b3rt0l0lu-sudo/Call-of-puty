// Guion de cada tutorial. `t` se oye y se lee; `a` es lo que ocurre en la app mientras tanto (ver escena.mjs).
// Al cambiar una pantalla: corregir aquí y volver a grabar con grabar.mjs.
const b = (n) => `role=button[name=/${n}/]`, link = (n) => `role=link[name=/${n}/]`, parte = (n) => `.partes a:has-text("${n}")`, pest = (n) => `.tabs a:has-text("${n}")`;
const si = { ayuda: "si", amable: "si", agobio: "si", momento: "si" };
const TODAS = { tutor: true, horas: true, examenes: true, comunicacion: true, crono: false };

export const GUIONES = [
  { id: "hoy", t: "La pantalla Hoy", o: "diana", ruta: "/", hora: "16:20", datos: { hoy: { water: 5, answers: si, tasks: [{ text: "Enviar el informe", done: true, imp: 3 }, { text: "Llamar a Marta", done: true, imp: 1 }] } }, lineas: [
    { t: "Hoy es el centro de Ritmia. La cifra grande es la nota del día, de cero a diez." },
    { t: "Un toque completa un hábito: el objeto se llena, el fondo pasa a azul y la nota sube.", a: async (x) => { await x.baja(b("^Trabajo profundo:"), 190); await x.toca(b("^Trabajo profundo:")); await x.toca(b("^Lectura:")); } },
    { t: "Algunos tienen una meta. Al beber agua, cada toque suma un vaso.", a: async (x) => { await x.baja(b("^Beber agua:"), 200, 700); for (let i = 0; i < 3; i++) await x.toca(b("^Beber agua:"), { tras: 150 }); } },
    { t: "Los tres puntos indican cuánto pesa cada hábito en la nota. Tóquelos para cambiarlo.", a: async (x) => { await x.baja(b("^Meditar: peso"), 260, 600); await x.cerca(b("^Meditar: peso"), 1.5, 600); await x.toca(b("^Meditar: peso"), { tras: 700 }); await x.lejos(); } },
    { t: "También cuentan las tareas y las preguntas de la noche. Al alcanzar la meta, la cifra pasa a dorado.", a: async (x) => { await x.baja(b("^Ejercicio: pendiente"), 200, 700); await x.toca(b("^Ejercicio: pendiente"), { tras: 300 }); await x.baja(0, 0, 900); } },
    { t: "Con las flechas puede consultar otros días.", a: async (x) => { await x.toca(b("Día anterior"), { tras: 900 }); } }] },

  { id: "partes", t: "Rutinas, tareas y diario", o: "sol", ruta: "/?p=manana", hora: "08:10", lineas: [
    { t: "El día se divide en partes, y Ritmia se abre en la que corresponde a cada hora." },
    { t: "Por la mañana se escriben los objetivos del día, que pasan directamente a Tareas.", a: async (x) => { await x.baja(170, 0, 700); await x.toca('[aria-label="Objetivo 1"]', { tras: 100 }); await x.escribe('[aria-label="Objetivo 1"]', "Cerrar el presupuesto"); await x.baja("text=Guardar objetivos", 430, 500); await x.toca("text=Guardar objetivos", { tras: 400 }); } },
    { t: "En Tareas puede añadir otras y decidir su importancia. Lo que quede pendiente pasa al día siguiente.", a: async (x) => { await x.baja(0, 0, 500); await x.toca(parte("Tareas")); await x.toca('role=checkbox[name=/Enviar el informe/]'); await x.toca(b("^Importancia .* de Llamar a Marta")); } },
    { t: "En Registro se anotan las páginas leídas y se consulta el tiempo de estudio o trabajo.", a: async (x) => { await x.toca(parte("Registro")); await x.toca('.pg >> text="+10"'); } },
    { t: "El Diario guarda cómo ha ido el día, el estado de ánimo y unas preguntas de sí o no.", a: async (x) => { await x.toca(parte("Diario")); await x.baja(".mood", 250, 700); await x.toca('role=radio[name="Muy bien"]'); await x.baja("#h-q", 130, 800); } },
    { t: "Y la rutina de noche le ayuda a cerrar el día, paso a paso.", a: async (x) => { await x.baja(0, 0, 600); await x.toca(parte("Noche")); await x.toca(b("^Siguiente$")); } }] },

  { id: "crecimiento", t: "Crecimiento", o: "brujula", ruta: "/crecimiento", desde: "/crecimiento", lineas: [
    { t: "En Crecimiento se eligen los hábitos, las rutinas y los retos." },
    { t: "La Guía le pregunta qué desea mejorar. Por ejemplo, dormir mejor.", a: async (x) => { await x.baja('.cr-o a:has-text("Dormir mejor")', 260, 800); await x.toca('.cr-o a:has-text("Dormir mejor")', { tras: 700 }); } },
    { t: "Cada objetivo incluye un grupo de hábitos preparado, que se activa de una vez.", a: async (x) => { await x.toca(b("^Activar los"), { tras: 900 }); await x.toca(b("Añadir a los que ya hay"), { tras: 800 }); } },
    { t: "También hay rutinas de mañana, de tarde y de noche. Al elegir una, sus pasos aparecen en Hoy.", a: async (x) => { await x.toca(parte("Mañana")); await x.baja('role=switch[name=/Diez minutos de atención plena/]', 200, 900); await x.toca('role=switch[name=/Diez minutos de atención plena/]', { tras: 900 }); } },
    { t: "En «Ver los pasos» se explica en qué consiste y se enlaza la fuente en la que se basa.", a: async (x) => { await x.toca('role=button[name="Ver los pasos: Diez minutos de atención plena"]', { tras: 900 }); await x.baja(400, 0, 1300, ".hoja>div"); } },
    { t: "Si prefiere un hábito propio, puede crearlo en el apartado Hábitos.", a: async (x) => { await x.toca('.hoja >> text="Cerrar"', { tras: 200 }); await x.toca(parte("Hábitos"), { tras: 300 }); await x.baja("#cr-n", 150, 1500); } }] },

  { id: "semana", t: "Semana", o: "grafica", ruta: "/semana", desde: "/semana", lineas: [
    { t: "Semana le muestra cómo avanza, día a día." },
    { t: "Si un hábito suele fallar el mismo día, Ritmia lo detecta y le propone cómo resolverlo.", a: async (x) => { await x.cerca('[aria-label="Patrón detectado"]', 1.12, 700); await x.espera(2600); await x.lejos(); } },
    { t: "Cada columna es la nota de un día, y la línea de puntos señala su meta.", a: async (x) => { await x.baja(".sm-chart", 150, 900); } },
    { t: "Más abajo se anotan los objetivos rutinarios, los que conviene mantener cada semana.", a: async (x) => { await x.baja('role=heading[name="Objetivos rutinarios"]', 120, 1200); await x.toca('[aria-label="Nuevo objetivo: rutinarios"]', { tras: 50 }); await x.escribe('[aria-label="Nuevo objetivo: rutinarios"]', "Dormir ocho horas"); await x.toca('form:has([aria-label="Nuevo objetivo: rutinarios"]) button'); } },
    { t: "Y los disruptivos: hasta cinco metas fuera de lo habitual.", a: async (x) => { await x.baja('role=heading[name="Objetivos disruptivos"]', 160, 800); } }] },

  { id: "calendario", t: "Calendario y tiempo", o: "calendario", ruta: "/calendario", desde: "/calendario", lineas: [
    { t: "Calendario conserva todo lo registrado. Los puntos señalan sus hábitos de mayor peso." },
    { t: "Toque un día para ver su nota y los hábitos que cumplió.", a: async (x) => { await x.toca('role=button[name=/^(martes )?10\\b|10 de noviembre/]', { tras: 1500 }); } },
    { t: "Debajo, la cuadrícula resume los últimos siete días. Puede compartirla como imagen.", a: async (x) => { await x.toca('.hoja >> text="Cerrar"', { tras: 200 }); await x.baja(".hg", 150, 1000); } },
    { t: "En Tiempo se apuntan las horas de estudio o de trabajo, y se comparan con su objetivo.", a: async (x) => { await x.baja(0, 0, 600); await x.toca(parte("Tiempo")); await x.baja("#hc-t", 150, 800); } },
    { t: "Si desea medirlas al momento, puede activar un cronómetro en Personalizar.", a: async (x) => { await x.baja(".wlog", 220, 1000); } }] },

  { id: "revision", t: "Revisión semanal", o: "lapiz", ruta: "/calendario?p=revision", desde: "/calendario", ia: { "/api/ai/plan": { resumen: "Una semana constante, con 25 de 35 hábitos cumplidos.", bien: ["La lectura no ha fallado ningún día."], mejorar: [{ que: "Ejercicio", dato: "4 de 7 días, igual que la semana anterior. Faltó el martes, el jueves y el viernes.", accion: "Dejar preparada una versión de diez minutos para el martes y el jueves." }] } }, lineas: [
    { t: "Una vez a la semana conviene hacer balance. La revisión está en Calendario.", a: async (x) => { await x.espera(900); await x.toca(parte("Revisión")); } },
    { t: "Primero se repasan los objetivos y los hábitos cumplidos.", a: async (x) => { await x.toca('.rv-i:has-text("Objetivos y hábitos")', { tras: 700 }); await x.baja(260, 0, 1100); } },
    { t: "Después, la comunicación con los demás, puntuada por aspectos.", a: async (x) => { await x.baja(".rv-s a", 380, 700); await x.toca(".rv-s a", { tras: 300 }); await x.baja(".rt-r.col", 220, 800); await x.toca('role=radio[name="Escuchar sin interrumpir: 4"]', { tras: 200 }); } },
    { t: "Y por último, el trabajo o el estudio. Lo que fije como objetivo aparecerá en Semana.", a: async (x) => { await x.baja(".rv-s a", 380, 900); await x.toca(".rv-s a", { tras: 300 }); await x.baja('[aria-label^="Nuevo objetivo"]', 380, 900); } },
    { t: "Al terminar, la inteligencia artificial compara la semana y le propone hasta tres cambios concretos.", a: async (x) => { await x.baja(".rv-s a", 380, 500); await x.toca(".rv-s a", { tras: 300 }); await x.baja(b("Analizar la semana"), 330, 700); await x.toca(b("Analizar la semana"), { tras: 400 }); await x.baja(".ia-r", 160, 900); } }] },

  { id: "progreso", t: "Progreso", o: "llama", ruta: "/progreso", desde: "/mas", lineas: [
    { t: "Progreso está en Más, y responde a una pregunta: ¿cuántos días seguidos lleva?", a: async (x) => { await x.espera(700); await x.toca('main a:has-text("Progreso")'); } },
    { t: "Arriba aparece su mejor hábito del momento y cuánto falta para la próxima meta.", a: async (x) => { await x.cerca(".rc-hero", 1.12, 800); await x.espera(1700); await x.lejos(); } },
    { t: "Debajo está la racha de cada hábito, junto a la mejor que ha conseguido.", a: async (x) => { await x.baja('role=heading[name="Por hábito"]', 90, 1100); } },
    { t: "Y al final, lo que desea evitar: los días que lleva sin recaer y las últimas dos semanas.", a: async (x) => { await x.baja(".fuga", 220, 1200); } }] },

  { id: "coach", t: "Coach", o: "bocadillo", ruta: "/coach", desde: "/mas", ia: { "/api/ai/coach": { text: "El ejercicio. Faltó el viernes y también ayer, los mismos días en que no llegó a los ocho vasos de agua.\n\nPara mañana le propongo una sola cosa: diez minutos de ejercicio antes de comer." } }, lineas: [
    { t: "El Coach es un asistente de inteligencia artificial que conoce sus hábitos y sus últimos siete días.", a: async (x) => { await x.espera(600); await x.toca('main a:has-text("Coach")'); } },
    { t: "Escriba su consulta o toque una de las que propone.", a: async (x) => { await x.toca(b("Qué hábito me cuesta más"), { tras: 900 }); } },
    { t: "La respuesta parte de sus propios registros, no de consejos generales." },
    { t: "En Personalizar hay doce preguntas de un toque. Cuantas más responda, más precisos serán los consejos.", a: async (x) => { await x.toca(".co-q", { tras: 600 }); await x.toca(".cq-o button >> nth=0", { tras: 500 }); await x.baja(b("^Siguiente$"), 480, 500); await x.toca(b("^Siguiente$"), { tras: 500 }); } },
    { t: "Los mensajes de cada mes son limitados, y el Coach puede equivocarse: no sustituye a un profesional." }] },

  { id: "examenes", t: "Exámenes", o: "tablilla", ruta: "/examenes", desde: "/examenes", datos: { extra: { "exams:ex1": { subject: "Derecho", title: "Primer parcial", date: "2026-12-10", created: 1, topics: [{ id: "a", name: "Tema 1", cells: { "2026-11-12": { min: 90, color: "naranja" }, "2026-11-16": { min: 60, color: "verde" } } }, { id: "b", name: "Tema 2", cells: { "2026-11-17": { min: 45, color: "naranja" } } }] } } }, lineas: [
    { t: "Exámenes organiza el estudio por asignaturas y le recuerda cuántos días quedan." },
    { t: "Para añadir uno, escriba la asignatura, el título y la fecha.", a: async (x) => { await x.toca('[aria-label="Asignatura"]', { tras: 50 }); await x.escribe('[aria-label="Asignatura"]', "Historia"); await x.toca('[aria-label="Título"]', { tras: 50 }); await x.escribe('[aria-label="Título"]', "Final"); await x.app.locator('[aria-label="Fecha"]').fill("2026-12-17"); await x.espera(300); await x.toca('form:has([aria-label="Asignatura"]) button'); } },
    { t: "Dentro de cada examen se guardan los temas. Aquí se suman los minutos dedicados a cada uno.", a: async (x) => { await x.baja('.fold:has-text("Derecho")', 90, 1000); await x.toca('.fold:has-text("Derecho")'); await x.baja('[aria-label="Nombre del tema Tema 2"]', 250, 700); await x.toca(b("Sumar 30 minutos a Tema 2")); } },
    { t: "Indique también cómo lo lleva, de «No» a «Lo sé». El color muestra qué conviene repasar.", a: async (x) => { await x.toca('[aria-label="Valoración de Tema 2"] >> text="Casi"', { tras: 700 }); } },
    { t: "Y en «Practicar con IA» puede generar preguntas de ese tema.", a: async (x) => { await x.baja('.practica >> nth=1', 330, 600); await x.toca('.practica >> nth=1 >> button', { tras: 700 }); } }] },

  { id: "idiomas", t: "Tutor de idiomas", o: "planeta", ruta: "/tutor", desde: "/tutor", datos: { cfg: { features: TODAS } }, ia: { "/api/ai/tutor": { word: { de: { palabra: "to thrive", articulo: "", traduccion: "prosperar, desarrollarse con fuerza", pronunciacion: "/θraɪv/", ejemplo: "Some plants thrive with very little water.", ejemplo_es: "Algunas plantas prosperan con muy poca agua." }, es: { palabra: "sosiego", tipo: "sustantivo", definicion: "Tranquilidad, calma.", ejemplo: "Leía con sosiego junto a la ventana." } } } }, lineas: [
    { t: "Si estudia un idioma, el Tutor le propone una palabra nueva cada día.", a: async (x) => { await x.espera(500); await x.toca(b("Generar palabras de hoy")); } },
    { t: "Márquela como aprendida o guárdela en el cuaderno.", a: async (x) => { await x.toca('.row:has-text("Aprendida") >> nth=0'); await x.toca(b("Guardar en el cuaderno")); } },
    { t: "En Test puede practicar gramática y vocabulario. Las preguntas insisten en lo que ha fallado.", a: async (x) => { await x.toca('role=tab[name="Test"]'); } },
    { t: "El Cuaderno reúne sus apuntes, y el Asesor corrige las frases que escriba.", a: async (x) => { await x.toca('role=tab[name="Cuaderno"]', { tras: 1100 }); await x.toca('role=tab[name="Asesor"]'); } },
    { t: "El idioma y el nivel se eligen en Personalizar. Si no estudia ninguno, puede ocultarlo.", a: async (x) => { await x.toca(pest("Más"), { tras: 200 }); await x.baja('main a:has-text("Personalizar")', 330, 400); await x.toca('main a:has-text("Personalizar")', { tras: 200 }); await x.baja('a.ar:has-text("Idiomas")', 300, 600); await x.toca('a.ar:has-text("Idiomas")', { tras: 600 }); } }] },

  { id: "personalizar", t: "Personalizar la aplicación", o: "paleta", ruta: "/personalizar", desde: "/mas", lineas: [
    { t: "Todo en Ritmia se puede adaptar. Abra Más y toque Personalizar.", a: async (x) => { await x.espera(500); await x.baja('main a:has-text("Personalizar")', 330, 500); await x.toca('main a:has-text("Personalizar")', { tras: 300 }); } },
    { t: "Están los hábitos, el horario, las rutinas y las preguntas de cada noche.", a: async (x) => { await x.baja(220, 0, 1600); } },
    { t: "En «Pantalla de Hoy» decide qué partes desea ver. Lo que se oculta no se borra.", a: async (x) => { await x.baja('a.ar:has-text("Pantalla de Hoy")', 260, 800); await x.toca('a.ar:has-text("Pantalla de Hoy")', { tras: 400 }); await x.toca('role=switch[name="Mostrar Registro"]', { tras: 700 }); } },
    { t: "En «Trato y tono» elige si la aplicación le habla de usted o de tú.", a: async (x) => { await x.toca('[aria-label="Volver a Personalizar"]', { tras: 200 }); await x.baja('a.ar:has-text("Trato y tono")', 330, 800); await x.toca('a.ar:has-text("Trato y tono")', { tras: 300 }); await x.toca(b("^De tú$")); } },
    { t: "Y en Ajustes puede cambiar el tema, aumentar el texto y descargar una copia de sus datos.", a: async (x) => { await x.toca(pest("Más"), { tras: 200 }); await x.baja('main a:has-text("Ajustes")', 330, 400); await x.toca('main a:has-text("Ajustes")', { tras: 200 }); await x.baja('main p:text-is("Apariencia")', 90, 900); } }] },
];
