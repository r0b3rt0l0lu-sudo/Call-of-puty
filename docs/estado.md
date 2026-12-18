# Estado final y pendientes

## Hecho
- **Personal** (`apps/personal`, puerto 3100): Mi día completo (nota, hábitos con peso, agua, páginas, tareas con arrastre, preguntas, diario, ánimo, ventana de corrección 00–10 con motivo, horas), rutina de mañana y de noche (7 pasos), Semana (categorías, disruptivos, plan de hoy IA, estudio de la semana siguiente), Comunicación semanal con Carnegie, Calendario (mapa de notas/horas, registro semanal, objetivo, sesiones que acreditan a exámenes, sesiones IA), Rachas, Historia, Exámenes, Alemán (palabra, test B1, cuaderno, asesor), Resumen de hoy, Cuadrante, Coach IA, Personaje, Acciones (oculta, `/acciones`), Horario Google Calendar, temas y colores, importador/exportador JSON, PWA, API de servicio.
- **SaaS** (`apps/saas`, puerto 3200): registro/entrada (Supabase Auth), onboarding de 7 pasos (hábitos, preguntas, tentaciones renombrables, áreas semanales, idioma, días de gimnasio, texto de agradecer, tono de IA, funciones), Tutor de idiomas, Resumen de hoy, plan gratis/Pro con límite mensual de IA por usuario, Stripe en modo test **apagado**.
- Tests: Vitest en core (51) y saas (1); recorrido Playwright `pnpm e2e:personal` / `pnpm e2e:saas` (400 px, sin errores de consola, sin desbordes); capturas en `docs/capturas/`.

## No migrado (decisión tuya)
Pestaña Estudio entera (planificador, voz Whisper, `planner/main`, `.st-row`, `vendor/`, `models/`).

## Simplificado respecto al original (lo que sigue sin igualar)
- Guardado por campo: días (`patch_day`) y semanas, comunicación, estudio semanal, exámenes y sesiones (`patch_doc`, migración 0004, verificado con PGlite). Las sesiones se guardan por lista del día (no por sesión) y el resto de colecciones pequeñas (`subjhours`, `quad`, `german`, `avatar`, `stocks`) siguen enteras.
- Exámenes: formato del original, tabla tema×día (solo edita hoy), comparativa, edición de título/subtítulo/fecha/tema. Renombrar un tema no actualiza sesiones antiguas que lo citaban por nombre.
- Sesiones: se pueden editar; al editar una sesión hecha se quita su crédito y hay que volver a marcarla.
- Acciones: gráfico con media de 50, revisiones guardadas, análisis educativo con IA. Sin gráficos comparativos entre acciones.
- Práctica adaptativa por tema (Exámenes → «Practicar con IA»), adaptada de DeepTutor (arXiv 2604.26962): memoria del alumno por tema (huellas, lagunas activas/resueltas, lo dominado; una laguna se resuelve con 2 aciertos seguidos y se reabre si vuelves a fallar), dificultad calibrada con la precisión reciente, preguntas generadas con foco en tus lagunas y **validador independiente** (segunda llamada que no ve la respuesta propuesta; solo se conservan coincidencias), explicación guiada al fallar. Ruta `/api/ai/estudio` (guardada en la SaaS). **No adaptado del paper:** RAG con citas sobre tus apuntes, embeddings/búsqueda semántica del bosque de huellas, ejecución de código en sandbox, libros interactivos y agentes proactivos. Probado con la IA simulada (tests y navegador), no con Claude real.
- Indicadores: los 8 hechos. Hucha, luna y batería se apuntan a mano en la tarjeta (campo `ind.{ahorro,sueno,pantalla}` del día; metas en `settings/indicators`). Cada indicador se puede ocultar desde «Ajustar indicadores».
- SaaS: «Mentir» opcional, borrado de cuenta y rutinas configurables (onboarding «Rutinas»: activar/desactivar pasos, hasta 6 pasos propios por rutina y minutos de estiramiento). Personal mantiene todos los pasos.

## Para poder vender la SaaS
1. Proyecto Supabase real: aplicar `0001`–`0003`, activar confirmación de correo y configurar SMTP.
2. Verificar RLS y límites de IA con usuarios reales (solo probado en modo demo y con PGlite el SQL de `patch_day`).
3. Stripe: crear producto/precio en test, probar webhook con `stripe listen`, luego pasar `BILLING_ENABLED=true`; después modo live, IVA y facturación.
4. Nombre definitivo y dominio (Ritmia, Diaria, Brote, Hitos, Tuno: disponibilidad **no verificada**), marca registrada, landing (Webflow pendiente: crear un sitio vacío).
5. Páginas legales (privacidad, términos, cookies), RGPD: exportar y borrar cuenta ya existen; `/legal` es un borrador técnico (falta responsable y revisión de un abogado).
6. Probar la IA con clave real (ninguna respuesta de Claude se ha visto aquí: los prompts y el parseo de JSON están sin validar) y ajustar costes/límites.
7. Rendimiento del fondo WebGL en Android y prueba de PWA instalada en dispositivo real; iconos definitivos.
8. Google Calendar: crear cliente OAuth y verificar la app si se abre al público.

## 3D y Play Store (última pasada)
- Landing `/bienvenida`: rastros de luz en 3D con three.js (paralaje con el puntero, se «pintan» al marcar hábitos). Respaldo 2D si hay reduced-motion, ≤2 núcleos o sin WebGL. Verificado con WebGL por software; sin probar en un Android real.
- Preparación TWA: iconos maskable, manifest, `assetlinks.json` por variables de entorno, `/eliminar-cuenta`, guía en `docs/play-store.md`. No hay `.aab` ni cuenta de Play; falta decidir facturación (ver guía).
