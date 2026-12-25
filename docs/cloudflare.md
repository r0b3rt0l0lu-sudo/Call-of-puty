# Ritmia en Cloudflare Workers (plan gratuito)

Las páginas se publican ya escritas (`output: "export"`), así que no gastan cálculo; `apps/saas/worker.ts` atiende las mismas rutas `/api` que Vercel, los avisos diarios y los vídeos a trozos (Safari los necesita). Vercel sigue funcionando igual: solo cambia con `NEXT_PUBLIC_ALOJAMIENTO=Cloudflare`, que pone `build:cloudflare`.

## Publicar
1. En Cloudflare: Workers & Pages → Create application → GitHub → este repositorio.
2. Nombre `ritmia` (igual que en `wrangler.jsonc`; si no, falla). Root directory `apps/saas`. Build command `pnpm run build:cloudflare`. Deploy command `npx wrangler@4 deploy`. Rama: la que se quiera publicar. Si la primera compilación salió con otra rama o carpeta, corrige los ajustes y sube un cambio a la rama: «Retry build» puede repetir la anterior.
3. Variables de compilación (pestaña Settings del proyecto → Builds → Variables and secrets): `PNPM_VERSION=10.28.0`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY` si hay avisos, y `LEGAL_RESPONSABLE`, `LEGAL_CORREO`, `LEGAL_REGION` (y `LEGAL_DIRECCION` y `LEGAL_NIF` cuando haya actividad económica). Tras cambiarlas hay que volver a compilar.
4. Variables de funcionamiento (Settings → Variables and Secrets), aparte de las anteriores: `NEXT_PUBLIC_SUPABASE_URL`, `APP_URL` y, como secretos, `SUPABASE_SERVICE_ROLE_KEY`, y `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` y `CRON_SECRET` si hay avisos. `ANTHROPIC_API_KEY`, solo cuando se active la IA.
5. En Supabase → Authentication → URL Configuration, añade la dirección nueva con barra final a las permitidas; al hacer el cambio definitivo, también como Site URL.

**Mientras Vercel siga en marcha con la misma base de datos, usa claves VAPID distintas en Cloudflare**: con las mismas, los dos enviarían los avisos y llegaría repetido. Con claves distintas, cada uno solo puede avisar a quien activó los avisos en su dirección. `CRON_SECRET` es cualquier texto largo al azar.

## Cambio definitivo
1. Publicar en la cuenta de Cloudflare definitiva y anotar su dirección (las `workers.dev` llevan el nombre de la cuenta). Ponerla en `APP_URL` y en Supabase, como Site URL y en las permitidas.
2. En Vercel, poner `NEXT_PUBLIC_MUDANZA` con esa dirección y volver a desplegar. La dirección antigua sube lo que quede sin guardar en cada móvil, apaga sus avisos y enseña el enlace a la nueva. `/legal`, `/bienvenida` y `/eliminar-cuenta` siguen abiertas.
3. Cambiar la dirección en la app de Android (`ritmia.origen`) y en Google Calendar, si se usa.
4. Cuando nadie entre ya por la antigua, apagar Vercel. Para volver atrás antes de eso, quitar la variable y desplegar.

## Comprobar tras publicar
Crear cuenta, entrar, recuperar contraseña, borrar cuenta, un vídeo en un iPhone y un aviso. En Metrics, que el cálculo (CPU) quede por debajo de 10 ms.

## Probar en local
`pnpm run build:cloudflare` y `npx wrangler@4 dev` en `apps/saas`, con las variables de funcionamiento en `.dev.vars`.
