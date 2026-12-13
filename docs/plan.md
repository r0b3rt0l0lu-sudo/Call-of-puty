# Plan

## 1. Alcance y decisiones (respetadas)
- Se quita solo la pestaña **Estudio** (ver `inventario.md` §17: Calendario y Exámenes no dependen de ella; solo había puentes opcionales).
- Dos apps sobre un núcleo común: `apps/personal` (tuya, preconfigurada, 1 usuario, importador) y `apps/saas` (registro, onboarding, planes Stripe en modo test **sin activar**).
- Freemium; IA en el servidor; PWA; sin tiendas pero sin impedirlas (todo con web estándar, sin APIs solo-navegador sin alternativa).

## 2. Pila y justificación
| Capa | Elección | Por qué |
|---|---|---|
| Web | **Next.js (App Router) + TypeScript** | SSR/Rutas de servidor para IA y Stripe sin exponer claves; PWA con manifest + service worker; lo que sugeriste |
| Datos/Auth | **Supabase** (Postgres + Auth + Realtime + RLS) | RLS por usuario = aislamiento SaaS sin código; tiempo real para dos dispositivos; el modelo de tu app ya es «documentos por día» |
| Despliegue | **Vercel** | Zero-config con Next; Supabase gestiona la BD |
| IA | **API de Claude** (`@anthropic-ai/sdk`) en rutas `app/api/ai/*` | Clave solo en servidor; límites por usuario en BD |
| Pagos | **Stripe** (modo test), webhooks → tabla `subscriptions` | Preparado, desactivado por flag `BILLING_ENABLED=false` |
| Tests | **Vitest** (lógica) + **Playwright** (recorrido, capturas 400 px) | |
| Monorepo | **pnpm workspaces** + Turborepo opcional | Un código base compartido |
| Estilos | CSS variables + Tailwind opcional; **Motion** (framer-motion) ligero para animaciones; SVG propio para indicadores | tokens editables por usuario |
| i18n | `next-intl`; claves en `packages/core/i18n/es.json` | preparado para otros idiomas; solo `es` por ahora |

### Decisión irreversible (la única) → ver pregunta al final del mensaje
Modelo de datos **relacional por campo** (tablas con columnas/JSONB por sección) frente a «documento por día». Elegido: **un registro por usuario-día con secciones JSONB (`habits`, `tasks`, `answers`, `routine.am`, `routine.pm`…) y parches por ruta** (`jsonb_set` vía RPC `patch_day`) → guardado por campo sin perder datos con dos pestañas, importación 1:1 de tu JSON y migración trivial. Reversible vía migraciones.

## 3. Estructura del monorepo
```
/
├─ apps/
│  ├─ personal/            Next.js — tu app (una persona, preconfigurada)
│  └─ saas/                Next.js — registro, onboarding, planes
├─ packages/
│  └─ core/                TS puro (sin React en lógica) + componentes
│     ├─ src/logic/        nota, rachas, ventana de corrección, arrastre, semana, exámenes, horas
│     ├─ src/import/       importador JSON (schema + normalización)
│     ├─ src/indicators/   catálogo de indicadores (metadatos + cálculo de estadísticas)
│     ├─ src/config/       tipos AppConfig, presets personal/saas
│     ├─ src/brand.ts      nombre de marca (único sitio)
│     └─ src/i18n/es.json
├─ supabase/migrations/    SQL + RLS
├─ e2e/                    Playwright
└─ docs/
```
`AppConfig` define **todo lo configurable**: hábitos (id, nombre, peso, icono, indicador), preguntas, tentaciones (pepis), virtudes, categorías semanales, rutinas (pasos), idioma a aprender, textos de agradecimiento, features activos. `presets/personal.ts` = tus datos actuales; `presets/saas.ts` = vacío/neutro y rellenado por onboarding. **Nada personal vive en `core` ni en `saas`.**

## 4. Modelo de datos (Postgres)
Todas con `user_id uuid references auth.users` + RLS `user_id = auth.uid()`.

| Tabla | Clave | Columnas |
|---|---|---|
| `profiles` | user_id | `config jsonb` (AppConfig del usuario), `locale`, `plan` |
| `days` | (user_id, date) | `data jsonb` (§2 inventario), `updated_at`, `rev int` |
| `weeks` | (user_id, monday) | `cats jsonb`, `big jsonb` |
| `commweek` | (user_id, monday) | `mine`, `reto`, `reto_done`, `ai jsonb` |
| `studyplan` | (user_id, monday) | `mine` |
| `exams` | (user_id, id) | `subject`, `title`, `sub`, `date`, `topics jsonb`, `cols` |
| `sessions` | (user_id, date) | `list jsonb` |
| `subjhours` | user_id | `pool jsonb` |
| `briefs` | (user_id, date) | `geo, es, us, note, motiv` |
| `motiv`, `coach` | | texto IA |
| `quad` | user_id | `items jsonb` |
| `language_state` | user_id | `notes, quizzes` (Alemán/Tutor) |
| `indicator_logs` | (user_id, indicator, date) | `value numeric`, `meta jsonb` |
| `ai_usage` | (user_id, month, kind) | `count`, `tokens` |
| `subscriptions` | user_id | `stripe_customer`, `status`, `price_id` |
| (solo personal) `avatar`, `stocks` | user_id | |

**Guardado por campo**: RPC `patch_day(date, path text[], value jsonb, base_rev)` hace `jsonb_set` atómico sobre la ruta cambiada; el cliente envía solo lo que tocó. Tiempo real con Supabase Realtime en `days`. `mergeDay` actual se conserva como fallback offline.

## 5. Pantallas (paridad con la app vieja)
Mi día (horario GCal, mensaje del día, rutina mañana, 3 objetivos, plan semana, nota, hábitos+agua+páginas, tareas, cuadrante, resumen, palabras, rutina noche, diario/ánimo, preguntas, semana, comunicación, estudio semana) · Calendario (mapa de notas, horas, mapa de calor, sesiones, exámenes próximos) · Rachas · Coach · Exámenes · Historia · Alemán/Tutor · [personal] Personaje, Acciones · Resumen · Palabras · Cuadrante · Ajustes (tema, colores, exportar JSON, importar JSON, idioma, config) · [saas] Onboarding, Cuenta/Plan.

## 6. Sistema de diseño
- Tokens CSS (`--bg --panel --ink --muted --line --accent --accent-soft` + radios, espaciado, sombras, `--motion-*`). 6 temas de color (teal por defecto = el tuyo, índigo, rosa, ámbar, grafito, verde) + color personalizado; claro/oscuro/auto.
- Tipografía Bricolage Grotesque (la tuya) autohospedada.
- Móvil primero (≤400 px), barra de pestañas inferior en móvil, laterales en escritorio.
- A11y: contraste AA verificado en tokens, objetivos táctiles ≥44 px, orden de tabulación, `aria-pressed/live`, foco visible, `prefers-reduced-motion` global.

## 7. Animaciones (todas desactivables con reduced-motion)
1. Checkbox: trazo del ✓ + rebote. 2. Barra de progreso: relleno suave. 3. Nota: contador que cuenta hasta el valor + cambio de color. 4. Vaso de agua: llenado con ola. 5. Pesa: placas que entran. 6. Hucha: monedas que caen. 7. Libro: página que pasa. 8. Luna: fase que crece. 9. Batería: descarga con cambio de color. 10. Planta: crece por etapas. 11. Pasaporte: sello que se estampa. 12. Escudo: pulso. 13. Racha: llama que oscila; insignia nueva con brillo. 14. Celebración al completar rutina/día legendario (confeti ligero SVG). 15. Transición entre pestañas (fade+slide 150 ms). 16. Listas: entrada escalonada. 17. Estiramiento: anillo de temporizador. 18. Cofre (solo personal): sacudida + revelado.

## 8. IA (servidor)
Rutas `POST /api/ai/{plan-dia, comunicacion, coach, tutor, resumen, palabra, sesiones}`. Cada una: auth → plan del usuario → comprueba/incrementa `ai_usage` (gratis 5/mes, pago 300/mes, configurable) → llama a Claude con prompts migrados de la app vieja (traducibles) → devuelve JSON validado con Zod. Sin clave en el cliente. En personal: sin límite (clave de servicio propia).

## 9. Integraciones
Google Calendar: OAuth (Google API) por usuario, scope `calendar.readonly`; token cifrado en servidor. Twelve Data y Personaje: solo personal.

## 10. Orden de trabajo y estado
1. ✅ Inventario · ✅ Investigación · ✅ Plan · ☐ `docs/api-datos.md`
2. Monorepo + `core/logic` + **tests** (nota, rachas, ventana 00–10, arrastre, importador)
3. Migraciones Supabase + RLS
4. Shell de las apps + sistema de diseño + indicadores animados
5. Pantallas por orden de uso: Mi día → Rutinas → Semana → Calendario/Exámenes → Rachas/Historia → Coach/IA → Alemán/Tutor → Personaje/Acciones
6. Onboarding SaaS, Stripe (test, apagado)
7. Playwright + capturas 400 px
8. Informe final

> **Estado real al cerrar esta sesión: ver el último mensaje.** Los pasos 1–2 están completos y verificados; el resto está planificado pero no construido.
