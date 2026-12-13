# Inventario de funciones de «Mi día» (checklist-diario.html, artifact 6ef0e6a9…)

> Fuente: lectura completa del HTML (8.418 líneas). Se va completando por tramos.
> Leyenda: ✅ migrar · ⛔ no migrar (Estudio) · 🔁 cambia en SaaS.

## 0. Arquitectura actual
- Una sola página, JS vanilla, estado global `state` (día actual), `allDays` (todos los días), `week`, `exams`, `sess`…
- Datos en Firestore-like `db.doc("coleccion/id")` con `onSnapshot` (tiempo real). Sin `db` → `localStorage` (`day:YYYY-MM-DD`, `week:`, `commweek:`, `studyplan:`).
- IA vía `window.claude.use("sample")` (`sm(prompt)`, `sm.json(prompt,{modelTier})`) → en la nueva: rutas servidor Claude API.
- Calendario Google vía `mcp.watchTool("Google Calendar","list_events",…)` → en la nueva: OAuth Google Calendar API.
- Pestañas: Mi día, Estudio ⛔, Calendario, Rachas, Coach, Exámenes, Personaje, Acciones (oculta), Alemán, Historia. Vistas extra (no pestaña): Resumen (brief), Cuadrante (quad), Palabras del día.
- Tema claro/oscuro automático (`prefers-color-scheme`) + `data-theme`. Fuente Bricolage Grotesque. Paleta teal (#0E6B64 / #4FC2B5).
- `prefers-reduced-motion` ya contemplado (solo en transiciones y cofres).

## 1. Guardado seguro (regla de datos)
- `mergeDay(local, base, server)` / `mergeObj`: guardado campo a campo; si no tocaste un campo gana el servidor. Routine se mezcla por `am` y `pm` por separado. → **Requisito: guardado por campo, 2 pestañas sin pérdida**.
- `patchDay(iso, fn)`: modifica un día que no es el visible leyendo antes del servidor.
- Refresco al volver a la app (`visibilitychange`, `pageshow`, `online`) y cambio de día a medianoche (si estabas en hoy pasas al nuevo hoy).
- Guardado del diario con debounce 700 ms y al perder foco.

## 2. Modelo del día (`days/YYYY-MM-DD`)
Campos: `habits{deporte,estudio,aleman,lectura,agua,skincare,comunicacion:bool}`, `tasks[{text,done,imp(1-3),from?,q?}]`, `answers{ayuda,amable,sincero,agobio,culpa,mensaje,momento,pepis,palabra,rutina,mejor:"si"|"no"}`, `saved{habito:true}` (salvavidas), `carried:bool`, `carriedKeys[]`, `journal` (≤3000), `mood`(1-5), `water`(0-8), `pages`(0-2000), `hours{et,ep,at,ap}` (estudio total/productivas, alemán total/productivas), `hw{habito:1-3}` (peso por día), `goals[{text,done}]` (3), `word{de{palabra,articulo,traduccion,pronunciacion,ejemplo,ejemplo_es,learned},es{palabra,tipo,definicion,ejemplo,learned}}` (formato antiguo: objeto alemán plano), `routine{am{plan,brief,goals,promise{lie,gossip,tempt}},pm{auto,planOk,lines{línea:"si"|"no"},pepi{pepo,food,scroll,xxx,liar:"ok"|"fall"},liar{lie,gossip,tempt:"si"|"no"},v{valiente,disciplina,confianza,resiliencia,constancia:{s:1-5,t}},win,fail,marked,stretch,thanks}}`, `edits[{on,at,reason}]`, `wplan{at,by,items[{cat,text,why,done}]}`, `updated`.

## 3. Pantalla «Mi día»
- Barra de día: ‹ › , nombre relativo (Hoy/Mañana/Ayer/weekday), «Volver a hoy».
- **Horario** (Google Calendar): eventos del día, «Todo el día», resaltado «ahora»/pasado, actualización cada 10 min, mensajes de error por código (needs_reauth, server_not_connected…).
- **Frase motivacional** (`loadMotiv`, `#motivBox`) — (por leer su generación).
- **Rutina de la mañana** (4 pasos): (1) escribir cómo quieres que sea el día y plan (textarea ≤2000); (2) leer resumen diario (botón abre vista Resumen + check); (3) 3 objetivos del día (auto-check si hay objetivos; botón ir); (4) Promesa de honestidad: 3 promesas (`lie`,`gossip`,`tempt`). Barra de progreso, pill n/4, plegable (abierta por defecto antes de las 14:00 si hoy; en días pasados si hay avance). Mensaje de completada.
- **3 objetivos del día**: se escriben solo hoy de 6:00 a 8:00 (`GOALS_FROM/TO`), máx 140 car., luego se marcan cumplidos (checkbox). Mensajes según hora. Refresco cada 30 s.
- **Plan de hoy para tu semana** (`wplan`): IA propone 3-5 acciones concretas (cat: disruptivo|reto|estudio|familia|deportista|amigo|novio|crecimiento, text, why) usando objetivos semanales, disruptivos, reto de comunicación, planes previos; checkbox por acción; «Trazar / Rehacer»; también lo traza la tarea de las 6:16 (`by:"ia-manana"`).
- **Nota del día** (0–10): puntos = hábitos ponderados + tareas ponderadas + preguntas en sí. `nota = round(pts/all*100)/10` con `all = nº hábitos + nº tareas + nº preguntas`. Rangos: ≥9 «Día legendario 🏆», ≥7,5 «Gran día 🔥», ≥6 «Buen día 💪», ≥4 «Día a medias 🌱», ≥2 «Día flojo 🌧️», ≥0 «Día de arranque 🚀» (con mensaje). Detalle: «X de N puntos: hábitos, tareas (según importancia), preguntas».
- Barra de progreso hábitos+tareas, «X de N hechas».
- **Día cerrado** (solo lectura) si `current < hoy` y no desbloqueado.
- **Corregir ayer**: ventana `EDIT_FROM=0` a `EDIT_TO=10` h del día siguiente; requiere motivo (≥3 car., ≤300) → `edits[{on:hoy,at,reason}]`; desbloquea el día; luego se ve «corregido» con la lista de motivos.
- **7 hábitos** y peso: deporte3, estudio3, aleman2, lectura2, comunicacion2, skincare1, agua1 (`HW_DEF`). Botón ★ rota 1→2→3, muestra % de la nota de hábitos. Peso preferido (`settings/habits`, `hwPref`) se copia al día (`hw`) al abrirlo; días antiguos sin `hw` pesan todo 1. `habPts = Σ pesos marcados × nº hábitos / Σ pesos`. Hábito «salvada» 🛟 (`saved`).
- **Agua**: 8 vasos SVG (0,25 l c/u); marcar el 8º ⇒ hábito agua = true; click en el vaso actual resta uno; marcar el checkbox del hábito agua = 8/8.
- **Páginas leídas**: −, input numérico, +1/+5/+10 (0–2000); >0 marca hábito lectura; resumen «esta semana / este mes».
- **Tareas del día**: añadir (≤200) con importancia (!/!!/!!!), checkbox, borrar, cambiar importancia (ciclo 1→2→3), % de nota que aporta cada una; etiqueta de cuadrante (`q`); etiqueta «↪ de <día>» si arrastrada. Reparto: tareas se reparten su parte de la nota según importancia (alta 3×, media 2×, baja 1×) — funciones `taskPts`, `taskShare`, `impOf`, `IMPS` (por leer).
- **Entrada «Cuadrante de tareas»**, **«Resumen del día anterior»** (📰), **«Palabras del día»** (📚, vista propia).
- **Diario de la noche** (≤3000, autoguardado 700 ms, «Guardado · n/3000») y **Ánimo** 1–5 (😞🙁😐🙂😄 Muy mal…Genial; click de nuevo desmarca).
- **11 preguntas sí/no**: ayuda(2 personas), amable, sincero, agobio, culpa, mensaje especial, momento especial, pepis (cumplido pepis y pepos), palabra(nueva), rutina(mejorada), mejor(que ayer). Contador «N de 11 en sí · M respondidas». «palabra» se marca sí automático al marcar una palabra del día como aprendida.
- **Rutina de la noche** (7 pasos): (1) lecturas de autosugestión (check); (2) repaso del plan de la mañana línea a línea (✅Verdad/❌No → `planCalc`: si/no/medias; sin plan → ¿ha ido el día como querías? Sí/A medias/No) + Diario de comunicación (win/fail); (3) 5 pepis (Pepo 😤 «Ser muy duro», Food 🍔 «Comer demasiado», Scroll 📱 «Demasiado móvil», XXX 🔞, Liar 🤥 «Mentir») ok/fall; Liar calcula con 3 preguntas (`lie` y `gossip` inversas — "sí" = cae; `tempt` "sí" = evitó); `liarCalc` = fall si lie o gossip = sí, si no ok; necesita lie y gossip respondidas; paso completo si 5 pepis marcados y `liar.tempt`; (4) 5 virtudes (Valentía, Disciplina, Confianza, Resiliencia, Constancia) con puntuación 1–5 y un caso en texto (≤300); media; (5) marcar objetivos y estudio (botones a Objetivos y Calendario→horas; check); (6) estiramiento 5 min con temporizador (vibra, auto-marca si es hoy; Parar); (7) Agradecer («Da gracias a Dios» → en SaaS «Agradecer», texto editable). Plegable (abierta tras las 19:00 si hoy).

## 4. Pestaña «Semana» (en Mi día, inferior)
- Navegación semanal ‹ ›, rango «Del X al Y».
- Domingo: aviso «prepara los objetivos de la siguiente» + botón «Preparar la semana del…».
- **Objetivos por categorías**: estudio, familia, deportista, amigo, novio, crecimiento (CATS); checks; nota por categoría `done/total*10`; nota semanal = media de las categorías con objetivos; rangos WK_RANKS (≥9 «Semana legendaria 🏆», ≥7,5 «Gran semana 🔥», ≥6 «Buena semana 💪», ≥4 «a medias 🌱», ≥2 «floja 🌧️», ≥0 «de arranque 🚀»).
- Editar objetivos (añadir/editar/borrar), «📋 Copiar de la semana anterior» (sin duplicar por texto, sin marcar).
- **Objetivos disruptivos** (`week.big[{text,done}]`, máx 5, ≤140).
- **Reto de comunicación** de esta semana (puesto la semana anterior en `commweek/<lunes-1sem>.reto`, check `retoDone`).
- Semana cerrada (solo lectura) cuando pasó el domingo.
- **Comunicación de la semana** (`commweek/<lunes>`): lista de victorias/cagadas por día (de `routine.pm.win/fail`), mi resumen (≤4000, autoguardado), reto para la semana siguiente (≤200), **análisis IA Carnegie** (`ai{at,resumen,victorias[{t,principio,como}],cagadas[{…}],patrones[],semana[],frase}`) — lo genera tarea programada (lunes 1ª hora, Slack). Editable hasta el lunes siguiente.
- **Estudio de la semana que viene** (`studyplan/<lunes+7>`): exámenes próximos 2 semanas, sesiones del plan IA, «mi planificación» (≤4000). *Depende de exámenes y sesiones; el texto del planificador ⛔ («lo rehace cada noche 23:22») se adapta.*

## 5. Rachas
- 7 hábitos: racha actual, mejor racha, insignias en hitos 3/5/7/14/30/90/365 (Chispa, Bronce, Plata, Oro, Diamante, Rubí, Antimateria) con SVG propio cada una.
- **Racha general** = media de rachas actuales, rango y barra al siguiente.
- **Salvavidas** 🛟: máx 2 en ventana de 30 días, solo desde las 22:00, confirmación de 2 pulsaciones, `saved[hábito]=true` cuenta como cumplido. Aviso «⚠️ Márcalo hoy para no perderla».
- Gráficos: nota (`chartNota`), hábitos (`chartHab`) (por leer).

## 6. Coach IA
- «Analizar mi semana» con datos de 7 días (nota, hábitos hechos/no, tareas, preguntas, ánimo, agua, páginas, horas, diario ≤600 car.), cumplimiento por hábito, rachas y objetivos de la semana. Formato: ✅ va bien · ⚠️ falla · 🎯 para mañana (UNA acción) · 💬 frase. ≤170 palabras. Guarda `coach/latest {text,at}`. Chat de seguimiento (≤400 car, ≤120 palabras). Errores de IA en español (`coachErrCopy`).

## 7. Rachas — gráficas (tramo 2528-3616)
- Gráfica «Nota diaria · últimos 30 días»: línea SVG con bandas (0-4 rojo, 4-6 amarillo, 6-9 verde, 9-10 oro), puntos coloreados, media de días respondidos. Solo cuentan días `counts(iso,x)` (cuestionario respondido y día cerrado/terminado).
- «Cumplimiento de hábitos» 30 días (% por hábito; colores ≥90 oro, ≥60 verde, ≥40 amarillo, resto rojo).

## 8. Arrastre de tareas (`maybeCarry`)
- Cada vez que llegan datos y a medianoche: tareas sin hacer del **último día anterior con tareas** pasan a hoy con `from`, conservan `q` e `imp`. `carriedKeys` (texto normalizado) evita que una tarea que borras vuelva. Días antiguos con `carried` sin `carriedKeys` ("legacy") no re-añaden. Usa `patchDay` sobre lo último del servidor.

## 9. Resumen del día anterior («📰 Resumen de hoy») `briefs/YYYY-MM-DD`
- Vista propia con 3 secciones: **Tu día anterior** (nota+rango, hábitos x/7 y cuáles faltaron, tareas y pendientes, preguntas, agua, páginas, ánimo, palabras, plan, pepis, mentiras, corregido, comunicación win/fail, diario 220 car.), **Geopolítica** (lista `geo[{t,d}]`), **Bolsa** España/EEUU (`es[]`,`us[]`), nota (`note`, `at`, «Información, no recomendación de inversión»).
- Contenido de `briefs` lo escribe la tarea programada de las 6:16 (hoy: «escribe resumen a Claude»). Campo `motiv` en el mismo doc = frase motivadora de la mañana.
- **Mensaje del día** (`#motivBox`): usa `briefs/<día>.motiv` o `motiv/<día>.text`; si no hay y es hoy genera con IA (rápida) ≤2 frases/35 palabras, español de tú, sin emojis, con contexto de la nota de ayer y el próximo examen.

## 10. Cuadrante de tareas (`quad/main` {items[{id,text,q,done,at}]})
- 4 cuadrantes: nd 🌟 necesaria y divertida, na 🧱 necesaria y aburrida, id 🎈 innecesaria y divertida, ia 🗑️ innecesaria y aburrida (con consejo de cada uno).
- Tareas del día pueden asignarse (`t.q`); «actividades» propias del cuadrante (no entran en tareas ni nota), se mueven con menú ⇄, **no se pueden borrar una a una**, solo «Reiniciar cuadrante» (doble confirmación). Tareas sin clasificar en `<details>`.

## 11. Personaje (SOLO versión personal) `avatar/me`
- Avatar SVG por capas (7 ranuras: Camiseta, Pantalón, Calzado, Cabeza, Cara, Accesorio, Fondo), ~40 prendas con rareza (Común/Rara/Épica/Legendaria), personalización de piel (5), pelo (corto, largo, rizado, rapado, ninguno), color (6). Expresión según ánimo del día.
- Monedas: por día respondido `round(nota×10) + 2×(hábitos+tareas hechas) + 20 si nota≥9`; +10 por objetivo semanal cumplido; gasto en cofres.
- Cofres: común 100 (75/22/3/0 %), raro 250 (40/45/13/2), épico 600 (0/40/45/15). Repetida devuelve 20/50/120/300. Animación de agitar y revelado; registro `log`.
- Estado: `{spent,inv{item:n},eq{slot:item},base{skin,hair,hairc},opened,log[]}`.

## 12. Acciones (SOLO personal, pestaña oculta `tabStk2`)
- Cartera de 5 acciones (NVDA, AEM, KRMN, AEHR USD; ORY en EUR manual), Twelve Data `get_time_series`/`currency_conversion`, métricas (SMA20/50/200, RSI14, volatilidad, caída máx., rango 52 sem., señales), gráficos, evolución semanal con revisiones guardadas, análisis IA educativo (no recomendación). Estado en `stocks/state` {manual,reviews}. **Datos de la cartera están hardcodeados (PORT, COST_TOTAL=918)** → pasar a configuración de usuario en personal.

## 13. Alemán `german/state` {notes[],quizzes[]} (personal: Alemán fijo; SaaS: Tutor de idiomas con idioma elegido)
- Subpestañas: **📅 Palabra** (palabra del día + vocabulario acumulado + guardar en cuaderno), **📝 Test B1** (10 preguntas IA, 6 temas, explicación tras cada una, opciones barajadas, resultado, historial de 30; preguntas falladas alimentan el siguiente test; «Apuntes + vocabulario» guarda en cuaderno), **📒 Cuaderno** (racha de cuaderno, calendario mensual con nº de apuntes, buscador por título solo de apuntes escritos a mano (`src:"me"`), nuevo/editar/borrar con doble toque, categorías Gramática/Vocabulario/Expresiones/Otros), **🤖 Asesor** (chat con IA: profesor B1, corrige frases, mini ejercicio, conoce tus fallos y cuaderno; guardar respuesta en el cuaderno; chips de ejemplo).
- La palabra del día se genera con IA: alemán A2-B1 (palabra, artículo, traducción, pronunciación, ejemplo, ejemplo_es) y español poco común (palabra, tipo, definición, ejemplo); no repite las últimas 150.

## 14. Historia (pestaña «Historia»)
- **Los 5 pepis**: racha de días limpios, caídas en 7 y 30 días, 14 puntos (verde/rojo/gris); resumen 🤥 últimos 7 días (días con mentira, a espaldas, tentación evitada x/y).
- **5 virtudes · últimos 7 días**: media por virtud, ▲▼ frente a los 7 anteriores.
- **Resumen de la semana**: nota media 7 días, % de plan de la mañana cumplido (si=1, medias=.5).
- **Elige un día**: navegación ‹ › + input fecha; detalle de cualquier día: nota+rango, plan línea a línea (✅❌▫️), pepis, promesa, preguntas de Liar, correcciones, virtudes, comunicación, diario, ánimo.

## 15. Calendario (mensual)
- Navegación por mes; **mapa de notas**: celdas coloreadas (oro 9–10 con ★, verde 6–8,9, amarillo 4–5,9, rojo 0–3,9); hoy con aro; futuro atenuado; «…» si hoy tiene datos pero no cuenta. Nota media del mes con rango MONTH_RANKS (≥9 «Mes legendario 🏆», ≥7,5 «Gran mes 🔥», ≥6 «Buen mes 💪», ≥4 «Mes a medias 🌱», ≥2 «Mes flojo 🌧️», ≥0 «Mes de arranque 🚀»). Tocar un día abre ese día en Mi día.
- **Un día cuenta** para medias si se respondió algo (hábito, tarea hecha, pregunta o salvavidas); el de hoy solo cuando respondes **las 11 preguntas**.
- **⏱️ Horas de estudio y alemán**: totales del mes (estudio h total/productivas; alemán, se introduce en **minutos** y se guarda en horas); **registro semanal** (8 semanas, barra por semana, objetivo semanal de horas `settings/study.weekGoal`, «te faltan X h · Y h al día»); **mapa de calor** por horas de estudio (0, <1, 1–2, 2–3, 3–4,5, ≥4,5 h); celdas con 📚 h total/prod, 🇩🇪 min, examen del día (borde rojo + icono asignatura), 📝 sesiones hechas/total; editor del día (se pueden recuperar horas de días pasados; productivas ≤ totales; hasta 24 h/0,25; alemán hasta 600 min) ; **Próximos exámenes** (4) con cuenta atrás; **📊 Datos**: esta semana vs. semana pasada (misma parte), medias diarias, racha de días estudiando, mejor día, total acumulado, productividad global, barras 30 días (estudio y alemán), barras de media por día de la semana.
- **Sesiones de estudio** (por día): lista con hora/duración/objetivo/temario/por qué; chip de examen y tema; crear/editar/borrar (borrado doble toque); marcar «hecha» (solo hoy y ayer) → **suma minutos** al tema del examen (tabla de exámenes) o a la **bolsa** de la asignatura si no hay examen (`subjhours/main.pool{asig:{fecha:min}}`), y se resta al desmarcar/editar; «✨ Generar sesiones con IA» (1–3 sesiones según exámenes próximos, temas con menos minutos o peor valoración); **valoración** al terminar (color por tema verde/amarillo/naranja/rojo + nota ≤400) que escribe el color en la celda del examen del día; factor de productividad por color (1 / .75 / .6 / .5) para horas productivas efectivas.
- **`effHours(iso, manual)`**: estudio efectivo del día = suma de minutos de sesiones hechas (+ productivas por factor de valoración); si lo apuntado a mano es mayor, gana lo manual; nunca se suma dos veces.

## 16. Exámenes (`exams/<id>`)
- Estructura: `{subject, title, sub, date, topics[{id,name,cells{AAAA-MM-DD:{min,color}},prior?}], cols[], created, updated}`.
- Asignaturas por defecto: Mates 📐, Inglés 🇬🇧, Lengua 📖, Física y Química ⚗️, Historia 🏛️, Biología 🧬, Economía 💶 (colores propios) → **en SaaS: asignaturas configurables por el usuario**.
- Pantalla raíz: tarjetas por asignatura (nº exámenes, ⏱️ tiempo total, próximo examen), **Comparativa** (por examen, por asignatura, apilado 14 días).
- Asignatura: bolsa «sin examen aún» con +15/30/45/60/−15 minutos de hoy; lista de exámenes (pasados al final) con cuenta atrás; **Nuevo examen** (nombre, subtítulo, fecha); si había bolsa, se convierte en el primer tema (nombre = subtítulo o título) y las sesiones acreditadas a la asignatura pasan al examen.
- Examen: tabla tema × día (solo se edita **la casilla de hoy**, días anteriores cerrados), minutos (+15/30/45/60), **color de valoración** (verde/amarillo/naranja/rojo), tema editable/borrable (doble toque), editar/borrar examen (doble toque), «+ Día de hoy», total por tema y por día, barras de tiempo por tema con último color.

## 17. Dependencias con Estudio (para el plan)
- **Calendario y Exámenes NO dependen del planificador**: los puentes `window.Estudio.*` (`dayStats`, `setDone`, `openLog`, `review`, `today`…) están todos protegidos con `window.Estudio &&`.
- Lo que desaparece con Estudio: bloque «📚 Estudio hecho este día» (sesiones `est:`), botones «🎙️ Cuéntame qué estudiaste» y «Empezar» en la lista de tareas, `renderStudyToday`, `syncEstudio`, filas `.st-row`. Las sesiones con `plan:true`/`kind:"repaso"` las escribía el planificador nocturno (23:22) → se conservan los campos `plan`, `kind`, `why`, `fb` por compatibilidad de importación, pero no se generan.
- **Se mantiene** «Estudio de la semana que viene»: exámenes próximos + sesiones del plan IA + «mi planificación». Se cambia el texto «lo rehace cada noche 23:22».
- Efecto en horas: `effHours` seguirá sumando sesiones hechas marcadas a mano.

## 18. Colecciones de datos (resumen para importador y api-datos)
| Colección | Doc | Contenido |
|---|---|---|
| `days` | `YYYY-MM-DD` | día completo (ver §2) |
| `weeks` | lunes ISO | `{cats{estudio,familia,deportista,amigo,novio,crecimiento:[{text,done}]}, big[{text,done}], updated}` |
| `commweek` | lunes ISO | `{mine, reto, retoDone, ai{at,resumen,victorias[],cagadas[],patrones[],semana[],frase}, updated}` |
| `studyplan` | lunes ISO | `{mine, updated}` |
| `exams` | id | ver §16 |
| `sessions` | `YYYY-MM-DD` | `{list[{id,title,goal,topics,exam,subj,topicId,min,done,start,end,why,plan,kind,ai,est,credit{exam|subj,topic,iso,min},fb{ratings,note,at}}], updated}` |
| `subjhours` | `main` | `{pool{asignatura:{fecha:min}}}` |
| `briefs` | `YYYY-MM-DD` | `{geo[{t,d}], es[], us[], note, at, motiv}` |
| `motiv` | `YYYY-MM-DD` | `{text, at}` |
| `coach` | `latest` | `{text, at}` |
| `settings` | `habits` | `{w{habito:1-3}}` ; `study` `{weekGoal}` |
| `quad` | `main` | `{items[{id,text,q,done,at}]}` |
| `avatar` | `me` | ver §11 (solo personal) |
| `stocks` | `state` | ver §12 (solo personal) |
| `german` | `state` | `{notes[{id,title,text,cat,at,day,src}], quizzes[{at,topic,score,total,missed[]}]}` |
| `planner` | `main` | ⛔ Estudio, no se migra |
Local (sin backend) usa `localStorage` con claves `day:`, `week:`, `commweek:`, `studyplan:`, `exams`, `sessions`, `subjPool`, `quad`, `german`, `avatar`, `stocks`, `motiv:`, `hwPref`, `studyGoal`.

## 19. Reglas transversales
- **Solo lectura de días pasados**; ventana de corrección de ayer 00:00–10:00 con motivo (≥3 car.). Semanas pasadas bloqueadas (objetivos). Comunicación semanal editable hasta el lunes siguiente.
- **Hábito agua** automático al llegar a 8 vasos; **lectura** automática si páginas > 0; **palabra** automática si aprendida.
- Rutina mañana colapsa/abre según hora (<14 h) y rutina noche (≥19 h) si es hoy.
- Accesibilidad ya presente: roles ARIA en pestañas, `aria-pressed`, `aria-live`, foco visible, `prefers-reduced-motion` (parcial).
- Estados de error de IA en español: `coachErrCopy` (not_granted, sampling_disabled, rate_limited, session_expired, prompt_too_large, refused, empty_completion, queue_overflow).
- Vistas auxiliares reciben `showView`: `day`, `cal`, `stk`, `coach`, `exam`, `ava`, `stk2`, `de`, `hist`, `estudio`⛔, `words`, `brief`, `quad`.

## 20. Qué se pierde / cambia (resumen)
- ⛔ **No migrado** (decisión tuya): pestaña Estudio, segundo script, filas de estudio en tareas, registro por voz, doc `planner/main`, `vendor/`, `models/`.
- 🔁 **Cambia por la plataforma**: IA (`window.claude.sample` → API Claude en servidor), base de datos (`window.claude.db` → Supabase Postgres), Google Calendar (`mcp` → OAuth Google Calendar API), Twelve Data (`mcp` → API directa, solo personal).
- 🔁 **SaaS**: nombres de pepis/Pepo, «Agradecer a Dios» → «Agradecer», asignaturas, idioma, hábitos y categorías configurables; sin Personaje ni Acciones; sin textos personales («4º ESO», «Dale Carnegie» seguirá como opción activa por defecto).
