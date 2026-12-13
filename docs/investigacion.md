# Investigación

> Fecha: 13-dic-2026. Cada dato lleva su fuente. Lo marcado **(sin verificar)** es conocimiento general mío, no confirmado en esta sesión: revísalo antes de usarlo en marketing. Los precios de apps cambian: confirmarlos en las tiendas.

## 1. Apps de referencia

| App | Qué hace bien | Qué molesta | Precio |
|---|---|---|---|
| **Habitica** | RPG: tareas = monstruos/oro/equipo; comunidad y retos | Curva de aprendizaje: «te lanza a un mundo RPG» los primeros días (tms-outsource, habi.app) | Gratis + extras de pago (~4,99 $/mes según comparativas) |
| **Streaks** (iOS) | Minimalismo, 12 hábitos máx., widgets, Salud | Solo Apple | Pago único ~4,99 $ (las fuentes discrepan) |
| **Fabulous** | Onboarding guiado, rutinas de mañana/noche, ciencia del comportamiento | Onboarding «demasiado largo» y suscripción cara (clickup/habi.app) | Suscripción anual; fuentes varían (3,33 $/mes anual…) |
| **Finch** | Mascota que crece **sin castigo** si fallas; tono amable | Mucha dependencia de la mascota | Gratis; Plus 9,99 $/mes ó 69,99 $/año (según fuente) |
| **Daylio** | Registro de ánimo en 2 toques con iconos; estadísticas de correlación actividad↔ánimo | Poco gamificado | Gratis + premium (sin verificar el precio) |
| **Duolingo** | Racha como motor; **streak freeze** (hasta 2); quien llega a racha 7 vuelve al día siguiente 2,4× más (blog Duolingo); animaciones de hito | Avisos de «recarga del freeze» irritan (Android Authority); culpa | Freemium |
| **Rise** (sueño) | Deuda de sueño, ritmo circadiano, energía del día **(sin verificar)** | Dato crudo si no sabes interpretarlo | Suscripción **(sin verificar)** |
| **Bearable** | Cruza síntomas/ánimo/sueño/hábitos con gráficos de correlación **(sin verificar)** | Mucho registro, abruma | Freemium **(sin verificar)** |
| **TickTick** | Tareas + hábitos + Pomodoro + calendario en una app **(sin verificar)** | Hábitos limitados en gratis | Freemium **(sin verificar)** |
| **Notion (plantillas)** | Libertad total | Hay que montarlo; móvil lento; sin recordatorios/rachas nativos **(sin verificar)** | Plantillas gratis/pago |

Fuentes: [habi.app/habitica-alternatives](https://habi.app/insights/habitica-alternatives/), [clickup.com/habitica-alternatives](https://clickup.com/blog/habitica-alternatives/), [zapier best habit tracker](https://zapier.com/blog/best-habit-tracker-app/), [postmake Fabulous vs Streaks vs Habitica](https://postmake.io/compare/the-fabulous-vs-streaks-vs-habitica), [blog Duolingo: streak research](https://blog.duolingo.com/duolingo-streak-research/), [Android Authority](https://www.androidauthority.com/reasons-give-up-duolingo-streak-3543009).

### Lo que funciona (se copia)
1. **Primer hábito en <60 s**: onboarding corto, el resto se configura después (contra el onboarding largo de Fabulous).
2. **Racha + red de seguridad**: ya tienes salvavidas (🛟, igual que el freeze de Duolingo). Mantener máximo 2 y sin avisos agobiantes.
3. **Hitos celebrados** con animación (insignias 3/5/7/14/30/90/365): ya existen.
4. **Tono sin castigo** (Finch): una racha rota se muestra como «récord: N», no como fracaso.
5. **Registro de ánimo en 1 toque** (Daylio) y cruce ánimo↔hábitos en estadísticas (Bearable): nuevo valor del producto.
6. **Un indicador físico y propio por hábito** (vasos de agua → todos).

### Lo que molesta (se evita)
- Onboarding eterno, pantallas de pago antes de aportar valor, avisos de culpa, límites arbitrarios en gratis, RPG obligatorio.
- Gamificación que no mueve retención (Duolingo reconoce experimentos sin efecto): **la economía de monedas/cofres/Personaje queda solo en tu versión personal**.

### Modelo de precio recomendado (freemium)
Gratis: hábitos, tareas, rutinas, calendario, exámenes, rachas, exportación. De pago (≈4–6 €/mes ó ~40 €/año, **a validar**): IA (coach, plan del día, tutor, resumen), temas extra, estadísticas avanzadas. Límite gratuito de IA: 5 llamadas/mes de prueba.

## 2. Propósitos de año nuevo

Fuentes (datos de 2026 son de EE. UU./Reino Unido; **no encontré encuesta española de 2026**, solo cifras más antiguas):
- YouGov EE. UU. (9–11 dic 2025, 1.104 adultos): ejercicio 25 %, ser más feliz 23 %, comer mejor 22 %, ahorrar 21 %, salud física 21 %, adelgazar 17 %; solo ~31 % se marca un propósito. [YouGov](https://yougov.com/en-us/articles/53789-americans-new-years-resolutions-2026-poll)
- Ipsos: «ahorrar más» es el más popular. [Ipsos](https://www.ipsos.com/en-us/americans-resolve-make-2026-better)
- Finder Reino Unido 2026: salud 35 %, dinero 31 %. [Finder](https://www.finder.com/uk/savings-accounts/new-years-resolution-statistics)
- Headway (2.000 personas): 45 % quiere reducir pantalla, 39 % descansar más. [Headway](https://makeheadway.com/blog/new-years-resolutions-survey)
- España: InfoJobs (sin fecha clara) → hacer deporte 58 %; viajar, comer sano, aprender idiomas; Bankinter: dejar de fumar, adelgazar, beber menos. [Bankinter](https://www.bankinter.com/blog/finanzas-personales/consejos-cumplir-propositos-objetivos)

### Propósitos que el SaaS cubre (orden por frecuencia)
1 Ejercicio · 2 Comer mejor · 3 Ahorrar · 4 Perder peso · 5 Aprender idioma · 6 Leer más · 7 Dormir mejor · 8 Menos pantalla · 9 Salud mental/meditación · 10 Dejar fumar/beber · 11 Familia y amigos · 12 Beber agua (el original).

## 3. Indicadores visuales (uno por propósito)

Cada indicador = componente SVG animado con `value` 0–1, `onComplete` (celebración) y respeto a `prefers-reduced-motion`. Todos exponen las mismas estadísticas: **racha actual, mejor racha, semana, mes, tendencia (▲▼ vs periodo anterior) y récords**.

| Propósito | Indicador | Cómo se llena | Unidad | Estadística extra |
|---|---|---|---|---|
| Agua (ya existe) | 💧 8 vasos | un vaso por toque | vasos | litros/semana |
| Gimnasio/ejercicio | 🏋️ **Pesa** cuyas placas se rellenan | placa por día de gimnasio de la semana (objetivo 1–7) | días/sem | minutos, volumen |
| Ahorro | 🐷 **Hucha** que se llena | € ahorrados / meta | € | ritmo vs meta, fecha estimada |
| Leer | 📖 **Libro** que pasa páginas | páginas del libro actual | páginas | páginas/día, libros/año |
| Dormir | 🌙 **Luna** que crece de creciente a llena | horas dormidas / objetivo | h | deuda de sueño, regularidad de hora |
| Pantalla | 🔋 **Batería** que se descarga | minutos de pantalla de un tope (verde→rojo) | min | media diaria, días bajo el tope |
| Meditación/salud mental | 🌱 **Planta** que crece | minutos meditados; etapas semilla→árbol | min | racha, ánimo medio |
| Idioma | 🛂 **Pasaporte con sellos** | un sello por sesión/día de práctica | sesiones | palabras aprendidas, nivel |
| Comer mejor | 🥗 **Plato** con 4 sectores (verdura, fruta, proteína, agua) | comidas sanas del día | comidas | % días plato completo |
| Perder peso | ⚖️ **Báscula/camino** hacia meta | peso actual → peso meta | kg | tendencia suavizada 7 d |
| Dejar fumar/beber | 🛡️ **Escudo** con contador de días limpios y € ahorrados | días sin consumir | días | € no gastados, hora de más ansia |
| Familia y amigos | 🫶 **Corazón con ramas/constelación** | personas contactadas / semana | contactos | a quién hace tiempo que no |
| Meditación alternativa | 🪷 Loto que se abre | minutos | min | — |
| Estudio/trabajo | ⏳ Reloj de arena | horas productivas | h | % productivo |
| Gratitud | 🌟 Cielo que se llena de estrellas | una estrella por cosa agradecida | n | — |
| Hidratación alternativa | 🫖 Taza | tazas | n | — |

**Elegidos para v1 (los 9 mejores)**: Agua, Pesa, Hucha, Libro, Luna, Batería, Planta, Pasaporte, Escudo. Los demás quedan en el catálogo `packages/core/indicators` como «próximamente». En la versión personal el pasaporte = Alemán, el libro = páginas, el agua y todo lo demás ya existente.

## 4. Nombres para la versión de venta
**No he podido comprobar disponibilidad de dominios** (sin acceso a registradores en esta sesión). Verifícalo en un registrador (y marca en la OEPM/EUIPO) antes de comprar.

| # | Nombre | Dominio a probar | Por qué |
|---|---|---|---|
| 1 | **Ritmia** | ritmia.app | ritmo + rutina; corto, pronunciable en varios idiomas |
| 2 | **Diaria** | diaria.app | español directo; «cada día»; se traduce bien (Daily) |
| 3 | **Brote** | brote.app | germinar hábitos; encaja con el indicador Planta |
| 4 | **Hitos** | hitos.app | celebra pequeños logros; rachas e insignias |
| 5 | **Tuno** (de «tu + norte») | tunorte.app | personal, orientado a metas |

**Provisional**: `Ritmia`. Un solo sitio: `packages/core/src/brand.ts` (`BRAND.name`, `BRAND.domain`).

### Nombres alternativos de «pepis»/«Pepo» (SaaS)
Pepis → «**Tentaciones**» (neutro, ya lo usabas como equivalente) · «**Tropiezos**» · «**Peros**» · «**Fugas**» · «**Hábitos a soltar**». Pepo → «**Dureza**» / «**Autoexigencia**» / «**Tirano interior**». Recomendación: *Tentaciones* (categoría) y cada una con su nombre editable; en tu versión siguen como están.
