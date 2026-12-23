import type { AppConfig } from "./runtime";
// Catálogo de Crecimiento. Cada ficha resume una fuente que se puede abrir; al añadir una, comprobar en ella los pasos y los tiempos.
export type Grado = 1 | 2 | 3;
/** El grado lo pone Ritmia: por eso se explica en pantalla. [objeto, nombre, criterio] */
export const GRADOS: Record<Grado, [string, string, string]> = {
  1: ["colina", "Inicial", "Unos minutos, sin cambiar el horario."],
  2: ["montana", "Intermedio", "Más tiempo o varios pasos seguidos."],
  3: ["cumbre", "Exigente", "Madrugar mucho, renunciar a algo o sostener el esfuerzo."],
};
/** `min` pone un temporizador en el paso; `escribe` lo convierte en un texto, con esa indicación. */
export type PasoGuia = { id: string; o: string; t: string; d: string; min?: number; escribe?: string };
type Ficha = { id: string; o: string; t: string; de: string; g: Grado; dura: string; que: string; aviso?: string; fuente: [texto: string, url: string] };
export type Guia = Ficha & { r: "am" | "pm"; pasos: PasoGuia[] };
export type Tecnica = Ficha & { min?: string; meta?: { n: number; unit: string } };
export type Reto = Ficha & { obj: string };
const p = (id: string, o: string, t: string, d: string, x: Partial<PasoGuia> = {}): PasoGuia => ({ id, o, t, d, ...x });

export const GUIAS: Guia[] = [
  { id: "aurelio", r: "am", o: "columna", t: "La mañana estoica", de: "Marco Aurelio", g: 1, dura: "5 min", que: "El libro II de las Meditaciones empieza así: antes de salir, prever a las personas difíciles del día y decidir que no harán daño.",
    fuente: ["Marco Aurelio, Meditaciones, libro II", "https://classics.mit.edu/Antoninus/meditations.2.two.html"], pasos: [
      p("aurelio1", "diana", "Prever el día", "Pensar en las personas y los contratiempos que pueden aparecer hoy.", { escribe: "Hoy puedo encontrarme con…" }),
      p("aurelio2", "corazon", "Decidir la respuesta", "Recordar que la conducta ajena no obliga a enfadarse ni cambia lo que uno es."),
      p("aurelio3", "bocadillo", "Recordar la cooperación", "Las personas están hechas para colaborar, como las dos manos. Elegir un gesto concreto para hoy.")] },
  { id: "elrod6", r: "am", o: "huevo", t: "Mañana milagrosa en seis minutos", de: "Hal Elrod", g: 1, dura: "6 min", que: "La versión breve de The Miracle Morning: las seis prácticas del método, un minuto cada una.",
    fuente: ["Hal Elrod en The Art of Manliness, episodio 1089", "https://www.artofmanliness.com/character/self-improvement/podcast-1089-the-6-practices-of-the-ultimate-morning-routine/"], pasos: [
      p("elrod61", "hoja", "Silencio", "Un minuto en calma, atendiendo a la respiración.", { min: 1 }),
      p("elrod62", "bocadillo", "Afirmaciones", "Leer en voz alta a qué se aspira y por qué importa.", { min: 1 }),
      p("elrod63", "diana", "Visualización", "Imaginar el día yendo bien y el primer paso para lograrlo.", { min: 1 }),
      p("elrod64", "zapatilla", "Ejercicio", "Un minuto de movimiento sencillo.", { min: 1 }),
      p("elrod65", "libro", "Lectura", "Una página de un libro que ayude a mejorar.", { min: 1 }),
      p("elrod66", "lapiz", "Escritura", "Anotar un agradecimiento o la prioridad del día.", { escribe: "Hoy agradezco… / Hoy lo primero es…" })] },
  { id: "robbins", r: "am", o: "rayo", t: "Priming", de: "Tony Robbins", g: 1, dura: "10 min", que: "Respiración enérgica, gratitud y visualización, sentado y con los ojos cerrados. Todo cabe en menos de diez minutos.",
    aviso: "La respiración intensa puede marear. No conviene hacerla de pie, conduciendo ni en el agua; en caso de embarazo o de problemas cardíacos o respiratorios, consulte antes con un médico.",
    fuente: ["Tony Robbins en CNBC Make It", "https://www.cnbc.com/2019/04/09/tony-robbins-10-minute-morning-routine-to-get-in-a-peak-state.html"], pasos: [
      p("robbins1", "gota", "Respiración", "Tres series de diez respiraciones, subiendo y bajando los brazos, con una pausa entre series."),
      p("robbins2", "corazon", "Tres agradecimientos", "Recordar con detalle tres cosas por las que se siente gratitud."),
      p("robbins3", "sol", "Luz", "Imaginar una luz que llena el cuerpo y lo repara."),
      p("robbins4", "diana", "Tres metas", "Visualizar tres metas como si ya se hubieran cumplido.")] },
  { id: "huberman", r: "am", o: "ventana", t: "Luz de la mañana", de: "Andrew Huberman", g: 1, dura: "10-20 min", que: "Salir a la luz natural poco después de despertar y levantarse siempre a la misma hora, para dormir mejor por la noche.",
    aviso: "No se debe mirar nunca directamente al sol.",
    fuente: ["Huberman Lab, Toolkit for Sleep", "https://www.hubermanlab.com/newsletter/toolkit-for-sleep"], pasos: [
      p("huberman1", "reloj", "Misma hora", "Levantarse a la hora de siempre, también en fin de semana."),
      p("huberman2", "sol", "Luz exterior", "Salir en la primera hora: diez minutos con cielo despejado y veinte si está nublado.", { min: 10 }),
      p("huberman3", "vaso", "Límite de la cafeína", "Fijar ya la hora del último café: entre ocho y diez horas antes de acostarse.")] },
  { id: "cameron", r: "am", o: "cuartillas", t: "Páginas matutinas", de: "Julia Cameron", g: 2, dura: "30-40 min", que: "Tres páginas a mano, nada más despertar, sobre cualquier cosa. Es la herramienta central de El camino del artista.",
    fuente: ["Julia Cameron, Morning Pages", "https://juliacameronlive.com/?p=34093"], pasos: [
      p("cameron1", "lapiz", "Primera página", "Escribir a mano lo que venga a la cabeza, sin corregir ni releer."),
      p("cameron2", "lapiz", "Segunda página", "Seguir aunque parezca que no queda nada que decir."),
      p("cameron3", "lapiz", "Tercera página", "Terminar la hoja y guardarla. No hace falta enseñarla.")] },
  { id: "ferriss", r: "am", o: "taza", t: "Cinco rituales", de: "Tim Ferriss", g: 2, dura: "60-90 min", que: "Cinco gestos en la primera hora y media. Según Ferriss, con tres de los cinco la mañana ya está ganada.",
    fuente: ["Los cinco rituales de Tim Ferriss, en Inc.", "https://www.inc.com/chris-winfield/5-morning-rituals-that-help-you-win-the-day-.html"], pasos: [
      p("ferriss1", "cama", "Hacer la cama", "Una primera tarea terminada, haya ido como haya ido la noche."),
      p("ferriss2", "hoja", "Meditar", "Empezar por poco tiempo, para que sea fácil cumplirlo."),
      p("ferriss3", "pesa", "Colgarse o moverse", "Un minuto colgado de una barra o unas repeticiones suaves.", { min: 1 }),
      p("ferriss4", "vaso", "Preparar un té", "Prepararlo sin prisa y beberlo sin pantallas."),
      p("ferriss5", "libro", "Escribir en el diario", "Un diario breve o las páginas matutinas.", { escribe: "Lo que haría que hoy fuera un buen día…" })] },
  { id: "elrod", r: "am", o: "molinillo", t: "Mañana milagrosa completa", de: "Hal Elrod", g: 2, dura: "30-60 min", que: "Las seis prácticas de The Miracle Morning con su duración habitual, de cinco a diez minutos cada una.",
    fuente: ["Hal Elrod en The Art of Manliness, episodio 1089", "https://www.artofmanliness.com/character/self-improvement/podcast-1089-the-6-practices-of-the-ultimate-morning-routine/"], pasos: [
      p("elrod1", "hoja", "Silencio", "Meditar, rezar o respirar con calma.", { min: 5 }),
      p("elrod2", "bocadillo", "Afirmaciones", "Leer en voz alta a qué se aspira, por qué y qué se hará para lograrlo.", { min: 5 }),
      p("elrod3", "diana", "Visualización", "Imaginar el resultado y también el trabajo que lleva a él.", { min: 5 }),
      p("elrod4", "zapatilla", "Ejercicio", "Movimiento que suba las pulsaciones.", { min: 5 }),
      p("elrod5", "libro", "Lectura", "Unas páginas de un libro que ayude a mejorar.", { min: 10 }),
      p("elrod6e", "lapiz", "Escritura", "Agradecimientos, ideas y la prioridad del día.", { escribe: "Hoy agradezco… / Hoy lo primero es…" })] },
  { id: "franklinam", r: "am", o: "cometa", t: "La mañana de Franklin", de: "Benjamin Franklin", g: 3, dura: "De 5:00 a 8:00", que: "El plan que Franklin dejó escrito en su Autobiografía, con una sola pregunta para abrir el día.",
    fuente: ["Benjamin Franklin, Autobiografía, capítulo 9", "https://standardebooks.org/ebooks/benjamin-franklin/the-autobiography-of-benjamin-franklin/text/chapter-9"], pasos: [
      p("franklinam1", "sol", "Levantarse a las cinco", "Asearse y dedicar un momento de recogimiento o de oración."),
      p("franklinam2", "estrella", "La pregunta de la mañana", "«¿Qué bien haré hoy?»", { escribe: "Hoy haré…" }),
      p("franklinam3", "calendario", "Ordenar el día", "Organizar los asuntos del día y tomar una resolución."),
      p("franklinam4", "libro", "Estudio", "Avanzar en lo que se esté estudiando."),
      p("franklinam5", "manzana", "Desayuno", "Desayunar antes de empezar a trabajar.")] },
  { id: "sharma", r: "am", o: "despertador", t: "20/20/20", de: "Robin Sharma", g: 3, dura: "De 5:00 a 6:00", que: "La hora de El club de las 5 de la mañana, en tres bloques iguales: moverse, reflexionar y aprender.",
    fuente: ["El club de las 5 de la mañana, en SUCCESS", "https://www.success.com/the-5-am-club"], pasos: [
      p("sharma1", "zapatilla", "Moverse", "Veinte minutos de ejercicio intenso, hasta sudar.", { min: 20 }),
      p("sharma2", "hoja", "Reflexionar", "Veinte minutos de calma: diario, meditación, oración o plan del día.", { min: 20 }),
      p("sharma3", "libro", "Crecer", "Veinte minutos para aprender: leer, escuchar o estudiar.", { min: 20 })] },
  { id: "tharp", r: "am", o: "taxi", t: "El ritual del taxi", de: "Twyla Tharp", g: 3, dura: "Desde las 5:30", que: "La coreógrafa cuenta en The Creative Habit que su ritual no es entrenar, sino subir al taxi: hecho eso, el resto llega solo.",
    aviso: "Tharp entrena dos horas. Conviene adaptar la duración y la intensidad al estado de forma.",
    fuente: ["Twyla Tharp, The Creative Habit, citado por James Clear", "https://jamesclear.com/twyla-tharp"], pasos: [
      p("tharp1", "reloj", "Levantarse a las 5:30", "Vestirse directamente con la ropa de entrenar."),
      p("tharp2", "maleta", "Salir de casa", "Cruzar la puerta y ponerse en camino. Este es el ritual: a partir de aquí ya está cumplido."),
      p("tharp3", "pesa", "Entrenar", "Completar el entrenamiento previsto.")] },
  { id: "murakami", r: "am", o: "vinilo", t: "El día de Murakami", de: "Haruki Murakami", g: 3, dura: "De 4:00 a 21:00", que: "Lo que sigue cuando escribe una novela, sin variaciones, durante meses. Empieza de madrugada y ocupa el día entero.",
    aviso: "Solo tiene sentido si también se adelanta la hora de acostarse: Murakami se acuesta a las nueve.",
    fuente: ["Haruki Murakami, entrevista en The Paris Review", "https://www.theparisreview.org/blog/2021/08/03/redux-the-runner-trying-to-disappear/"], pasos: [
      p("murakami1", "luna", "Levantarse a las cuatro", "Empezar a trabajar sin pasos intermedios."),
      p("murakami2", "portatil", "Lo importante, primero", "De cinco a seis horas en la obra o el proyecto principal."),
      p("murakami3", "zapatilla", "Correr o nadar", "Por la tarde, diez kilómetros corriendo o mil quinientos metros nadando."),
      p("murakami4", "nota", "Leer y escuchar música", "Un rato sin más propósito que disfrutarlo."),
      p("murakami5", "cama", "Acostarse a las nueve", "Repetirlo igual al día siguiente.")] },

  { id: "seneca", r: "pm", o: "vela", t: "Las tres preguntas", de: "Séneca", g: 1, dura: "5 min", que: "El examen que Séneca aprendió de Sextio y cuenta en De la ira: tres preguntas al acostarse, sin castigarse por las respuestas.",
    fuente: ["Séneca, De la ira, pasaje sobre Sextio", "https://ratiojuris.blogspot.com/2012/06/stoic-exemplum-of-self-examination.html?m=1"], pasos: [
      p("seneca1", "gota", "¿Qué defecto he corregido hoy?", "Basta uno, aunque sea pequeño.", { escribe: "Hoy he corregido…" }),
      p("seneca2", "maceta", "¿A qué me he resistido?", "Un impulso al que no se ha cedido.", { escribe: "Hoy me he resistido a…" }),
      p("seneca3", "estrella", "¿En qué soy mejor?", "Una diferencia respecto a ayer.", { escribe: "Hoy soy mejor en…" })] },
  { id: "seligman", r: "pm", o: "tarro", t: "Tres cosas buenas", de: "Martin Seligman", g: 1, dura: "10 min", que: "Anotar tres cosas que han ido bien y su causa. En el estudio de 2005, una semana de práctica se asoció con más bienestar hasta seis meses después.",
    fuente: ["Seligman, Steen, Park y Peterson, 2005", "https://psykologtidsskriftet.no/fagartikkel/2005/10/positive-psychology-progress-empirical-validation-interventions"], pasos: [
      p("seligman1", "estrella", "La primera", "Algo que ha ido bien hoy y por qué ha ocurrido.", { escribe: "Ha ido bien… porque…" }),
      p("seligman2", "estrella", "La segunda", "También valen las cosas pequeñas.", { escribe: "Ha ido bien… porque…" }),
      p("seligman3", "estrella", "La tercera", "La causa importa tanto como el hecho.", { escribe: "Ha ido bien… porque…" })] },
  { id: "scullin", r: "pm", o: "tablilla", t: "Vaciar la mente", de: "Universidad de Baylor", g: 1, dura: "5 min", que: "Escribir lo pendiente antes de dormir. En un estudio con 57 jóvenes, quienes lo hicieron se durmieron unos nueve minutos antes que quienes anotaron lo ya hecho.",
    fuente: ["Scullin y otros, 2018", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5758411"], pasos: [
      p("scullin1", "lapiz", "Lista de lo pendiente", "Cinco minutos para anotar las tareas de mañana y de los próximos días.", { min: 5, escribe: "Mañana: …" }),
      p("scullin2", "luna", "Dejar la lista y acostarse", "Lo escrito ya no hace falta recordarlo.")] },
  { id: "franklinpm", r: "pm", o: "llave", t: "La noche de Franklin", de: "Benjamin Franklin", g: 2, dura: "Hasta las 22:00", que: "La otra mitad del plan de Franklin: orden, cena, conversación y una pregunta que responde a la de la mañana.",
    fuente: ["Benjamin Franklin, Autobiografía, capítulo 9", "https://standardebooks.org/ebooks/benjamin-franklin/the-autobiography-of-benjamin-franklin/text/chapter-9"], pasos: [
      p("franklinpm1", "escoba", "Cada cosa en su sitio", "Recoger lo que se ha usado durante el día."),
      p("franklinpm2", "olla", "Cena", "Cenar con calma."),
      p("franklinpm3", "nota", "Música o conversación", "Un rato de música, de ocio o de charla."),
      p("franklinpm4", "libro", "Examen del día", "«¿Qué bien he hecho hoy?»", { escribe: "Hoy he hecho…" }),
      p("franklinpm5", "cama", "Acostarse a las diez", "Franklin se levantaba a las cinco.")] },
  { id: "newport", r: "pm", o: "candado", t: "Cierre de la jornada", de: "Cal Newport", g: 2, dura: "5-15 min", que: "Un cierre fijo del trabajo para no seguir dándole vueltas por la noche. Termina con una frase dicha en voz alta.",
    fuente: ["Cal Newport, Work Shutdown Ritual", "https://calnewport.com/drastically-reduce-stress-with-a-work-shutdown-ritual/"], pasos: [
      p("newport1", "lapiz", "Actualizar las listas", "Pasar las notas sueltas del día a la lista de tareas."),
      p("newport2", "diana", "Revisar la lista entera", "Dar fecha a lo que sea urgente."),
      p("newport3", "calendario", "Mirar dos semanas", "Repasar el calendario de los próximos catorce días."),
      p("newport4", "portatil", "Repasar el plan semanal", "Anotar qué se ha hecho y qué falta."),
      p("newport5", "bocadillo", "Decir la frase de cierre", "Apagar el ordenador y decir: «Jornada cerrada». Desde ese momento, el trabajo espera a mañana.")] },
  { id: "huffington", r: "pm", o: "banera", t: "Transición al sueño", de: "Arianna Huffington", g: 2, dura: "Antes de dormir", que: "Cuatro pasos para separar el día de la noche, de la autora de La revolución del sueño.",
    fuente: ["Arianna Huffington en CNBC", "https://www.cnbc.com/2016/07/25/arianna-huffington-night-time-routine.html"], pasos: [
      p("huffington1", "movil", "Dejar los dispositivos", "Ni móvil, ni tableta, ni televisión."),
      p("huffington2", "gota", "Baño o ducha caliente", "Un gesto para dejar atrás el día."),
      p("huffington3", "luna", "Ropa de dormir", "Reservar una ropa solo para dormir, distinta de la de deporte."),
      p("huffington4", "libro", "Leer en papel", "Un libro que no tenga relación con el trabajo.")] },
  { id: "ballantyne", r: "pm", o: "cohete", t: "Cuenta atrás 10-3-2-1-0", de: "Craig Ballantyne", g: 3, dura: "Desde 10 h antes", que: "Cinco renuncias escalonadas antes de dormir. Empieza a mediodía y termina sin aplazar la alarma.",
    fuente: ["La fórmula de Craig Ballantyne, en Inc.", "https://inc.com/jessica-stillman/use-the-10-3-2-1-0-formula-to-get-more-done.html"], pasos: [
      p("ballantyne1", "vaso", "10 horas antes", "Se acabó la cafeína."),
      p("ballantyne2", "olla", "3 horas antes", "Ni comida ni alcohol."),
      p("ballantyne3", "portatil", "2 horas antes", "Fin del trabajo."),
      p("ballantyne4", "movil", "1 hora antes", "Pantallas apagadas."),
      p("ballantyne5", "reloj", "0 veces", "Dejar la alarma lista para levantarse sin aplazarla ni una vez.")] },
];

/** Se activan como un hábito más: su id es el de la ficha con «cr-» delante y pesan en la nota según su grado. */
export const TECNICAS: Tecnica[] = [
  { id: "minimo", o: "domino", t: "Hábito mínimo", de: "BJ Fogg", g: 1, dura: "30 segundos", que: "«Después de [algo que ya hago], haré [algo minúsculo]». La acción nueva dura medio minuto como mucho, se une a una que ya existe y se celebra al terminar.", fuente: ["Método Tiny Habits, Xavier University", "https://www.xavier.edu/wellbeing/documents/tinyhabitsguide.pdf"] },
  { id: "sientonces", o: "senal", t: "Plan «si… entonces»", de: "Peter Gollwitzer", g: 1, dura: "2 min", que: "Decidir de antemano la respuesta: «si son las cinco y es lunes, entonces salgo a correr». Un metaanálisis de 94 estudios halló un efecto de medio a grande en el logro de metas.", fuente: ["Gollwitzer y Sheeran, 2006, resumen del National Cancer Institute", "https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions"] },
  { id: "suspiro", o: "globo", t: "Suspiro cíclico", de: "Universidad de Stanford", g: 1, dura: "5 min", que: "Inspirar por la nariz, dar una segunda inspiración corta y soltar el aire despacio por la boca. Cinco minutos al día mejoraron el ánimo más que meditar en un ensayo de un mes con 111 personas.", fuente: ["Balban y otros, 2023", "https://pubmed.ncbi.nlm.nih.gov/36630953/"], min: "1 minuto" },
  { id: "paseo", o: "bombilla", t: "Paseo para pensar", de: "Oppezzo y Schwartz, Stanford", g: 1, dura: "5-16 min", que: "Llevar una pregunta abierta a un paseo corto. Caminar aumentó la producción de ideas un 60 % de media; para problemas con una sola respuesta no ayuda.", fuente: ["Universidad de Stanford, 2014", "https://news.stanford.edu/stories/2014/04/walking-vs-sitting-042414"], min: "5 minutos" },
  { id: "woop", o: "brujula", t: "WOOP", de: "Gabriele Oettingen", g: 2, dura: "10 min", que: "Cuatro pasos: deseo, resultado, obstáculo y plan. Se imagina el logro y, acto seguido, el obstáculo propio que lo impediría; se cierra con «si aparece, entonces…».", fuente: ["Guía WOOP, Universidad de Nebraska Omaha", "https://www.unomaha.edu/maverick-advising-center/_files/advising-res-handouts/woop.pdf"] },
  { id: "pomodoro", o: "tomate", t: "Cuatro pomodoros", de: "Francesco Cirillo", g: 2, dura: "2 h", que: "Veinticinco minutos en una sola tarea y cinco de descanso. Tras cuatro, una pausa de quince a treinta minutos.", fuente: ["La técnica Pomodoro, en Todoist", "https://todoist.com/productivity-methods/pomodoro-technique"], meta: { n: 4, unit: "pomodoros" } },
  { id: "rana", o: "rana", t: "Lo más difícil, primero", de: "Brian Tracy", g: 2, dura: "Primera hora", que: "La «rana» es la tarea más importante, la que más se tiende a aplazar. Se hace antes que ninguna otra; si hay dos, se empieza por la peor.", fuente: ["Brian Tracy, Eat That Frog!", "https://www.bkconnection.com/static/Eat-That-Frog-EXCERPT.pdf"] },
  { id: "recuerdo", o: "tarjetas", t: "Recuerdo activo", de: "Roediger y Karpicke", g: 2, dura: "15 min", que: "Cerrar los apuntes y escribir de memoria todo lo posible, en lugar de releer. A los dos días y a la semana se recuerda bastante más.", fuente: ["Roediger y Karpicke, 2006", "https://pubmed.ncbi.nlm.nih.gov/16507066/"], min: "5 minutos" },
  { id: "bloques", o: "cubos", t: "Día por bloques", de: "Cal Newport", g: 3, dura: "10-20 min", que: "Planificar por la noche cada tramo de la jornada siguiente, con margen para corregir. Exige rehacer el plan cuando el día se tuerce.", fuente: ["Cal Newport, Deep Habits", "https://calnewport.com/deep-habits-the-importance-of-planning-every-minute-of-your-work-day/"], min: "Solo la mañana" },
  { id: "deliberada", o: "yunque", t: "Práctica deliberada", de: "Anders Ericsson", g: 3, dura: "30-60 min", que: "Trabajar justo lo que todavía no sale, con una meta concreta y corrección inmediata. Una réplica de 2019 confirmó un efecto importante, aunque menor que el del estudio original.", fuente: ["Macnamara y Maitra, 2019", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6731745"], min: "15 minutos" },
];

/** Se añaden a los objetivos disruptivos de la semana en curso, con el texto de `obj`. */
export const RETOS: Reto[] = [
  { id: "semanal", o: "embudo", t: "Revisión semanal", de: "David Allen", g: 1, dura: "Una sesión", que: "Tres fases: vaciar (papeles, bandeja de entrada y cabeza), poner al día (listas, calendario y proyectos) y crear (rescatar ideas aplazadas).", obj: "Hacer la revisión semanal completa: vaciar, poner al día y crear", fuente: ["Getting Things Done, lista de la revisión semanal", "https://gettingthingsdone.com/wp-content/uploads/2014/10/Weekly_Review_Checklist.pdf"] },
  { id: "miedo", o: "fantasma", t: "Definir el miedo", de: "Tim Ferriss", g: 1, dura: "30 min", que: "Escribir lo peor que podría pasar, puntuar del 1 al 10 su efecto permanente, cómo se repararía y cuánto cuesta no hacer nada dentro de uno, cinco y diez años.", obj: "Poner por escrito una decisión que aplazo por miedo y su peor resultado", fuente: ["Tim Ferriss, Fear-Setting", "https://tim.blog/2017/05/15/fear-setting/"] },
  { id: "gratitud", o: "sobre", t: "Carta de gratitud", de: "Martin Seligman", g: 2, dura: "Una semana", que: "Escribir a quien fue especialmente amable y nunca recibió las gracias, y entregar la carta en persona. En el estudio, la mejora duró un mes.", obj: "Escribir una carta de gratitud y entregarla en persona", fuente: ["Seligman, Steen, Park y Peterson, 2005", "https://psykologtidsskriftet.no/fagartikkel/2005/10/positive-psychology-progress-empirical-validation-interventions"] },
  { id: "mejoryo", o: "telescopio", t: "Mi mejor versión", de: "Greater Good, Berkeley", g: 2, dura: "15 min, dos semanas", que: "Escribir sin parar sobre el mejor futuro posible en el trabajo, las relaciones y la salud, con todo el detalle que se pueda.", obj: "Escribir 15 minutos al día sobre mi mejor futuro posible", fuente: ["Greater Good in Action, Best Possible Self", "https://ggia.berkeley.edu/practice/best_possible_self"] },
  { id: "expresiva", o: "tintero", t: "Escritura expresiva", de: "Greater Good, Berkeley", g: 3, dura: "20 min, cuatro días", que: "Escribir cuatro días seguidos, sin detenerse ni corregir, sobre una experiencia que todavía duele.", aviso: "Puede remover emociones difíciles. No conviene hacerlo poco después de un trauma; si el malestar persiste, lo adecuado es acudir a un profesional.", obj: "Escribir 20 minutos durante cuatro días seguidos sobre algo que aún me duele", fuente: ["Greater Good in Action, Expressive Writing", "https://ggia.berkeley.edu/practice/expressive_writing"] },
  { id: "sobriedad", o: "cuenco", t: "Días de sobriedad", de: "Séneca", g: 3, dura: "3-4 días", que: "Vivir unos días con comida sencilla y ropa corriente, y preguntarse: «¿Era esto lo que temía?».", aviso: "No es un ayuno: se come lo suficiente, solo que sencillo. No es adecuado si hay o ha habido un trastorno de la alimentación.", obj: "Pasar tres días con comida sencilla y sin gastos superfluos", fuente: ["Séneca, Cartas a Lucilio, carta 18", "https://standardebooks.org/ebooks/seneca/moral-letters-to-lucilius/richard-m-gummere/text/letter-18"] },
  { id: "noes", o: "puerta", t: "Buscar el no", de: "Jia Jiang", g: 3, dura: "Un no al día", que: "Pedir cada día algo que probablemente será rechazado, para perder el miedo a la negativa. Jia Jiang lo hizo cien días seguidos.", obj: "Pedir cada día algo que probablemente reciba un no", fuente: ["Jia Jiang, charla TED", "https://www.ted.com/talks/jia_jiang_what_i_learned_from_100_days_of_rejection/transcript"] },
  { id: "desconexion", o: "enchufe", t: "Treinta días sin lo opcional", de: "Cal Newport", g: 3, dura: "30 días", que: "Usar solo la tecnología imprescindible durante un mes, recuperar aficiones y decidir después qué merece volver.", obj: "Usar solo la tecnología imprescindible esta semana", fuente: ["Cal Newport en NBC News", "https://www.nbcnews.com/better/lifestyle/digital-clutter-30-day-plan-break-free-mindless-scrolling-browsing-ncna970271"] },
];
/** Objetos 3D propios del apartado, además de los 35 de hábitos. */
export const OBJ_CRECIMIENTO: string[] = [...Object.values(GRADOS).map(([o]) => o), ...[...GUIAS, ...TECNICAS, ...RETOS].map((x) => x.o)];

export const guiaDe = (r: "am" | "pm", id?: string): Guia | undefined => GUIAS.find((x) => x.r === r && x.id === id);
export const idTecnica = (t: Tecnica) => "cr-" + t.id;
/** Pone (o quita, sin id) la rutina guiada de la mañana o de la noche. Solo cabe una por momento; los pasos propios se conservan para cuando se quite. */
export function ponGuia(c: AppConfig, r: "am" | "pm", id?: string): Partial<AppConfig> {
  const parte = r === "am" ? "manana" : "noche";
  return { routine: { ...c.routine, [r]: { ...c.routine?.[r], guia: id } }, ...(id && c.partes && !c.partes.includes(parte) && { partes: r === "am" ? ["habitos", parte, ...c.partes.filter((k) => k !== "habitos")] : [...c.partes, parte] }) };
}
/** Suma la técnica a los hábitos, o la retira si ya estaba. Lo registrado en los días no se toca. */
export function alternaTecnica(c: AppConfig, t: Tecnica): Partial<AppConfig> {
  const id = idTecnica(t);
  if (c.habits.some(([k]) => k === id)) return { habits: c.habits.filter(([k]) => k !== id) };
  return { habits: [...c.habits, [id, t.t]], weights: { ...c.weights, [id]: t.g }, habitIcons: { ...c.habitIcons, [id]: t.o }, habitMin: t.min ? { ...c.habitMin, [id]: t.min } : c.habitMin, habitGoals: t.meta ? { ...c.habitGoals, [id]: t.meta } : c.habitGoals };
}
