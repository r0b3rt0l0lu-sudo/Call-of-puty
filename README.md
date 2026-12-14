# Mi día / Ritmia

Monorepo pnpm con dos apps sobre un núcleo común.

| Carpeta | Qué es |
|---|---|
| `apps/personal` | Tu versión: un usuario, tu configuración, importador de JSON, API de servicio, Personaje y Acciones. Puerto 3100. |
| `apps/saas` | Versión de venta (nombre provisional en `packages/core/src/brand.ts`): cuentas, onboarding, plan gratis/Pro con límites de IA, Stripe en test **apagado**. Puerto 3200. |
| `packages/core` | Lógica pura con tests (nota, rachas, ventana 00–10, arrastre, importador, horas, exámenes, avatar…) y configuración. |
| `packages/ui` | Pantallas, componentes y handlers de IA compartidos por las dos apps. |
| `supabase/migrations` | Esquema, RLS, `patch_day` (guardado por campo), uso de IA. |
| `docs/` | Inventario, investigación, plan, contrato de la API de servicio. |

## Arrancar
```bash
pnpm install
pnpm test                       # Vitest (core + saas)
pnpm --filter @midia/personal dev   # http://localhost:3100
pnpm --filter @midia/saas dev       # http://localhost:3200
```
Sin variables de entorno, ambas funcionan en local guardando en el navegador (la SaaS entra en modo demo sin cuentas). Para producción: crea un proyecto Supabase, aplica las migraciones `0001`–`0003` y rellena `.env.local` según `apps/*/.env.example`. La IA solo funciona con `ANTHROPIC_API_KEY` en el servidor.

## Estado
Ver el informe final en la conversación; lo que falta para vender la SaaS está al final de `docs/plan.md`.
