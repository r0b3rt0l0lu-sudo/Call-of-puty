# Despliegue (Vercel + Supabase)

- Vercel: proyecto con Root Directory `apps/saas`, rama de producción `main`.
- Variables de producción (nombres, sin valores): `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`, `APP_URL`. Más en `apps/saas/.env.example`.
- Supabase: migraciones `supabase/migrations/0001–0004` aplicadas desde el SQL Editor; Site URL = `APP_URL`.
- `BILLING_ENABLED` sin definir: no se cobra nada.
