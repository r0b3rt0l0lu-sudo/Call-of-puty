# Estado final y pendientes

## Hecho
- **Personal** (`apps/personal`, puerto 3100): Mi día completo (nota, hábitos con peso, agua, páginas, tareas con arrastre, preguntas, diario, ánimo, ventana de corrección 00–10 con motivo, horas), rutina de mañana y de noche (7 pasos), Semana (categorías, disruptivos, plan de hoy IA, estudio de la semana siguiente), Comunicación semanal con Carnegie, Calendario (mapa de notas/horas, registro semanal, objetivo, sesiones que acreditan a exámenes, sesiones IA), Rachas, Historia, Exámenes, Alemán (palabra, test B1, cuaderno, asesor), Resumen de hoy, Cuadrante, Coach IA, Personaje, Acciones (oculta, `/acciones`), Horario Google Calendar, temas y colores, importador/exportador JSON, PWA, API de servicio.
- **SaaS** (`apps/saas`, puerto 3200): registro/entrada (Supabase Auth), onboarding de 7 pasos (hábitos, preguntas, tentaciones renombrables, áreas semanales, idioma, días de gimnasio, texto de agradecer, tono de IA, funciones), Tutor de idiomas, Resumen de hoy, plan gratis/Pro con límite mensual de IA por usuario, Stripe en modo test **apagado**.
- Tests: Vitest en core (44) y saas (1); recorrido Playwright `pnpm e2e:personal` / `pnpm e2e:saas` (400 px, sin errores de consola, sin desbordes); capturas en `docs/capturas/`.

## No migrado (decisión tuya)
Pestaña Estudio entera (planificador, voz Whisper, `planner/main`, `.st-row`, `vendor/`, `models/`).

## Simplificado respecto al original (lo que sigue sin igualar)
- Semanas, comunicación, exámenes y sesiones se guardan como documento entero (no por campo); solo los días usan `patch_day`. Con un único usuario el riesgo es abrir dos pestañas a la vez.
- Exámenes ya usan el formato del original (`sub`, temas con `cells{fecha:{min,color}}`, bolsa por asignatura); falta la tabla tema×día completa (solo se edita la casilla de hoy), «Comparativa» y editar nombres.
- Calendario: mapa de horas, marcas de examen y de sesiones, 📊 Datos y valoración de sesiones hechos; falta editar una sesión existente (solo crear/borrar).
- Acciones: cartera + métricas técnicas; sin gráficos, revisiones semanales guardadas ni análisis IA.
- Componentes indicador (agua, pesa, hucha…) no hechos.
- SaaS: rutinas (pasos) no son configurables más allá de hábitos/preguntas/tentaciones/virtudes/categorías; «Mentir» no se puede quitar; sin borrado de cuenta.

## Para poder vender la SaaS
1. Proyecto Supabase real: aplicar `0001`–`0003`, activar confirmación de correo y configurar SMTP.
2. Verificar RLS y límites de IA con usuarios reales (solo probado en modo demo y con PGlite el SQL de `patch_day`).
3. Stripe: crear producto/precio en test, probar webhook con `stripe listen`, luego pasar `BILLING_ENABLED=true`; después modo live, IVA y facturación.
4. Nombre definitivo y dominio (Ritmia, Diaria, Brote, Hitos, Tuno: disponibilidad **no verificada**), marca registrada, landing (Webflow pendiente: crear un sitio vacío).
5. Páginas legales (privacidad, términos, cookies), RGPD: exportar ya existe; falta borrar cuenta.
6. Probar la IA con clave real (ninguna respuesta de Claude se ha visto aquí: los prompts y el parseo de JSON están sin validar) y ajustar costes/límites.
7. Rendimiento del fondo WebGL en Android y prueba de PWA instalada en dispositivo real; iconos definitivos.
8. Google Calendar: crear cliente OAuth y verificar la app si se abre al público.
