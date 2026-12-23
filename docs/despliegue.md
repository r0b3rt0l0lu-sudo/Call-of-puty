# Despliegue (Vercel + Supabase)

- Vercel: proyecto con Root Directory `apps/saas`, rama de producción `main`.
- Variables de producción (nombres, sin valores): `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`, `APP_URL`. Más en `apps/saas/.env.example`.
- Supabase: migraciones `supabase/migrations/0001–0004` aplicadas desde el SQL Editor; Site URL = `APP_URL`.
- `BILLING_ENABLED` sin definir: no se cobra nada.

## Avisos push (recordatorios)
1. Genera las claves en tu ordenador: `npx web-push generate-vapid-keys`.
2. En Vercel (proyecto SaaS) añade: `NEXT_PUBLIC_VAPID_PUBLIC_KEY` (la pública), `VAPID_PRIVATE_KEY` (la privada, nunca en el chat ni en el repo) y `CRON_SECRET` (una cadena larga al azar). Redespliega.
3. Ejecuta `supabase/migrations/0007_push.sql` en el SQL Editor.
4. `apps/saas/vercel.json` lanza el aviso a diario a las 19:00 UTC (20:00/21:00 en España). El plan Hobby solo permite un cron al día.
5. En la app: Ajustes → Avisos. En iPhone solo funciona con la app instalada en la pantalla de inicio.

## Entrar con Google
El botón «Continuar con Google» aparece solo cuando el proveedor está activado en Supabase; no hace falta ninguna variable en Vercel. Guía oficial: https://supabase.com/docs/guides/auth/social-login/auth-google
1. En Google Cloud crea un cliente OAuth de tipo «Aplicación web», con el dominio de la app como origen autorizado y `https://<ref>.supabase.co/auth/v1/callback` como URI de redirección.
2. En Supabase, en Authentication → proveedores → Google, activa el proveedor y pega el ID y el secreto del cliente.
3. En Authentication → URL Configuration comprueba que `APP_URL` con barra final (`https://…/`) está entre las direcciones permitidas.
