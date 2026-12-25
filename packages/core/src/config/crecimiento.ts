import type { AppConfig } from "./runtime";
// Catálogo de Crecimiento. Cada ficha resume una fuente que se puede abrir; al añadir una, comprobar en ella los pasos y los tiempos.
export type Grado = 1 | 2 | 3;
/** Mañana, tarde y noche: como mucho una rutina guiada en cada uno. */
export type Momento = "am" | "md" | "pm";
export const PARTE_DE = { am: "manana", md: "tarde", pm: "noche" } as const;
/** El grado lo pone Ritmia: por eso se explica en pantalla. [objeto, nombre, criterio] */
export const GRADOS: Record<Grado, [string, string, string]> = {
  1: ["colina", "Inicial", "Unos minutos, sin cambiar el horario."],
  2: ["montana", "Intermedio", "Más tiempo o más constancia."],
  3: ["cumbre", "Exigente", "Esfuerzo físico o una renuncia sostenida."],
};
/** `min` pone un temporizador en el paso; `escribe` lo convierte en un texto, con esa indicación. */
export type PasoGuia = { id: string; o: string; t: string; d: string; min?: number; escribe?: string };
type Ficha = { id: string; o: string; t: string; de: string; g: Grado; dura: string; que: string; aviso?: string; /** Las rutinas propias de Ritmia no citan ninguna. */ fuente?: [texto: string, url: string] };
export type Guia = Ficha & { r: Momento; /** Sus pasos son los de serie de Ritmia (mismos ids): se rellenan y se guardan igual que ellos. */ serie?: boolean; pasos: PasoGuia[] };
export type Tecnica = Ficha & { min?: string; meta?: { n: number; unit: string } };
export type Reto = Ficha & { obj: string };
const p = (id: string, o: string, t: string, d: string, x: Partial<PasoGuia> = {}): PasoGuia => ({ id, o, t, d, ...x });

export const GUIAS: Guia[] = [
  { id: "escrito", r: "am", serie: true, o: "lapiz", t: "El día por escrito", de: "La rutina del creador de Ritmia", g: 1, dura: "10 min", que: "Escribir cómo se quiere que sea el día y ponerse un objetivo sobre cada cosa que se evita. Por la noche se comprueba con «Balance del día».", pasos: [
      p("plan", "libro", "Escribir el día", "Con las propias palabras, y cuánto se quiere estudiar o trabajar."),
      p("metas", "escudo", "Un objetivo para cada personalidad", "Qué se propone hoy con cada cosa que se evita."),
      p("jura", "corazon", "Juramento de sinceridad", "Tres promesas que por la noche se comprueban."),
      p("goals", "diana", "Objetivos del día", "Los más importantes, que pasan a las tareas.")] },
  { id: "fogg", r: "am", o: "vinilo", t: "Buen comienzo", de: "BJ Fogg, Universidad de Stanford", g: 1, dura: "5 min", que: "Tres gestos mínimos del investigador del comportamiento que creó el método Tiny Habits, unidos al momento de poner los pies en el suelo.",
    fuente: ["BJ Fogg, entrevista en NPR", "https://www.npr.org/transcripts/nx-s1-5675362"], pasos: [
      p("fogg1", "huella", "Pies en el suelo", "Decir en voz alta: «Va a ser un gran día»."),
      p("fogg2", "vaso", "Un vaso grande de agua", "Beberlo nada más levantarse."),
      p("fogg3", "nota", "Una canción en movimiento", "Bailar o moverse lo que dure una canción.", { min: 3 })] },
  { id: "huberman", r: "am", o: "ventana", t: "Luz de la mañana", de: "Andrew Huberman", g: 1, dura: "10-20 min", que: "Salir a la luz natural poco después de despertar y levantarse siempre a la misma hora, para dormir mejor por la noche.",
    aviso: "No se debe mirar nunca directamente al sol.",
    fuente: ["Huberman Lab, Toolkit for Sleep", "https://www.hubermanlab.com/newsletter/toolkit-for-sleep"], pasos: [
      p("huberman1", "reloj", "Misma hora", "Levantarse a la hora de siempre, también en fin de semana."),
      p("huberman2", "sol", "Luz exterior", "Salir en la primera hora: diez minutos con cielo despejado y veinte si está nublado.", { min: 10 }),
      p("huberman3", "vaso", "Límite de la cafeína", "Fijar ya la hora del último café: entre ocho y diez horas antes de acostarse.")] },
  { id: "calma", r: "am", o: "piedras", t: "Diez minutos de atención plena", de: "Universidades de Bath y Southampton", g: 1, dura: "10 min", que: "En un ensayo de 2024 con 1.247 adultos, diez minutos diarios durante un mes redujeron los síntomas de depresión un 19 % más que en el grupo de control y mejoraron el bienestar.",
    fuente: ["Remskar y otros, 2024, Universidad de Bath", "https://www.bath.ac.uk/announcements/just-10-minutes-of-mindfulness-daily-boosts-wellbeing-and-fights-depression"], pasos: [
      p("calma1", "hoja", "Soltar tensión", "Sentarse con comodidad y relajar los hombros, la mandíbula y las manos.", { min: 2 }),
      p("calma2", "gota", "Atender a la respiración", "Seguir cada inspiración y cada espiración. Al distraerse, volver a empezar sin juzgarse.", { min: 5 }),
      p("calma3", "huella", "Recorrer el cuerpo", "Llevar la atención de los pies a la cabeza, zona por zona.", { min: 3 }),
      p("calma4", "diana", "Una intención", "Cómo se quiere estar hoy, en una frase.", { escribe: "Hoy quiero estar…" })] },
  { id: "elrod6", r: "am", o: "huevo", t: "Mañana milagrosa en seis minutos", de: "Hal Elrod", g: 1, dura: "6 min", que: "La versión breve de The Miracle Morning: las seis prácticas del método, un minuto cada una.",
    fuente: ["Hal Elrod en The Art of Manliness, episodio 1089", "https://www.artofmanliness.com/character/self-improvement/podcast-1089-the-6-practices-of-the-ultimate-morning-routine/"], pasos: [
      p("elrod61", "hoja", "Silencio", "Un minuto en calma, atendiendo a la respiración.", { min: 1 }),
      p("elrod62", "bocadillo", "Afirmaciones", "Leer en voz alta a qué se aspira y por qué importa.", { min: 1 }),
      p("elrod63", "diana", "Visualización", "Imaginar el día yendo bien y el primer paso para lograrlo.", { min: 1 }),
      p("elrod64", "zapatilla", "Ejercicio", "Un minuto de movimiento sencillo.", { min: 1 }),
      p("elrod65", "libro", "Lectura", "Una página de un libro que ayude a mejorar.", { min: 1 }),
      p("elrod66", "lapiz", "Escritura", "Anotar un agradecimiento o la prioridad del día.", { escribe: "Hoy agradezco… / Hoy lo primero es…" })] },
  { id: "piel", r: "am", o: "crema", t: "Cuidado de la piel", de: "Sean McGregor, Clínica Cleveland", g: 1, dura: "5 min", que: "La rutina mínima de un dermatólogo: limpiar, hidratar y proteger, siempre de la textura más ligera a la más densa.",
    aviso: "Si un producto irrita la piel, conviene dejarlo y consultar con un dermatólogo.",
    fuente: ["Clínica Cleveland, orden de los productos, 2025", "https://health.clevelandclinic.org/proper-skin-care-product-order"], pasos: [
      p("piel1", "gota", "Limpiar", "Un limpiador suave o un exfoliante, nunca los dos."),
      p("piel2", "maceta", "Hidratar", "Si se usa un sérum, va antes que la crema, y uno solo."),
      p("piel3", "sol", "Proteger", "Protector solar de amplio espectro, factor 15 o más, como último paso. El del maquillaje no suele bastar.")] },
  { id: "foco", r: "am", o: "cohete", t: "Mañana con prioridad", de: "Peter Gollwitzer, Universidad de Nueva York", g: 2, dura: "5 min", que: "Decidir cuándo, dónde y cómo se hará lo importante. Un metaanálisis de 94 estudios halló que este tipo de plan ayuda de forma notable a cumplir las metas.",
    fuente: ["Gollwitzer y Sheeran, 2006, resumen del National Cancer Institute", "https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions"], pasos: [
      p("foco1", "estrella", "Lo más importante", "Una sola tarea: la que haría que el día mereciera la pena.", { escribe: "Hoy lo importante es…" }),
      p("foco2", "calendario", "Cuándo y dónde", "Unirla a un momento y a un lugar concretos.", { escribe: "Cuando sean las…, en…, empezaré…" }),
      p("foco3", "bocadillo", "Prever el obstáculo", "Decidir de antemano qué se hará si algo se cruza.", { escribe: "Si…, entonces…" })] },
  { id: "yoga", r: "am", o: "esterilla", t: "Yoga suave", de: "Centro Nacional de Salud Complementaria de EE. UU.", g: 2, dura: "15 min", que: "Una revisión de 12 estudios con 672 adultos sanos halló menos estrés percibido con el yoga en todos ellos. La secuencia es una propuesta de Ritmia, con posturas básicas.",
    aviso: "Sin forzar ninguna postura. Durante el embarazo o con una lesión, conviene consultar antes y practicar con un profesor titulado.",
    fuente: ["NCCIH, eficacia y seguridad del yoga", "https://www.nccih.nih.gov/health/yoga-effectiveness-and-safety"], pasos: [
      p("yoga1", "hoja", "Respirar sentado", "Espalda larga, hombros sueltos y respiración tranquila por la nariz.", { min: 2 }),
      p("yoga2", "luna", "Gato y vaca", "A cuatro apoyos, arquear y redondear la espalda al ritmo de la respiración.", { min: 3 }),
      p("yoga3", "montana", "Perro boca abajo", "Manos y pies en el suelo, caderas arriba y rodillas flexionadas si hace falta. Descansar entre repeticiones.", { min: 3 }),
      p("yoga4", "diana", "Guerrero", "Una zancada larga con los brazos abiertos. La mitad del tiempo con cada pierna.", { min: 4 }),
      p("yoga5", "cama", "Postura del niño", "De rodillas, sentarse sobre los talones y dejar caer el tronco hacia delante.", { min: 3 })] },
  { id: "fuerza10", r: "am", o: "botella", t: "Fuerza sin gimnasio", de: "Servicio de salud británico, NHS", g: 2, dura: "10 min", que: "Seis ejercicios con una silla, una pared y dos botellas de agua. El NHS aconseja hacerlos al menos dos veces por semana y aumentar poco a poco.",
    aviso: "Con una lesión, dolor o mucho tiempo sin moverse, conviene consultar antes con un médico.",
    fuente: ["NHS, ejercicios de fuerza", "https://www.nhs.uk/live-well/exercise/strength-and-flexibility-exercises/strength-exercises/"], pasos: [
      p("fuerza101", "zapatilla", "Levantarse de la silla", "Cinco veces, despacio y sin ayudarse de los brazos."),
      p("fuerza102", "montana", "Media sentadilla", "Cinco veces, con la espalda recta y las rodillas en línea con los pies."),
      p("fuerza103", "huella", "Subir los talones", "Cinco veces, apoyándose en el respaldo si hace falta."),
      p("fuerza104", "estrella", "Pierna al lado", "Cinco veces con cada pierna, sin mover la cadera."),
      p("fuerza105", "diana", "Flexiones en la pared", "Tres series de cinco a diez, con los codos cerca del cuerpo."),
      p("fuerza106", "pesa", "Brazos con botellas", "Tres series de cinco con cada brazo.")] },
  { id: "valores", r: "am", o: "escudo", t: "Recordar lo que importa", de: "Greater Good, Berkeley", g: 2, dura: "15 min", que: "Escribir sobre el valor propio más importante. En un estudio citado, la tensión se recuperaba antes de un momento de estrés en quienes lo hacían.",
    fuente: ["Greater Good in Action, Affirming Important Values", "https://ggia.berkeley.edu/practice/affirming_important_values"], pasos: [
      p("valores1", "corazon", "Elegir un valor", "La familia, la creatividad, el humor, la amistad… El que hoy pese más.", { escribe: "Lo que más me importa es…" }),
      p("valores2", "lapiz", "Explicar por qué", "Uno a tres párrafos, con una ocasión en la que fue decisivo.", { min: 12, escribe: "Es importante para mí porque…" })] },
  { id: "activa", r: "am", o: "cuerda", t: "Mañana en movimiento", de: "Organización Mundial de la Salud", g: 3, dura: "27 min", que: "Veintidós minutos de actividad moderada al día suman los 150 semanales que la OMS recomienda como mínimo a los adultos.",
    aviso: "Con una enfermedad del corazón, una lesión o mucho tiempo sin moverse, conviene consultar antes con un médico y empezar por menos.",
    fuente: ["Recomendaciones de la OMS, Organización Panamericana de la Salud", "https://www.paho.org/es/noticias/14-12-2020-opsoms-presento-chile-actualizaciones-nuevas-recomendaciones-actividad-fisica"], pasos: [
      p("activa1", "sol", "Entrar en calor", "Mover las articulaciones y caminar despacio.", { min: 3 }),
      p("activa2", "zapatilla", "Paso vivo", "Caminar deprisa, pedalear o bailar. Es moderado si se puede hablar, pero no cantar.", { min: 22 }),
      p("activa3", "hoja", "Volver a la calma", "Bajar el ritmo y estirar con suavidad.", { min: 2 })] },

  { id: "pausa", r: "md", o: "cometa", t: "Pausa de diez minutos", de: "Albulescu y otros", g: 1, dura: "10 min", que: "Una revisión de 22 muestras con 2.335 personas halló que las pausas breves dan algo más de energía y reducen el cansancio. En tareas muy exigentes conviene alargarlas.",
    fuente: ["Albulescu y otros, 2022", "https://pubmed.ncbi.nlm.nih.gov/36044424/"], pasos: [
      p("pausa1", "portatil", "Dejar la pantalla", "Levantarse y alejarse del lugar de trabajo."),
      p("pausa2", "hoja", "Descansar de verdad", "Estirar, salir a la ventana o charlar. Sin correo ni redes.", { min: 10 }),
      p("pausa3", "diana", "Volver con una sola tarea", "Elegirla antes de sentarse.", { escribe: "Ahora voy a…" })] },
  { id: "sobremesa", r: "md", o: "plato", t: "Paseo después de comer", de: "Buffey y otros, Universidad de Limerick", g: 1, dura: "10 min", que: "Un metaanálisis de siete ensayos halló que interrumpir el tiempo sentado con caminatas suaves reduce la glucosa y la insulina después de las comidas, más que quedarse de pie.",
    aviso: "Si se toma medicación para la diabetes, conviene comentarlo antes con el médico.",
    fuente: ["Buffey y otros, 2022", "https://pubmed.ncbi.nlm.nih.gov/35147898/"], pasos: [
      p("sobremesa1", "zapatilla", "Levantarse de la mesa", "Salir al terminar, antes de llegar al sofá."),
      p("sobremesa2", "huella", "Caminar sin prisa", "Un paseo suave, a un ritmo cómodo.", { min: 10 }),
      p("sobremesa3", "reloj", "Repetir a media tarde", "Otra caminata corta para cortar el rato sentado.", { min: 5 })] },
  { id: "siesta", r: "md", o: "antifaz", t: "Siesta corta", de: "Clínica Mayo", g: 1, dura: "20-30 min", que: "Veinte o treinta minutos a primera hora de la tarde. Una siesta más larga suele dejar aturdido, y después de las tres puede dificultar el sueño nocturno.",
    aviso: "No conviene a quien duerme mal por la noche. Si aparece una necesidad de dormir mayor de lo habitual, es mejor consultarlo con un médico.",
    fuente: ["Clínica Mayo, consejos para la siesta", "https://www.mayoclinic.org/healthy-lifestyle/adult-health/in-depth/napping/art-20048319"], pasos: [
      p("siesta1", "luna", "Preparar el lugar", "Antes de las tres, en una habitación tranquila y oscura."),
      p("siesta2", "cama", "Descansar", "Veinte minutos, con la alarma puesta para no pasar de treinta.", { min: 20 }),
      p("siesta3", "sol", "Despejarse", "Unos minutos antes de volver a algo que exija reflejos.", { min: 5 })] },
  { id: "estirar", r: "md", o: "acordeon", t: "Estirar sin levantarse", de: "Servicio de salud británico, NHS", g: 1, dura: "5 min", que: "Cinco movimientos en la silla para soltar el cuerpo a media tarde. El NHS aconseja hacerlos al menos dos veces por semana, en una silla estable, sin ruedas ni brazos.",
    aviso: "Con dolor, una lesión o dudas, conviene consultar antes con un médico.",
    fuente: ["NHS, ejercicios sentados", "https://www.nhs.uk/live-well/exercise/sitting-exercises/"], pasos: [
      p("estirar1", "corazon", "Abrir el pecho", "Hombros atrás y abajo, brazos a los lados y pecho hacia delante. De cinco a diez segundos, cinco veces."),
      p("estirar2", "reloj", "Girar el tronco", "Con los brazos cruzados sobre los hombros y la cadera quieta. Cinco segundos por lado, cinco veces."),
      p("estirar3", "zapatilla", "Marcha sentada", "Levantar una rodilla y bajarla con control. Cinco veces con cada pierna."),
      p("estirar4", "huella", "Mover los tobillos", "Con la pierna estirada, llevar la punta del pie adelante y atrás. Dos series de cinco con cada pie."),
      p("estirar5", "estrella", "Girar el cuello", "Despacio hacia un hombro y hacia el otro. Cinco segundos por lado, tres veces.")] },
  { id: "naturaleza", r: "md", o: "arbol", t: "Veinte minutos de naturaleza", de: "MaryCarol Hunter, Universidad de Míchigan", g: 2, dura: "20-30 min", que: "En un estudio de ocho semanas con 36 personas y sin grupo de control, el cortisol, ligado al estrés, bajó al pasar un rato al aire libre. El mayor rendimiento por minuto se dio entre los veinte y los treinta.",
    fuente: ["Hunter y otros, 2019", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6458297"], pasos: [
      p("naturaleza1", "movil", "Guardar el móvil", "Sin llamadas, redes ni lectura, como en el estudio."),
      p("naturaleza2", "maceta", "Estar al aire libre", "Un parque basta. Sentarse o pasear, sin convertirlo en ejercicio.", { min: 20 }),
      p("naturaleza3", "lapiz", "Un detalle", "Algo que se haya visto, oído u olido.", { escribe: "Hoy me he fijado en…" })] },
  { id: "newport", r: "md", o: "candado", t: "Cierre de la jornada", de: "Cal Newport", g: 2, dura: "5-15 min", que: "Un cierre fijo del trabajo para no seguir dándole vueltas por la noche. Termina con una frase dicha en voz alta.",
    fuente: ["Cal Newport, Work Shutdown Ritual", "https://calnewport.com/drastically-reduce-stress-with-a-work-shutdown-ritual/"], pasos: [
      p("newport1", "lapiz", "Actualizar las listas", "Pasar las notas sueltas del día a la lista de tareas."),
      p("newport2", "diana", "Revisar la lista entera", "Dar fecha a lo que sea urgente."),
      p("newport3", "calendario", "Mirar dos semanas", "Repasar el calendario de los próximos catorce días."),
      p("newport4", "portatil", "Repasar el plan semanal", "Anotar qué se ha hecho y qué falta."),
      p("newport5", "bocadillo", "Decir la frase de cierre", "Apagar el ordenador y decir: «Jornada cerrada». Desde ese momento, el trabajo espera a mañana.")] },
  { id: "saborear", r: "md", o: "mariposa", t: "Paseo para saborear", de: "Fred Bryant y Joseph Veroff", g: 2, dura: "20 min", que: "Pasear a solas y fijarse en lo agradable. Quienes lo hicieron a diario durante una semana ganaron más felicidad que quienes paseaban sin ese propósito o atendiendo a lo negativo.",
    fuente: ["Greater Good in Action, Savoring Walk", "https://ggia.berkeley.edu/practice/savoring_walk"], pasos: [
      p("saborear1", "calendario", "Un camino distinto", "Elegir una ruta que no sea la de ayer, para no darla por vista."),
      p("saborear2", "huella", "Fijarse en lo bueno", "Buscar cosas agradables: una luz, un sonido, un olor. Pararse en cada una y pensar por qué gusta.", { min: 20 }),
      p("saborear3", "lapiz", "Guardar una", "La que se quiere recordar.", { escribe: "Hoy me ha gustado…" })] },
  { id: "arte", r: "md", o: "caballete", t: "Tarde creativa", de: "Girija Kaimal, Universidad Drexel", g: 2, dura: "45 min", que: "Tras 45 minutos creando, a tres de cada cuatro participantes les bajó el cortisol, la hormona del estrés, tuvieran o no experiencia. Es un estudio con 39 adultos y sin grupo de control.",
    fuente: ["Universidad Drexel, 2016", "https://drexel.edu/news/archive/2016/June/Art_Hormone_Levels_Lower"], pasos: [
      p("arte1", "paleta", "Elegir un material", "Lápices, barro, papel para recortar: lo que haya a mano."),
      p("arte2", "lapiz", "Crear sin juzgar", "Sin modelo y sin buscar un buen resultado.", { min: 45 }),
      p("arte3", "bocadillo", "Mirarlo", "Poner un título a lo que ha salido.", { escribe: "Se titula…" })] },
  { id: "baile", r: "md", o: "bola", t: "Bailar un rato", de: "Michael Noetel, Universidad de Queensland", g: 2, dura: "15 min", que: "Una revisión de 218 ensayos sobre ejercicio y depresión halló un efecto notable del baile, aunque con solo cinco estudios, casi todos con mujeres jóvenes. La duración es una propuesta de Ritmia.",
    aviso: "No sustituye un tratamiento. Ante una depresión, conviene hablar con un profesional.",
    fuente: ["Universidad de Queensland, 2024", "https://news.uq.edu.au/2024-03-01-running-or-yoga-can-help-beat-depression-research-shows"], pasos: [
      p("baile1", "nota", "Elegir la música", "Tres o cuatro canciones que inviten a moverse."),
      p("baile2", "zapatilla", "Bailar", "Sin pasos ni espejo. Mejor si acelera un poco la respiración.", { min: 12 }),
      p("baile3", "vaso", "Recuperar", "Bajar el ritmo y beber agua.", { min: 3 })] },
  { id: "tuper", r: "md", o: "tuper", t: "Cocinar para varios días", de: "Universidad de Harvard", g: 2, dura: "1-2 h", que: "Un rato de cocina que deja resueltas las comidas de los próximos días. Es una guía práctica de la escuela de salud pública de Harvard. La duración es orientativa.",
    fuente: ["Harvard, The Nutrition Source, guía para cocinar por adelantado", "https://nutritionsource.hsph.harvard.edu/meal-prep/"], pasos: [
      p("tuper1", "calendario", "Decidir el menú", "Dos o tres platos y su lista de la compra.", { escribe: "Esta semana cocino…" }),
      p("tuper2", "olla", "Empezar por lo más lento", "Legumbres, cereales integrales, carnes y verduras al horno."),
      p("tuper3", "manzana", "Dejar lista la base", "Mientras se cocina: lavar hojas, cortar fruta y cocer huevos."),
      p("tuper4", "reloj", "Repartir y fechar", "En la nevera, guisos y carnes cocinadas aguantan de tres a cuatro días. Lo demás, al congelador con la fecha.")] },
  { id: "circuito", r: "md", o: "yunque", t: "Circuito de siete minutos", de: "International Journal of Exercise Science", g: 3, dura: "10 min", que: "Doce ejercicios con el peso del cuerpo: treinta segundos cada uno y cinco de descanso. En un estudio pequeño, con doce jóvenes activos, las pulsaciones subieron más que con siete minutos intensos de bicicleta.",
    aviso: "Es intenso. No es adecuado con una enfermedad cardiovascular, durante el embarazo ni con lesiones sin consultarlo antes. Si aparece dolor o mareo, hay que parar.",
    fuente: ["Circuito con el peso corporal, 2020", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7039495"], pasos: [
      p("circuito1", "zapatilla", "Los cuatro primeros", "Saltos de tijera, sentadilla contra la pared, flexiones y abdominales.", { min: 2 }),
      p("circuito2", "pesa", "Los cuatro centrales", "Subir a un escalón, sentadillas, fondos de tríceps y plancha.", { min: 2 }),
      p("circuito3", "llama", "Los cuatro últimos", "Rodillas arriba, zancadas, flexión con giro y plancha lateral.", { min: 3 }),
      p("circuito4", "hoja", "Volver a la calma", "Caminar y respirar hasta recuperar el pulso.", { min: 3 })] },

  { id: "balance", r: "pm", serie: true, o: "estrella", t: "Balance del día", de: "La rutina del creador de Ritmia", g: 1, dura: "15 min", que: "Comprobar si se ha cumplido lo escrito por la mañana, puntuarse y dar las gracias. Va bien con «El día por escrito», aunque también se puede seguir sola.", pasos: [
      p("auto", "bocadillo", "Autosugestión", "Leer las frases propias."),
      p("pepis", "escoba", "Personalidades", "Si el día ha sido como se escribió y si se ha evitado cada cosa."),
      p("review", "telefono", "Comunicación", "Qué ha ido bien y qué se puede mejorar."),
      p("facetas", "cumbre", "Facetas del 1 al 5", "Valentía, disciplina, resiliencia y las demás, con una frase."),
      p("stretch", "zapatilla", "Estiramiento", "Unos minutos con temporizador."),
      p("thanks", "estrella", "Agradecimiento", "Dar las gracias por escrito.")] },
  { id: "seligman", r: "pm", o: "tarro", t: "Tres cosas buenas", de: "Martin Seligman", g: 1, dura: "10 min", que: "Anotar tres cosas que han ido bien y su causa. En el estudio de 2005, una semana de práctica se asoció con más bienestar hasta seis meses después.",
    fuente: ["Seligman, Steen, Park y Peterson, 2005", "https://psykologtidsskriftet.no/fagartikkel/2005/10/positive-psychology-progress-empirical-validation-interventions"], pasos: [
      p("seligman1", "estrella", "La primera", "Algo que ha ido bien hoy y por qué ha ocurrido.", { escribe: "Ha ido bien… porque…" }),
      p("seligman2", "estrella", "La segunda", "También valen las cosas pequeñas.", { escribe: "Ha ido bien… porque…" }),
      p("seligman3", "estrella", "La tercera", "La causa importa tanto como el hecho.", { escribe: "Ha ido bien… porque…" })] },
  { id: "scullin", r: "pm", o: "tablilla", t: "Vaciar la mente", de: "Universidad de Baylor", g: 1, dura: "5 min", que: "Escribir lo pendiente antes de dormir. En un estudio con 57 jóvenes, quienes lo hicieron se durmieron unos nueve minutos antes que quienes anotaron lo ya hecho.",
    fuente: ["Scullin y otros, 2018", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5758411"], pasos: [
      p("scullin1", "lapiz", "Lista de lo pendiente", "Cinco minutos para anotar las tareas de mañana y de los próximos días.", { min: 5, escribe: "Mañana: …" }),
      p("scullin2", "luna", "Dejar la lista y acostarse", "Lo escrito ya no hace falta recordarlo.")] },
  { id: "neff", r: "pm", o: "vela", t: "Pausa de autocompasión", de: "Kristin Neff, Universidad de Texas", g: 1, dura: "5 min", que: "Tratarse como se trataría a un amigo después de un mal momento. Forma parte de un programa de ocho semanas evaluado en un ensayo.",
    aviso: "Conviene empezar por una dificultad moderada. Si el malestar es intenso o persiste, lo adecuado es acudir a un profesional.",
    fuente: ["Greater Good in Action, Self-Compassion Break", "https://ggia.berkeley.edu/practice/self_compassion_break"], pasos: [
      p("neff1", "gota", "Reconocerlo", "Recordar algo que hoy ha costado y decirse: «Este es un momento difícil»."),
      p("neff2", "bocadillo", "No es solo cosa mía", "Decirse: «La dificultad forma parte de la vida; a otras personas también les ocurre»."),
      p("neff3", "corazon", "Con amabilidad", "Una mano en el pecho y una frase amable, la que se le diría a un amigo.", { escribe: "Hoy me digo…" })] },
  { id: "leer", r: "pm", o: "lampara", t: "Leer en la cama", de: "The People's Trial, Universidad de Galway", g: 1, dura: "15-30 min", que: "En un ensayo con 991 personas, el 42 % de quienes leyeron un libro antes de dormir durante una semana notó que dormía mejor, frente al 28 % de quienes no leyeron.",
    fuente: ["Finucane y otros, 2021", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8740874"], pasos: [
      p("leer1", "vaso", "Una hora antes", "Sin comida ni bebidas con cafeína."),
      p("leer2", "libro", "Leer", "Un libro que apetezca, ya en la cama.", { min: 15 }),
      p("leer3", "luna", "Apagar la luz", "A la hora de siempre, aunque el capítulo quede a medias.")] },
  { id: "vinculo", r: "pm", o: "marco", t: "Recordar un buen vínculo", de: "Greater Good, Berkeley", g: 1, dura: "10 min", que: "Escribir sobre un momento de verdadera cercanía con alguien. En el estudio citado, quienes lo hicieron se sintieron más unidos a los demás y con más ganas de ayudar.",
    fuente: ["Greater Good in Action, Feeling Connected", "https://ggia.berkeley.edu/index.php/practice/feeling_connected"], pasos: [
      p("vinculo1", "corazon", "Elegir el momento", "Una ocasión concreta en la que hubo una conexión fuerte con otra persona. Cada vez, una distinta."),
      p("vinculo2", "lapiz", "Contarlo", "Qué pasó y por qué unió tanto.", { min: 10, escribe: "Me sentí cerca de… cuando…" })] },
  { id: "musica", r: "pm", o: "arpa", t: "Música para dormir", de: "Kira Jespersen y otros, Cochrane", g: 1, dura: "25-60 min", que: "Una revisión de 13 ensayos con 1.007 personas con insomnio halló que escuchar música a diario mejora la calidad del sueño que ellas mismas perciben. Las mediciones objetivas no mostraron cambios.",
    fuente: ["Jespersen y otros, 2022, revisión Cochrane", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9400393"], pasos: [
      p("musica1", "nota", "Preparar la lista", "Música tranquila y conocida, a volumen bajo y con apagado automático."),
      p("musica2", "movil", "Dejar el móvil lejos", "Que suene sin tener la pantalla delante."),
      p("musica3", "auriculares", "Escuchar en la cama", "Con la luz apagada, sin hacer nada más.", { min: 25 })] },
  { id: "escaner", r: "pm", o: "maniqui", t: "Recorrido por el cuerpo", de: "Greater Good, Berkeley", g: 1, dura: "5 min", que: "Llevar la atención de los pies a la cara y soltar cada zona. En los estudios citados, con sesiones más largas, bajaron la ansiedad y el estrés.",
    fuente: ["Greater Good in Action, Body Scan Meditation", "https://ggia.berkeley.edu/practice/body_scan_meditation"], pasos: [
      p("escaner1", "hoja", "Acomodarse", "Sentarse y cerrar los ojos, o dejar la mirada quieta."),
      p("escaner2", "huella", "De los pies a la espalda", "Notar el apoyo de los pies, las piernas y la espalda.", { min: 2 }),
      p("escaner3", "corazon", "Del vientre a la cara", "Aflojar el vientre, las manos, los hombros, el cuello y la mandíbula.", { min: 2 }),
      p("escaner4", "gota", "Volver despacio", "Unas respiraciones profundas y abrir los ojos.", { min: 1 })] },
  { id: "lenta", r: "pm", o: "molinillo", t: "Respiración lenta", de: "Sylvain Laborde, Universidad del Deporte de Colonia", g: 2, dura: "15 min", que: "Unas seis respiraciones por minuto. En un ensayo con 64 jóvenes, quienes lo hicieron cada noche durante un mes mejoraron la calidad del sueño; quienes miraron redes sociales, no.",
    aviso: "Si aparece mareo, basta con volver a respirar con normalidad.",
    fuente: ["Laborde y otros, 2019", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6406675"], pasos: [
      p("lenta1", "luna", "Acomodarse", "Con poca luz y el móvil lejos."),
      p("lenta2", "hoja", "Respirar despacio", "Inspirar por la nariz unos cuatro segundos y medio y soltar el aire por la boca, con los labios casi cerrados, en cinco y medio.", { min: 15 })] },
  { id: "ducha", r: "pm", o: "banera", t: "Ducha templada", de: "Shahab Haghayegh, Universidad de Texas", g: 2, dura: "10 min", que: "Una revisión de 17 estudios relaciona el baño o la ducha a unos 40 °C, una o dos horas antes de acostarse, con un sueño de mejor calidad.",
    aviso: "Con problemas de tensión o de corazón, o durante el embarazo, conviene consultar antes con un médico.",
    fuente: ["Haghayegh y otros, 2019, explicado en NPR", "https://www.npr.org/sections/health-shots/2019/07/25/745010965/a-warm-bedtime-bath-can-help-you-cool-down-and-sleep-better"], pasos: [
      p("ducha1", "reloj", "Una o dos horas antes", "Elegir la hora contando desde el momento de acostarse."),
      p("ducha2", "gota", "Agua caliente, sin quemar", "Diez minutos bastan. También sirve un baño de pies.", { min: 10 }),
      p("ducha3", "luna", "Dejar que el cuerpo se enfríe", "Esa bajada de temperatura ayuda a conciliar el sueño.")] },
  { id: "muscular", r: "pm", o: "muelle", t: "Relajación muscular", de: "Departamento de Veteranos de EE. UU.", g: 2, dura: "10-15 min", que: "Tensar cada grupo de músculos unos cinco segundos al inspirar y soltarlo de golpe al espirar, notando la diferencia.",
    aviso: "No se recomienda con lesiones graves, espasmos o problemas de espalda sin consultarlo antes. Si una zona duele, se omite.",
    fuente: ["Whole Health Library, relajación muscular progresiva", "https://www.va.gov/WHOLEHEALTHLIBRARY/tools/progressive-muscle-relaxation.asp"], pasos: [
      p("muscular1", "pesa", "Manos y brazos", "Apretar los puños y los brazos; soltar.", { min: 3 }),
      p("muscular2", "bocadillo", "Cara y cuello", "Frente, ojos, mandíbula y cuello, con poca fuerza.", { min: 3 }),
      p("muscular3", "corazon", "Hombros y tronco", "Subir los hombros, tensar el abdomen y soltar.", { min: 3 }),
      p("muscular4", "huella", "Piernas y pies", "Muslos, gemelos y pies. Terminar quieto unos instantes.", { min: 3 })] },
  { id: "pareja", r: "pm", o: "anillos", t: "Reencuentro en pareja", de: "Instituto Gottman", g: 2, dura: "1 h", que: "Tres de los rituales que propone el instituto de John y Julie Gottman para mantener la cercanía. Es consejo de especialistas, no el resultado de un ensayo.",
    fuente: ["Instituto Gottman, cinco rituales para reconectar", "https://www.gottman.com/blog/5-rituals-reconnect-relationship/?e-page-e7b509d=2"], pasos: [
      p("pareja1", "olla", "Cenar sin pantallas", "Los dos a la mesa, con los móviles en otra habitación."),
      p("pareja2", "bocadillo", "Hablar del día", "Media hora para contar las preocupaciones de fuera de la relación y escucharse.", { min: 30 }),
      p("pareja3", "corazon", "Un beso de seis segundos", "O un abrazo largo, si se prefiere.")] },
  { id: "activas", r: "pm", o: "metronomo", t: "Noche con pausas activas", de: "BMJ Open Sport & Exercise Medicine", g: 2, dura: "3 min cada media hora", que: "En un ensayo con 28 adultos de 18 a 40 años, levantarse tres minutos cada media hora durante la tarde-noche se tradujo en 27 minutos más de sueño que seguir sentados. Es un estudio pequeño, en laboratorio.",
    aviso: "Con una lesión o dolor, conviene consultar antes con un médico.",
    fuente: ["Grupo BMJ, 2024", "https://bmjgroup.com/resistance-exercise-activity-breaks-at-night-may-improve-sleep-length/"], pasos: [
      p("activas1", "crono", "Poner un aviso", "Uno cada media hora desde el final de la tarde."),
      p("activas2", "zapatilla", "Tres minutos de pie", "Sentadillas a la silla, subir los talones y levantar las rodillas: veinte segundos de cada, tres vueltas.", { min: 3 }),
      p("activas3", "estrella", "Repetir", "En cada pausa, lo mismo. Marcar al terminar la última.")] },
  { id: "higiene", r: "pm", o: "buho", t: "Preparar el sueño", de: "Clínica Mayo", g: 3, dura: "Desde la cena", que: "Los consejos básicos para dormir bien, en orden. Exige renunciar a las pantallas y mantener el horario también el fin de semana.",
    fuente: ["Clínica Mayo, seis pasos para dormir mejor", "https://www.mayoclinic.org/healthy-lifestyle/adult-health/in-depth/sleep/art-20048379"], pasos: [
      p("higiene1", "olla", "Cena ligera", "Sin comidas copiosas, alcohol ni cafeína cerca de la hora de dormir."),
      p("higiene2", "movil", "Pantallas fuera", "Cambiarlas por algo tranquilo, como un baño."),
      p("higiene3", "cama", "Dormitorio fresco y oscuro", "Bajar la temperatura, la luz y el ruido."),
      p("higiene4", "lapiz", "Dejar las preocupaciones por escrito", "Anotarlas y aplazarlas hasta mañana.", { escribe: "Mañana me ocuparé de…" }),
      p("higiene5", "reloj", "La hora de siempre", "Acostarse a la misma hora. Si el sueño no llega en unos veinte minutos, levantarse y hacer algo relajante.")] },
];

/** Hábitos y técnicas se activan como un hábito más: su id es el de la ficha con «cr-» delante y pesan en la nota según su grado. */
export const HABITOS: Tecnica[] = [
  { id: "conversacion", o: "latas", t: "Una buena conversación", de: "Jeffrey Hall, Universidad de Kansas", g: 1, dura: "Un rato al día", que: "Ponerse al día, bromear, escuchar o hacer un cumplido sincero a alguien cercano. En tres estudios con más de 900 personas, una sola conversación así mejoró el bienestar al final del día; cara a cara, más.", fuente: ["Universidad de Kansas, 2023", "https://news.ku.edu/2023/02/01/just-one-quality-conversation-friend-boosts-daily-well-being-0"], min: "Una llamada" },
  { id: "silla", o: "silla", t: "Levantarse cada media hora", de: "Keith Diaz, Universidad de Columbia", g: 1, dura: "5 min cada vez", que: "Caminar cinco minutos por cada media hora sentado redujo un 58 % el pico de glucosa tras una comida copiosa y también la tensión. Es un ensayo pequeño, con once adultos.", fuente: ["Universidad de Columbia, 2023", "https://www.cuimc.columbia.edu/node/25711"], min: "Una vez por hora" },
  { id: "cafe", o: "taza", t: "Último café, nueve horas antes", de: "Carissa Gardiner y otros", g: 1, dura: "Un límite de hora", que: "Una revisión de 24 estudios calcula que, para no perder sueño, el último café debe tomarse al menos 8,8 horas antes de acostarse. Para dormir a las once, hacia las dos.", fuente: ["Gardiner y otros, 2023", "https://eprints.leedsbeckett.ac.uk/id/eprint/9625"] },
  { id: "nueces", o: "bellota", t: "Un puñado de frutos secos", de: "Ying Bao, Universidad de Harvard", g: 1, dura: "30 g al día", que: "En casi 119.000 personas seguidas unos treinta años, tomarlos a diario se asoció a un 20 % menos de mortalidad. Es una asociación, y parte de la financiación fue del sector.", aviso: "No apto para personas con alergia a los frutos secos.", fuente: ["Universidad de Harvard, 2013", "https://news.harvard.edu/gazette/story/2013/11/eating-nuts-reduces-risk-of-death/"] },
  { id: "equilibrio", o: "flamenco", t: "Equilibrio a una pierna", de: "Claudio Gil Araújo", g: 1, dura: "2 min", que: "Diez segundos sobre cada pie, varias veces. En 1.702 personas de 51 a 75 años, no lograrlo se asoció a más mortalidad; el autor recomienda entrenar el equilibrio un par de minutos al día.", aviso: "Siempre junto a una pared o un mueble firme para poder apoyarse.", fuente: ["Araújo y otros, 2022, en NBC News", "https://www.nbcnews.com/health/health-news/10-second-balance-test-may-predict-longevity-rcna34585"], min: "Una vez por pierna" },
  { id: "dientes", o: "cepillo", t: "Dientes: dos veces, dos minutos", de: "Asociación Dental Americana", g: 1, dura: "5 min", que: "Cepillado con pasta con flúor dos minutos, dos veces al día, y limpieza entre los dientes una vez al día con hilo, cepillo interdental o irrigador.", fuente: ["ADA, cuidado bucal en casa", "https://www.ada.org/resources/ada-library/oral-health-topics/home-care"], meta: { n: 2, unit: "veces" } },
  { id: "abrazo", o: "osito", t: "Un abrazo", de: "Michael Murphy, Universidad Carnegie Mellon", g: 1, dura: "Un momento", que: "En 404 adultos entrevistados catorce noches seguidas, los días con un conflicto afectaban menos al ánimo si habían recibido un abrazo. Es una asociación.", fuente: ["Murphy y otros, 2018", "https://www.eurekalert.org/news-releases/596474"] },
  { id: "sinmovil", o: "farol", t: "Media hora sin móvil al acostarse", de: "He y otros, Shanghái", g: 1, dura: "30 min", que: "En un ensayo piloto con 38 estudiantes que dormían mal, dejarlo media hora antes durante cuatro semanas adelantó el sueño unos doce minutos y lo alargó unos dieciocho.", fuente: ["He y otros, 2020", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7010281"], min: "10 minutos" },
  { id: "gracias", o: "ramo", t: "Dar las gracias a alguien", de: "Amit Kumar y Nicholas Epley", g: 1, dura: "1 min", que: "Un mensaje o unas palabras. En cuatro experimentos con cartas de agradecimiento, quien escribía infravaloraba la alegría que causaba y exageraba lo incómodo que resultaría.", fuente: ["Universidad de Chicago, 2018", "https://www.chicagobooth.edu/media-relations-and-communications/press-releases/expressing-your-gratitude-is-more-powerful-than-you-think"] },
  { id: "aceite", o: "aceitera", t: "Aceite de oliva a diario", de: "Marta Guasch-Ferré, Universidad de Harvard", g: 1, dura: "Media cucharada", que: "Mejor en lugar de mantequilla, margarina o mayonesa. En unas 92.000 personas, más de siete gramos al día se asociaron a un 19 % menos de mortalidad. No demuestra la causa.", fuente: ["Universidad de Harvard, 2022", "https://hsph.harvard.edu/news/press-releases/higher-olive-oil-consumption-linked-with-lower-risk-of-premature-death/"] },
  { id: "protector", o: "sombrilla", t: "Protector solar cada mañana", de: "Adele Green, Instituto QIMR", g: 1, dura: "2 min", que: "De amplio espectro. En un ensayo de cuatro años con 903 adultos, usarlo a diario redujo un 24 % el envejecimiento de la piel frente a usarlo a voluntad.", fuente: ["Hughes y otros, 2013, Colegio Americano de Médicos", "https://www.acponline.org/acp-newsroom/daily-sunscreen-use-slows-skin-aging-even-in-middle-age"] },
  { id: "hora", o: "despertador", t: "Levantarse a la misma hora", de: "Daniel Windred y otros", g: 2, dura: "Todos los días", que: "En casi 61.000 personas, la regularidad del sueño predijo la mortalidad mejor que las horas dormidas. Es una asociación: no demuestra la causa.", fuente: ["Windred y otros, 2024", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10782501/"], min: "Con una hora de margen" },
  { id: "dormir", o: "almohada", t: "Dormir siete horas", de: "Academia Americana de Medicina del Sueño", g: 2, dura: "7 h o más", que: "Es lo que quince especialistas, tras revisar miles de artículos, recomiendan de forma habitual a los adultos de 18 a 60 años.", fuente: ["Watson y otros, 2015", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4434546/"] },
  { id: "raciones", o: "zanahoria", t: "Cinco raciones de fruta y verdura", de: "Universidad de Harvard", g: 2, dura: "En las comidas", que: "Dos de fruta y tres de verdura. Con datos de unos dos millones de personas, se asocian a un 13 % menos de mortalidad que dos raciones. El zumo y la patata no cuentan.", fuente: ["Wang y otros, 2021, American Heart Association", "https://newsroom.heart.org/news/the-right-5-a-day-mix-is-2-fruit-and-3-vegetable-servings-for-longer-life"], meta: { n: 5, unit: "raciones" } },
  { id: "lectura30", o: "gafas", t: "Leer un libro media hora", de: "Becca Levy, Universidad de Yale", g: 2, dura: "30 min", que: "En 3.635 personas seguidas hasta doce años, leer libros se asoció a un 20 % menos de mortalidad. Es una asociación, no una prueba de causa.", fuente: ["Bavishi, Slade y Levy, 2016", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5105607"], meta: { n: 30, unit: "min" } },
  { id: "impulsos", o: "escalera", t: "Tres esfuerzos de un minuto", de: "Emmanuel Stamatakis, Universidad de Sídney", g: 2, dura: "1-2 min cada uno", que: "Subir escaleras deprisa o apretar el paso. En 25.241 personas que no hacían deporte, tres al día se asociaron a cerca de un 40 % menos de mortalidad.", aviso: "Con una enfermedad del corazón o mucho tiempo sin moverse, conviene consultar antes con un médico.", fuente: ["Stamatakis y otros, 2022", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9800274"], meta: { n: 3, unit: "veces" } },
  { id: "aficion", o: "guitarra", t: "Un rato para una afición", de: "Karen Mak, University College de Londres", g: 2, dura: "30 min", que: "En 93.263 personas mayores de 16 países, tener una afición se asoció a menos síntomas de depresión y a más felicidad y satisfacción con la vida. No demuestra la causa.", fuente: ["Mak y otros, 2023", "https://www.eurekalert.org/news-releases/1001053"], min: "10 minutos" },
  { id: "cocinar", o: "sarten", t: "Cenar algo hecho en casa", de: "Julia Wolfson, Universidad Johns Hopkins", g: 2, dura: "Cada noche", que: "Entre más de 9.000 adultos, quienes cocinaban la cena seis o siete días por semana tomaban al día menos calorías, azúcar y grasa que quienes casi nunca cocinaban. Es una asociación.", fuente: ["Universidad Johns Hopkins, 2015", "https://hub.jhu.edu/gazette/2015/january-february/currents-home-cooking-is-healthier"], min: "Un plato sencillo" },
  { id: "once", o: "silbato", t: "Once minutos a paso ligero", de: "Soren Brage, Universidad de Cambridge", g: 2, dura: "11 min", que: "Un ritmo que permita hablar. Una revisión con más de 30 millones de personas asocia 75 minutos semanales de actividad moderada a un 23 % menos de muertes prematuras.", fuente: ["Universidad de Cambridge, 2023", "https://www.cam.ac.uk/research/news/daily-11-minute-brisk-walk-enough-to-reduce-risk-of-early-death"], meta: { n: 11, unit: "min" }, min: "5 minutos" },
  { id: "fibra", o: "espiga", t: "Fibra en cada comida", de: "Jim Mann, Universidad de Otago", g: 2, dura: "En las comidas", que: "Legumbres, cereales integrales, verdura o fruta, hasta sumar de 25 a 29 gramos al día. Comer más fibra se asocia a entre un 15 y un 30 % menos de mortalidad.", fuente: ["The Lancet, 2019", "https://www.eurekalert.org/news-releases/720345"], meta: { n: 3, unit: "comidas" } },
  { id: "pasos", o: "bota", t: "Siete mil pasos", de: "Melody Ding, Universidad de Sídney", g: 3, dura: "A lo largo del día", que: "Una revisión de 57 estudios asocia 7.000 pasos diarios a un 47 % menos de mortalidad que 2.000, casi lo mismo que 10.000.", fuente: ["Ding y otros, 2025, Universidad de Sídney", "https://www.sydney.edu.au/news-opinion/news/2025/07/24/rethink-the-10000-a-day-step-goal-study-suggests.html"], min: "4.000 pasos" },
  { id: "redes", o: "enchufe", t: "Redes, media hora como máximo", de: "Melissa Hunt, Universidad de Pensilvania", g: 3, dura: "30 min al día", que: "En un experimento con 143 universitarios, limitar tres redes a diez minutos cada una durante tres semanas redujo la soledad y los síntomas de depresión.", fuente: ["Universidad de Pensilvania, 2018", "https://penntoday.upenn.edu/news/social-media-use-increases-depression-and-loneliness"], min: "Una hora" },
  { id: "aprender", o: "cubo", t: "Aprender algo difícil", de: "Denise Park, Universidad de Texas en Dallas", g: 3, dura: "30 min", que: "Una habilidad nueva que exija esfuerzo. En 221 mayores de 60 años, aprender fotografía o costura mejoró la memoria; las actividades conocidas, no. Dedicaban quince horas semanales, mucho más que aquí.", fuente: ["Association for Psychological Science, 2013", "https://www.psychologicalscience.org/news/releases/learning-new-skills-keeps-an-aging-mind-sharp.html"], meta: { n: 30, unit: "min" }, min: "10 minutos" },
];
export const TECNICAS: Tecnica[] = [
  { id: "minimo", o: "domino", t: "Hábito mínimo", de: "BJ Fogg", g: 1, dura: "30 segundos", que: "«Después de [algo que ya hago], haré [algo minúsculo]». La acción nueva dura medio minuto como mucho, se une a una que ya existe y se celebra al terminar.", fuente: ["Método Tiny Habits, Xavier University", "https://www.xavier.edu/wellbeing/documents/tinyhabitsguide.pdf"] },
  { id: "sientonces", o: "senal", t: "Plan «si… entonces»", de: "Peter Gollwitzer", g: 1, dura: "2 min", que: "Decidir de antemano la respuesta: «si son las cinco y es lunes, entonces salgo a correr». Un metaanálisis de 94 estudios halló un efecto de medio a grande en el logro de metas.", fuente: ["Gollwitzer y Sheeran, 2006, resumen del National Cancer Institute", "https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions"] },
  { id: "suspiro", o: "globo", t: "Suspiro cíclico", de: "Universidad de Stanford", g: 1, dura: "5 min", que: "Inspirar por la nariz, dar una segunda inspiración corta y soltar el aire despacio por la boca. Cinco minutos al día mejoraron el ánimo más que meditar en un ensayo de un mes con 111 personas.", fuente: ["Balban y otros, 2023", "https://pubmed.ncbi.nlm.nih.gov/36630953/"], min: "1 minuto" },
  { id: "paseo", o: "bombilla", t: "Paseo para pensar", de: "Oppezzo y Schwartz, Stanford", g: 1, dura: "5-16 min", que: "Llevar una pregunta abierta a un paseo corto. Caminar aumentó la producción de ideas un 60 % de media; para problemas con una sola respuesta no ayuda.", fuente: ["Universidad de Stanford, 2014", "https://news.stanford.edu/stories/2014/04/walking-vs-sitting-042414"], min: "5 minutos" },
  { id: "ojos", o: "ojo", t: "Regla 20-20-20", de: "Academia Americana de Oftalmología", g: 1, dura: "20 segundos", que: "Cada veinte minutos de pantalla, mirar veinte segundos algo que esté a unos seis metros. Ante una pantalla se parpadea entre un tercio y la mitad menos.", fuente: ["Academia Americana de Oftalmología, 2019", "https://aao.org/newsroom/news-releases/detail/protect-your-eyes-from-too-much-screen-time"], min: "Una vez por hora" },
  { id: "nombre", o: "espejo", t: "Hablarse por el nombre", de: "Jason Moser y Ethan Kross", g: 1, dura: "1 min", que: "Ante un disgusto, pensar en tercera persona: «¿por qué está molesta Ana?», con el propio nombre. En dos experimentos redujo la reacción emocional del cerebro sin más esfuerzo.", fuente: ["Universidad Estatal de Míchigan, 2017", "https://msutoday.msu.edu/news/2017/07/talking-to-yourself-in-the-third-person-can-help-you-control-stressful-emotions"] },
  { id: "lejos", o: "caja", t: "El móvil, en otra habitación", de: "Adrian Ward, Universidad de Texas", g: 1, dura: "Mientras se trabaja", que: "En dos experimentos con casi 800 personas, quienes lo dejaron fuera rindieron mejor en pruebas de atención que quienes lo tenían en la mesa, aunque estuviera en silencio.", fuente: ["Universidad de Texas, 2017", "https://news.utexas.edu/2017/06/26/the-mere-presence-of-your-smartphone-reduces-brain-power"], min: "Durante una tarea" },
  { id: "etiquetar", o: "etiqueta", t: "Poner nombre a la emoción", de: "Matthew Lieberman, UCLA", g: 1, dura: "10 segundos", que: "Decir o escribir «estoy enfadado» o «esto es miedo». En un estudio con 30 personas, nombrar la emoción redujo la respuesta de la amígdala. Su autor prevé un efecto modesto.", fuente: ["UCLA, 2007", "https://www.uclahealth.org/news/release/putting-feelings-into-words-produces-therapeutic-effects-in-the-brain-ucla-neuroimaging-study-supports-ancient-buddhist-teachings"] },
  { id: "emocion", o: "trompeta", t: "De los nervios a la ilusión", de: "Alison Wood Brooks, Universidad de Harvard", g: 1, dura: "10 segundos", que: "Antes de algo que impone, decir en voz alta «estoy emocionado» en vez de «debo calmarme». En los experimentos mejoró la puntuación al hablar en público, en matemáticas y al cantar.", fuente: ["Asociación Americana de Psicología, 2013", "https://www.apa.org/news/press/releases/2013/12/performance-anxiety"] },
  { id: "seguimiento", o: "grafica", t: "Anotar el avance", de: "Benjamin Harkin, Universidad de Sheffield", g: 1, dura: "1 min", que: "Apuntar cada día cuánto se ha avanzado hacia una meta. En 138 estudios con 19.951 personas, seguir el progreso ayudó a cumplirla; más si se escribe o se cuenta a alguien.", fuente: ["Asociación Americana de Psicología, 2015", "https://www.apa.org/news/press/releases/2015/10/progress-goals"] },
  { id: "noticias", o: "megafono", t: "Celebrar lo bueno de otro", de: "Shelly Gable", g: 1, dura: "5 min", que: "Preguntar a alguien por algo bueno que le haya pasado y responder con interés: mirar a los ojos, alegrarse y pedir detalles. En parejas se asoció a una relación mejor.", fuente: ["Greater Good in Action, Capitalizing on Positive Events", "https://ggia.berkeley.edu/practice/capitalizing_on_positive_events"] },
  { id: "woop", o: "brujula", t: "WOOP", de: "Gabriele Oettingen", g: 2, dura: "10 min", que: "Cuatro pasos: deseo, resultado, obstáculo y plan. Se imagina el logro y, acto seguido, el obstáculo propio que lo impediría; se cierra con «si aparece, entonces…».", fuente: ["Guía WOOP, Universidad de Nebraska Omaha", "https://www.unomaha.edu/maverick-advising-center/_files/advising-res-handouts/woop.pdf"] },
  { id: "rana", o: "rana", t: "Lo más difícil, primero", de: "Brian Tracy", g: 2, dura: "Primera hora", que: "La «rana» es la tarea más importante, la que más se tiende a aplazar. Se hace antes que ninguna otra; si hay dos, se empieza por la peor.", fuente: ["Brian Tracy, Eat That Frog!", "https://www.bkconnection.com/static/Eat-That-Frog-EXCERPT.pdf"] },
  { id: "recuerdo", o: "tarjetas", t: "Recuerdo activo", de: "Roediger y Karpicke", g: 2, dura: "15 min", que: "Cerrar los apuntes y escribir de memoria todo lo posible, en lugar de releer. A los dos días y a la semana se recuerda bastante más.", fuente: ["Roediger y Karpicke, 2006", "https://pubmed.ncbi.nlm.nih.gov/16507066/"], min: "5 minutos" },
  { id: "tentacion", o: "helado", t: "Deber con premio", de: "Katy Milkman, Wharton", g: 2, dura: "Lo que dure la tarea", que: "Reservar un capricho para el momento de hacer lo que cuesta. En un ensayo con 226 personas, quienes solo podían oír sus audiolibros en el gimnasio fueron un 51 % más. El efecto bajó tras las vacaciones.", fuente: ["Universidad de Pensilvania, 2014", "https://penntoday.upenn.edu/2014-01-16/research/guilty-pleasures-and-obtaining-goals"] },
  { id: "repaso", o: "abaco", t: "Repaso espaciado", de: "Cepeda y otros", g: 2, dura: "10 min", que: "Repasar tras una pausa, no de seguido. Para recordar algo dentro de una semana, la pausa ideal es de uno a tres días; para dentro de un año, de tres a cinco semanas. Se probó con más de 1.350 personas.", fuente: ["Cepeda y otros, 2008", "https://pubmed.ncbi.nlm.nih.gov/19076480/"], min: "5 minutos" },
  { id: "lotes", o: "campana", t: "Avisos, tres veces al día", de: "Nicholas Fitz y Kostadin Kushlev", g: 2, dura: "Un ajuste", que: "Revisar las notificaciones a tres horas fijas, por ejemplo a las nueve, a las tres y a las nueve. En dos semanas con más de 200 personas mejoró el ánimo y bajó el estrés; quitarlas del todo dio más ansiedad.", fuente: ["Fitz y otros, 2019", "https://communities.springernature.com/posts/batching-notifications-can-improve-attention-well-being-and-productivity"], meta: { n: 3, unit: "revisiones" } },
  { id: "escuchar", o: "estetoscopio", t: "Escuchar de verdad", de: "Greater Good, Berkeley", g: 2, dura: "10 min", que: "Sin móvil: repetir con otras palabras lo que se ha oído, preguntar, mostrar empatía y no juzgar ni dar consejos. En los estudios citados, la otra persona se sintió más comprendida.", fuente: ["Greater Good in Action, Active Listening", "https://ggia.berkeley.edu/practice/active_listening"] },
];

/** Se añaden a los objetivos disruptivos de la semana en curso, con el texto de `obj`. */
export const RETOS: Reto[] = [
  { id: "semanal", o: "embudo", t: "Revisión semanal", de: "David Allen", g: 1, dura: "Una sesión", que: "Tres fases: vaciar (papeles, bandeja de entrada y cabeza), poner al día (listas, calendario y proyectos) y crear (rescatar ideas aplazadas).", obj: "Hacer la revisión semanal completa: vaciar, poner al día y crear", fuente: ["Getting Things Done, lista de la revisión semanal", "https://gettingthingsdone.com/wp-content/uploads/2014/10/Weekly_Review_Checklist.pdf"] },
  { id: "miedo", o: "fantasma", t: "Definir el miedo", de: "Tim Ferriss", g: 1, dura: "30 min", que: "Escribir lo peor que podría pasar, puntuar del 1 al 10 su efecto permanente, cómo se repararía y cuánto cuesta no hacer nada dentro de uno, cinco y diez años.", obj: "Poner por escrito una decisión que aplazo por miedo y su peor resultado", fuente: ["Tim Ferriss, Fear-Setting", "https://tim.blog/2017/05/15/fear-setting/"] },
  { id: "amabilidad", o: "regalo", t: "Cinco gestos amables en un día", de: "Sonja Lyubomirsky, Universidad de California", g: 1, dura: "Un día", que: "Cinco actos de amabilidad distintos en el mismo día, y una frase sobre cada uno. En el estudio, repartirlos por la semana no dio el mismo resultado.", obj: "Hacer cinco gestos amables en un mismo día y anotarlos", fuente: ["Greater Good in Action, Random Acts of Kindness", "https://ggia.berkeley.edu/practice/random_acts_of_kindness"] },
  { id: "asombro", o: "planeta", t: "Paseo de asombro", de: "Greater Good, Berkeley", g: 1, dura: "15 min", que: "Un paseo sin móvil para buscar algo inmenso, complejo o inesperado, en el campo o en la ciudad. En personas mayores, uno por semana aumentó la alegría y la compasión.", obj: "Dar un paseo de 15 minutos sin móvil buscando algo que me asombre", fuente: ["Greater Good in Action, Awe Outing", "https://ggia.berkeley.edu/practice/awe_walk"] },
  { id: "amigo", o: "buzon", t: "Escribir a un viejo amigo", de: "Peggy Liu, Universidad de Pittsburgh", g: 1, dura: "5 min", que: "Un saludo a alguien con quien se perdió el contacto. En experimentos con más de 5.900 personas, quien escribía infravaloraba cuánto se agradece; cuanto más inesperado, más.", obj: "Escribir a alguien con quien perdí el contacto", fuente: ["Asociación Americana de Psicología, 2022", "https://www.apa.org/news/press/releases/2022/07/friends-enjoy-being-reached"] },
  { id: "desconocido", o: "autobus", t: "Hablar con un desconocido", de: "Nicholas Epley, Universidad de Chicago", g: 1, dura: "Un trayecto", que: "Una conversación breve en el transporte o en una cola. En los experimentos, quienes hablaron disfrutaron más del trayecto que quienes fueron en silencio. Solemos infravalorar el interés de los demás por hablar.", obj: "Conversar con una persona desconocida en un trayecto o una espera", fuente: ["Universidad de Chicago, 2014", "https://www.chicagobooth.edu/media-relations-and-communications/press-releases/mom-was-wrong-you-should-talk-to-strangers"] },
  { id: "museo", o: "mascara", t: "Una salida cultural", de: "Daisy Fancourt, University College de Londres", g: 1, dura: "Una tarde", que: "Museo, teatro, concierto o galería. En más de 6.000 mayores de 50 años, ir cada pocos meses se asoció a un 31 % menos de mortalidad en doce años. No demuestra la causa.", obj: "Ir a un museo, un concierto, una galería o una obra de teatro", fuente: ["Fancourt y Steptoe, 2019, BMJ", "https://www.eurekalert.org/news-releases/843870"] },
  { id: "gratitud", o: "sobre", t: "Carta de gratitud", de: "Martin Seligman", g: 2, dura: "Una semana", que: "Escribir a quien fue especialmente amable y nunca recibió las gracias, y entregar la carta en persona. En el estudio, la mejora duró un mes.", obj: "Escribir una carta de gratitud y entregarla en persona", fuente: ["Seligman, Steen, Park y Peterson, 2005", "https://psykologtidsskriftet.no/fagartikkel/2005/10/positive-psychology-progress-empirical-validation-interventions"] },
  { id: "mejoryo", o: "telescopio", t: "Mi mejor versión", de: "Greater Good, Berkeley", g: 2, dura: "15 min, dos semanas", que: "Escribir sin parar sobre el mejor futuro posible en el trabajo, las relaciones y la salud, con todo el detalle que se pueda.", obj: "Escribir 15 minutos al día sobre mi mejor futuro posible", fuente: ["Greater Good in Action, Best Possible Self", "https://ggia.berkeley.edu/practice/best_possible_self"] },
  { id: "fuerza", o: "rusa", t: "Dos sesiones de fuerza", de: "Organización Mundial de la Salud", g: 2, dura: "Dos días", que: "Ejercicios que trabajen los grandes grupos musculares, dos o más días por semana. Sirven el peso del cuerpo, unas gomas o unas mancuernas.", aviso: "Con lesiones o una enfermedad crónica, conviene pedir antes consejo profesional.", obj: "Completar dos sesiones de fuerza", fuente: ["Recomendaciones de la OMS, Organización Panamericana de la Salud", "https://www.paho.org/es/noticias/14-12-2020-opsoms-presento-chile-actualizaciones-nuevas-recomendaciones-actividad-fisica"] },
  { id: "verde", o: "tienda", t: "Dos horas de naturaleza", de: "Mathew White, Universidad de Exeter", g: 2, dura: "120 min, repartidos", que: "En una encuesta a 19.806 personas, quienes pasaban al menos dos horas semanales en la naturaleza declaraban mejor salud y bienestar. Por debajo no se vio diferencia. Es una asociación.", obj: "Pasar al menos dos horas en la naturaleza", fuente: ["White y otros, 2019", "https://www.nature.com/articles/s41598-019-44097-3"] },
  { id: "plantas", o: "cesta", t: "Treinta plantas distintas", de: "Proyecto American Gut, Universidad de California", g: 2, dura: "7 días", que: "Verduras, frutas, legumbres y demás alimentos vegetales. Quienes superaban las treinta por semana tenían una flora intestinal más variada que quienes no pasaban de diez. Es una guía, no un umbral.", obj: "Comer treinta plantas distintas esta semana", fuente: ["Universidad de California en San Diego, 2018", "https://today.ucsd.edu/story/whats-in-your-gut"] },
  { id: "voluntario", o: "regadera", t: "Dos horas de voluntariado", de: "Eric Kim, Universidad de Harvard", g: 2, dura: "2 h", que: "En unos 13.000 mayores de 50 años, dedicar al menos cien horas al año, unas dos por semana, se asoció a menos mortalidad y más bienestar. Es una asociación.", obj: "Dedicar dos horas a ayudar como voluntario", fuente: ["Kim y otros, 2020", "https://www.eurekalert.org/news-releases/628397"] },
  { id: "taichi", o: "abanico", t: "Probar el taichí", de: "Parco Siu, Universidad de Hong Kong", g: 2, dura: "Una clase", que: "En un ensayo con 320 mayores de 60 años con insomnio, doce semanas de taichí mejoraron el sueño, tanto como el ejercicio habitual, y la mejora seguía a los dos años. Fue modesta.", obj: "Asistir a una clase de taichí", fuente: ["Siu y otros, 2021", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7885034"] },
  { id: "sinredes", o: "puerta", t: "Una semana sin redes", de: "Jeffrey Lambert, Universidad de Bath", g: 3, dura: "7 días", que: "En un ensayo con 154 adultos, una semana sin redes sociales mejoró el bienestar y redujo los síntomas de depresión y ansiedad.", obj: "Pasar la semana sin redes sociales", fuente: ["Universidad de Bath, 2022", "https://www.bath.ac.uk/announcements/social-media-break-improves-mental-health-new-study/"] },
  { id: "sinalcohol", o: "copa", t: "Un mes sin alcohol", de: "Richard de Visser, Universidad de Sussex", g: 3, dura: "Un mes", que: "Entre los participantes que respondieron a la encuesta, el 71 % durmió mejor y el 88 % ahorró. Meses después bebían un día menos por semana. No hubo grupo de control.", aviso: "Quien bebe mucho a diario debe consultar con un médico antes: dejarlo de golpe puede ser peligroso.", obj: "Empezar un mes sin alcohol", fuente: ["Universidad de Sussex, 2019", "https://www.sussex.ac.uk/broadcast/read/47131"] },
];
/** Para qué sirve cada ficha: `ids` las reúne todas (cada una, en un solo sitio) y `grupo` son los hábitos y técnicas que se activan de una vez. */
export type Objetivo = { id: string; o: string; t: string; corto: string; que: string; grupo: string[]; ids: string[] };
export const OBJETIVOS: Objetivo[] = [
  { id: "sueno", o: "luna", t: "Dormir mejor", corto: "Dormir", que: "Conciliar antes el sueño y levantarse con descanso.", grupo: ["cafe", "sinmovil", "hora", "dormir"], ids: ["huberman", "siesta", "scullin", "leer", "musica", "activas", "ducha", "higiene", "cafe", "sinmovil", "hora", "dormir", "taichi"] },
  { id: "calma", o: "hoja", t: "Tener más calma", corto: "Calma", que: "Bajar el estrés y recuperar la serenidad en los días difíciles.", grupo: ["suspiro", "etiquetar", "nombre"], ids: ["calma", "naturaleza", "arte", "neff", "escaner", "lenta", "muscular", "suspiro", "etiquetar", "nombre", "verde"] },
  { id: "movimiento", o: "zapatilla", t: "Moverse más", corto: "Moverse", que: "Ganar fuerza y energía, también con poco tiempo.", grupo: ["silla", "equilibrio", "once"], ids: ["yoga", "fuerza10", "activa", "sobremesa", "estirar", "baile", "circuito", "silla", "equilibrio", "once", "impulsos", "pasos", "fuerza"] },
  { id: "cuidado", o: "manzana", t: "Comer bien y cuidarse", corto: "Cuidarse", que: "Alimentación, piel y dientes, con gestos sencillos.", grupo: ["nueces", "dientes", "protector", "raciones"], ids: ["piel", "tuper", "nueces", "dientes", "aceite", "protector", "raciones", "fibra", "cocinar", "plantas", "sinalcohol"] },
  { id: "foco", o: "diana", t: "Concentrarse", corto: "Concentración", que: "Menos distracciones y un trabajo que cunde.", grupo: ["lejos", "ojos", "lotes"], ids: ["foco", "pausa", "newport", "redes", "aprender", "lejos", "ojos", "rana", "recuerdo", "repaso", "lotes", "sinredes"] },
  { id: "relaciones", o: "corazon", t: "Cuidar las relaciones", corto: "Relaciones", que: "Dedicar atención a la pareja, la familia y las amistades.", grupo: ["conversacion", "abrazo", "gracias", "noticias"], ids: ["vinculo", "pareja", "conversacion", "abrazo", "gracias", "noticias", "escuchar", "amabilidad", "amigo", "desconocido", "gratitud", "voluntario"] },
  { id: "animo", o: "sol", t: "Sentirse mejor", corto: "Ánimo", que: "Prestar atención a lo bueno y reservar tiempo para disfrutar.", grupo: ["emocion", "paseo", "lectura30", "aficion"], ids: ["fogg", "valores", "saborear", "seligman", "lectura30", "aficion", "emocion", "paseo", "asombro", "museo", "mejoryo"] },
  { id: "metas", o: "bandera", t: "Cumplir las metas", corto: "Metas", que: "Convertir los propósitos en costumbre.", grupo: ["minimo", "sientonces", "seguimiento", "tentacion"], ids: ["escrito", "balance", "elrod6", "minimo", "sientonces", "seguimiento", "woop", "tentacion", "semanal", "miedo"] },
];
/** Para quien no sabe por dónde empezar: un poco de cada cosa. */
export const ESENCIAL: Objetivo = { id: "esencial", o: "estrella", t: "Lo esencial", corto: "Lo esencial", que: "Un poco de cada cosa: sueño, movimiento, comida, lectura y buena compañía.", grupo: ["pasos", "dormir", "hora", "raciones", "conversacion", "lectura30"], ids: [] };
export const delGrupo = (f: Objetivo): Tecnica[] => f.grupo.map((id) => [...HABITOS, ...TECNICAS].find((x) => x.id === id)!);

/** Objetos 3D propios del apartado, además de los 35 de hábitos. El tomate ya no tiene ficha, pero quien siguió los pomodoros conserva el hábito. */
export const OBJ_CRECIMIENTO: string[] = ["tomate", ...Object.values(GRADOS).map(([o]) => o), "bandera", ...[...GUIAS.filter((g) => !g.serie), ...HABITOS, ...TECNICAS, ...RETOS].map((x) => x.o)];

export const guiaDe = (r: Momento, id?: string): Guia | undefined => GUIAS.find((x) => x.r === r && x.id === id);
export const idTecnica = (t: Tecnica) => "cr-" + t.id;
/** Pone (o quita, sin id) la rutina guiada de un momento del día. Los pasos propios se conservan para cuando se quite. */
export function ponGuia(c: AppConfig, r: Momento, id?: string): Partial<AppConfig> {
  const parte = PARTE_DE[r], l = c.partes, tras = l?.includes("manana") && r === "md" ? "manana" : "habitos";
  return { routine: { ...c.routine, [r]: { ...c.routine?.[r], guia: id } }, ...(id && l && !l.includes(parte) && { partes: r === "pm" ? [...l, parte] : l.flatMap((k) => (k === tras ? [k, parte] : [k])) }) };
}
/** Hábitos sencillos que piden lo mismo que una ficha: al activarla los sustituye, para no contar dos veces lo mismo. */
const IGUALES: Record<string, string[]> = { lectura30: ["lectura"], dormir: ["sueno"], dientes: ["cuidado"], raciones: ["fruta", "comida"], cocinar: ["cocinar"], conversacion: ["llamar", "social"], pasos: ["pasear"], aficion: ["crear", "mio"], redes: ["pantalla"], repaso: ["repaso"] };
export const conFicha = (id: string) => Object.values(IGUALES).some((l) => l.includes(id));
/** Los hábitos que se retirarían al activar esa ficha. */
export const igualesDe = (c: AppConfig, t: Tecnica) => c.habits.filter(([k]) => IGUALES[t.id]?.includes(k));
/** Suma la ficha a los hábitos en lugar de su equivalente sencillo, o la retira si ya estaba. Lo registrado en los días no se toca. */
export function alternaTecnica(c: AppConfig, t: Tecnica): Partial<AppConfig> {
  const id = idTecnica(t);
  if (c.habits.some(([k]) => k === id)) return { habits: c.habits.filter(([k]) => k !== id) };
  return { habits: [...c.habits.filter(([k]) => !IGUALES[t.id]?.includes(k)), [id, t.t]], weights: { ...c.weights, [id]: t.g }, habitIcons: { ...c.habitIcons, [id]: t.o }, habitMin: t.min ? { ...c.habitMin, [id]: t.min } : c.habitMin, habitGoals: t.meta ? { ...c.habitGoals, [id]: t.meta } : c.habitGoals };
}
/** Hábitos que vienen de serie: ni los ha creado la persona (id «h» y siete caracteres) ni son de Crecimiento. */
export const deSerie = (c: AppConfig) => c.habits.filter(([k]) => !/^cr-|^h[a-z0-9]{7}$/.test(k));
/** Activa de una vez los hábitos de un grupo. Con `sustituye` se retiran los de serie; los creados por la persona y los elegidos en Crecimiento se quedan siempre. */
export function ponGrupo(c: AppConfig, f: Objetivo, sustituye = false): Partial<AppConfig> {
  const fuera = new Set(sustituye ? deSerie(c).map(([k]) => k) : []); let n: AppConfig = { ...c, habits: c.habits.filter(([k]) => !fuera.has(k)) };
  for (const t of delGrupo(f)) if (!n.habits.some(([k]) => k === idTecnica(t))) n = { ...n, ...alternaTecnica(n, t) };
  const { habits, weights, habitIcons, habitMin, habitGoals } = n; return { habits, weights, habitIcons, habitMin, habitGoals };
}
export const quitaGrupo = (c: AppConfig, f: Objetivo): Partial<AppConfig> => { const ids = delGrupo(f).map(idTecnica); return { habits: c.habits.filter(([k]) => !ids.includes(k)) }; };
