import { createClient } from "@supabase/supabase-js";
export const runtime = "nodejs";
// Borrado de cuenta (RGPD): elimina el usuario de Auth; todas sus filas caen por ON DELETE CASCADE.
export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/(rest|auth)\/v1.*$/, "").replace(/\/+$/, ""), sk = process.env.SUPABASE_SERVICE_ROLE_KEY?.replace(/[\s"']+/g, ""); if (!url || !sk) return Response.json({ error: "Servidor sin configurar." }, { status: 503 });
  const sb = createClient(url, sk, { auth: { persistSession: false } }), { data } = await sb.auth.getUser((req.headers.get("authorization") ?? "").replace(/^Bearer /, ""));
  if (!data.user) return Response.json({ error: "Sesión no válida." }, { status: 401 });
  const { error } = await sb.auth.admin.deleteUser(data.user.id); if (error) return Response.json({ error: "No se pudo borrar la cuenta." }, { status: 500 });
  return Response.json({ ok: true });
}
