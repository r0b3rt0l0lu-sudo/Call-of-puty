# Cómo leen y escriben datos las tareas automáticas (versión personal)

> Estado: **diseño**. La API aún no está construida; esto fija el contrato para migrar tus tareas (resumen 6:16, recordatorios y revisión nocturna por Slack, informe semanal, análisis de comunicación) cuando la nueva app esté probada.

## Acceso seguro
- Base: `https://<tu-app-personal>/api/service/v1`.
- Cabecera `Authorization: Bearer <SERVICE_KEY>`. La clave es **solo tuya**: variable de entorno `SERVICE_KEY` en Vercel (≥32 bytes aleatorios) y guardada en el entorno de tus tareas programadas. Se compara en tiempo constante; se rechaza si falta/ no coincide (401). No se acepta desde el navegador.
- La clave de servicio **no existe en la versión SaaS**. La ruta usa internamente la `service_role` de Supabase, nunca expuesta al cliente.
- Límite de 60 peticiones/min. Todo se registra en `service_log`.

## Endpoints
| Método | Ruta | Uso |
|---|---|---|
| GET | `/days?from=YYYY-MM-DD&to=…` | Lee días (formato del inventario §2) |
| GET/PATCH | `/days/{date}` | PATCH = **parche por campo**: `{"path":["routine","pm","win"],"value":"…"}` o `{"set":{"goals":[…]}}` (nunca reemplaza el día entero) |
| GET/PUT | `/weeks/{monday}` · `/commweek/{monday}` · `/studyplan/{monday}` | `PUT /commweek/{monday}` acepta `{"ai":{…}}` para el análisis Carnegie sin tocar `mine`/`reto` |
| GET/PUT | `/briefs/{date}` | La tarea de las 6:16 escribe `{geo,es,us,note,at,motiv}` |
| PUT | `/days/{date}/wplan` | `{items:[{cat,text,why,done:false}],by:"ia-manana",at}` |
| GET/POST | `/exams`, `/sessions/{date}` | lectura/escritura de exámenes y sesiones |
| GET | `/export` | JSON completo (mismo formato que acepta el importador) |

## Colecciones y campos
Idénticos a `inventario.md` §18 (`days`, `weeks`, `commweek`, `studyplan`, `exams`, `sessions`, `subjhours`, `briefs`, `motiv`, `coach`, `settings`, `quad`, `german`). Nombres de campo **sin cambios** (`hours.et/ep/at/ap`, `routine.am/pm`, `pepi`, `liar`, `v`, `wplan`, `edits`…). Fechas ISO locales `YYYY-MM-DD`; lunes ISO para semanas.

## Reglas que la API aplica
1. Un `PATCH` modifica solo la ruta indicada (guardado por campo).
2. No hay borrado de días; `DELETE` deshabilitado para la clave de servicio.
3. `edits[]` y `updated` los pone el servidor.
4. Respuesta `{ok:true, rev}`; con `If-Match: rev` devuelve 409 si el campo cambió.

## Mapa de tus tareas
| Tarea | Lee | Escribe |
|---|---|---|
| Resumen 6:16 | `GET /days?from=ayer&to=ayer`, `/weeks/{lunes}`, `/exams` | `PUT /briefs/{hoy}`, `PUT /days/{hoy}/wplan` |
| Recordatorios / revisión nocturna Slack | `GET /days/{hoy}` | nada (solo Slack) |
| Informe semanal | `GET /days?from=lunes&to=domingo`, `/weeks`, `/commweek` | nada |
| Análisis de comunicación (lunes) | `GET /commweek/{lunes}` + `/days` de la semana | `PUT /commweek/{lunes}` solo `ai` |
