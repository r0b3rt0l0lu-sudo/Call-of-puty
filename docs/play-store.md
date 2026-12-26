# Ritmia en Google Play (TWA)

La app se publica como **Trusted Web Activity**: un envoltorio Android mínimo que abre la web de Ritmia a pantalla completa. No hay segunda base de código. Todo lo que se actualice en la web llega a la app sin pasar por revisión.

## Ya hecho en el repo
- `manifest.webmanifest`: `id`, iconos `any` y `maskable` (192/512), colores de la landing, categorías, atajos.
- Iconos generados (rastros de luz sobre fondo oscuro): `apps/saas/public/icon-*.png`.
- `/.well-known/assetlinks.json` (ruta dinámica): lleva ya la huella de nuestra clave. `TWA_SHA256` (en el servidor) añade más, separadas por comas: hará falta la de Google Play. La huella es pública, no es un secreto.
- `apps/android`: la app, con los seis widgets. Ver «Compilar».
- `/eliminar-cuenta`: URL pública de borrado de cuenta que Play exige. `/legal`: política de privacidad (borrador).

## Lo que no puedo hacer yo (necesita tu cuenta, tus claves o un dominio)
1. **Dominio HTTPS desplegado** (Vercel) con Supabase real. La TWA no funciona sobre localhost.
2. **Cuenta de Play Console**: pago único (unos 25 USD) y verificación de identidad. Las cuentas personales nuevas suelen tener que pasar una **prueba cerrada con testers durante un periodo mínimo** antes de producción. Comprueba las cifras vigentes en la Play Console, cambian.
3. **Clave de firma**: la creas tú. Recomendado: *Play App Signing* (Google guarda la clave final; tú solo la de subida). Guarda el `.keystore` y su contraseña fuera del repo.

## Compilar
Hace falta JDK 17 o posterior, Gradle 8.13 o posterior y el SDK de Android 36. La clave de firma no está en el repositorio (es público): sin ella no se puede actualizar la app ya instalada, así que hay que conservarla.
```
cd apps/android
RITMIA_CLAVE=/ruta/ritmia.jks RITMIA_CLAVE_PASS=… gradle assembleRelease   # .apk para instalar a mano
RITMIA_CLAVE=/ruta/ritmia.jks RITMIA_CLAVE_PASS=… gradle bundleRelease     # .aab para Google Play
```
Con cada versión nueva se sube `versionCode` en `build.gradle`. Si cambia el dominio, se cambia `ritmia.origen` en `gradle.properties` y se vuelve a compilar.

## Widgets
Los dibuja la web (`apps/saas/lib/pintaWidget.ts`) y los manda al abrir Ritmia y con cada cambio (`lib/puente.ts`), por el canal `postMessage` de Chrome. La app de Android solo guarda la imagen y la enseña: cambiar el dibujo no obliga a instalar nada. Solo van dentro de la app los nombres y las muestras del menú de widgets de Android. El interruptor «Mostrar nombres y objetivo» se guarda en cada dispositivo. Se manda también el día siguiente en blanco, para que cambien a medianoche. Al cerrar la sesión se borran. Prueba: `node e2e/widgets.mjs http://localhost:3200`.

## Bloqueo de Reels, Shorts y apps
Es una sección de Ritmia (`/bloqueo`, en el centro de la barra), pero solo en la app de Android y pasados los primeros días (`packages/ui/src/lib/barra.ts`). La app se anuncia abriendo Ritmia con `?app=<versión>`. Quien guarda y decide es siempre Android: la sección le pide el estado y le manda los cambios por el mismo canal que los widgets (`apps/saas/lib/puente.ts` e `Inicio`), y nada de eso sale del móvil. Hay dos listas independientes, vídeos cortos y apps enteras, cada una con sus franjas. Además, cada app puede tener un tope de minutos al día.
- Aflojar cuesta (`packages/core/src/logic/aflojar.ts`): quitar una app, subir o quitar su tiempo, o bloquear menos horas. Con la opción normal, un aviso y 2 puntos menos en la nota de ese día (`menos` en el día). Con la dura (`bloqueo.duro` en la configuración), se pierde la firma del compromiso; tocar la firma en el aviso descubre cómo conservarla por 4 puntos, dos veces en total (`bloqueo.pases`). Se compara con lo que había al abrir la pantalla: corregir lo recién puesto no cuesta. El precio está en la cuenta, así que sin conexión solo se puede endurecer (desde la 1.7). Quitar el permiso en Ajustes o desinstalar la app no se puede impedir. Prueba: `node e2e/aflojar.mjs http://localhost:3200`.
- Sin conexión, la misma pantalla se abre manteniendo pulsado el icono de Ritmia › Bloqueo o con `ritmia://bloqueo`. El dibujo es uno solo, `packages/ui/src/components/Bloqueo.tsx`. `apps/android/web/bloqueo.tsx` lo envuelve y añade la pantalla de pausa, Gradle lo junta en un solo HTML (hace falta `pnpm install` antes) y `Pantalla` lo enseña. `Datos` lee y cambia lo guardado; `Reglas` y `Horario` deciden.
- Los Ajustes de Android se abren con `ritmia://ajustes/permiso` y `ritmia://ajustes/ficha` (`Ajustes`).
- `Vigia` es un servicio de accesibilidad. Android solo le avisa de las apps elegidas (`packageNames`), y no envía nada. Solo guarda los segundos de uso de las apps elegidas.
- El tiempo de uso lo cuenta el propio `Vigia` cada 5 s, solo de lo que está en pantalla, con la app o con su web (`Reglas.suma`, fichero `uso`). Así no hace falta el permiso de acceso al uso, que además no distinguiría los Reels del resto de Instagram. Al cambiar de día solo queda el total (fichero `historia`, hasta 70 días). Con él, `packages/core/src/logic/recuperado.ts` compara cada semana con la anterior, los mismos días ya terminados, junto a las horas del cronómetro.
- Al estudiar: con «Cerrar al estudiar», las apps de esa lista se cierran desde que empieza el cronómetro de Ritmia hasta que se termina, también en las pausas (`Reglas.enSesion`). La web avisa con `sesion` al abrirse y con cada cambio; si no vuelve a avisar, se abren a las 12 horas.
- La voz: la graba la web (20 s como mucho), viaja por el canal en base64 y queda solo en el móvil (`Voz`). Suena en la pantalla de pausa y, al cerrar un vídeo corto, una vez por minuto; nunca con el móvil en silencio o en vibración. Se borra al cerrar la sesión.
- En los navegadores, `Vigia` busca la barra de direcciones y compara el dominio con `Sitios`. Para distinguir un Reel o un Short hace falta la ruta: Firefox y Samsung Internet pueden enseñar solo el dominio, y ahí solo funciona el bloqueo de la web entera.
- Los vídeos cortos se reconocen por el nombre interno de su pantalla (`Reglas.PANTALLAS`). Si Instagram o YouTube lo cambian, deja de funcionar hasta corregirlo ahí y sacar versión nueva.
- Fuera de Google Play, Android 13 o posterior pide «Permitir ajustes restringidos» en la ficha de la app. Con la Protección avanzada de Android 17 el permiso no se puede dar.
- Google Play exige el aviso con aceptación dentro de la app (ya está), una declaración y un vídeo. Ese aviso sale en la propia sección, que está en la barra.
- Pruebas: `gradle testDebugUnitTest` (horarios, webs y recuento del uso), `node e2e/widgets.mjs` y `node e2e/bloqueo.mjs` (la sección, con un Android de mentira).

## Pasos para Google Play
1. Despliega `apps/saas`. Comprueba que `/manifest.webmanifest` y `/.well-known/assetlinks.json` cargan.
2. Compila el `.aab` y súbelo a Play Console.
3. Copia la huella de **Firma de la app** (Play App Signing; es distinta de la de subida) y ponla en el servidor: `TWA_SHA256=<huella>`. Redespliega. Verifica `https://TU_DOMINIO/.well-known/assetlinks.json`. Sin esto la app muestra una barra de navegador de Chrome.
4. Prueba cerrada → producción.

## Facturación: decisión pendiente (importante)
Play exige **Google Play Billing** para vender suscripciones digitales *dentro* de una app distribuida por Play (comisión orientativa del 15 %). **Stripe dentro de la app no está permitido** salvo excepciones por región; revisa la política vigente. Opciones:
- **A (recomendada para empezar):** publicar la app gratuita sin botón de pago dentro de la TWA (ocultar «Pasar a Pro» cuando se detecte la TWA) y cobrar solo en la web. Es lo más simple, pero revisa que la política de tu región lo permita.
- **B:** integrar Play Billing con la Digital Goods API (soportada en TWA) y validar compras en servidor. Es un trabajo aparte; no está hecho.
Mientras `BILLING_ENABLED` no sea `"true"`, la app no cobra nada y el problema no aplica.

## Ficha de Play (borrador)
- **Título:** Ritmia: hábitos y planificador
- **Descripción corta (≤80):** Tu día, tus hábitos y tu nota diaria. Tú decides qué medir.
- **Descripción larga:** Ritmia es tu planificador diario. Elige tus hábitos, dales peso y mira cómo se mueve tu nota de hoy. Rutinas de mañana y noche configurables, tareas, calendario, rachas, indicadores (sueño, ahorro, pantalla…) y, opcionalmente, un coach y un tutor con IA. Tus datos son tuyos: expórtalos en JSON o borra tu cuenta cuando quieras. Plan gratuito con límite mensual de IA.
- **Categoría:** Productividad. **Clasificación de contenido:** cuestionario IARC; sin contenido sensible previsto.
- **Capturas:** al menos 2 de móvil; las de `docs/capturas/` (400 px de ancho) sirven de base, conviene regenerarlas a 1080×1920.
- **Política de privacidad:** `https://TU_DOMINIO/legal`. **Eliminar cuenta:** `https://TU_DOMINIO/eliminar-cuenta`.

## Seguridad de los datos (respuestas según el comportamiento real)
- Recopila: correo y contraseña (Supabase Auth); contenido del usuario (hábitos, tareas, diario, notas, ajustes). Cifrado en tránsito: sí. Borrado a petición: sí.
- Se comparte con terceros (encargados): Supabase, Vercel y, solo al usar IA, Anthropic. Pagos: Stripe, cuando se active.
- No hay publicidad, ni analítica de terceros, ni ubicación, ni contactos, ni cookies de seguimiento. Confirma esto de nuevo si añades algo.
- Pendiente antes de publicar: rellenar el responsable en `/legal` y revisarlo con un abogado.
