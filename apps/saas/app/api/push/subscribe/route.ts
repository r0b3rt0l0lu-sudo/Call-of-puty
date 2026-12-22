import { sbAdmin } from "../../../../lib/sbAdmin";
export const runtime = "nodejs";
const j = (error: string, status: number) => Response.json({ error }, { status });
// Devuelve el id o el motivo del fallo (para distinguir «sin sesión» de «clave del servidor mal puesta»).
async function who(req: Request, sb: NonNullable<ReturnType<typeof sbAdmin>>): Promise<{ uid?: string; why?: string }> {
  const t = (req.headers.get("authorization") ?? "").replace(/^Bearer /, ""); if (!t) return { why: "no llegó la sesión" };
  const { data, error } = await sb.auth.getUser(t); return data.user ? { uid: data.user.id } : { why: error ? `Supabase rechaza la comprobación (${error.name}${"status" in error ? " " + error.status : ""})` : "sesión caducada" };
}
// Alta de un dispositivo para los avisos.
export async function POST(req: Request) {
  const sb = sbAdmin(); if (!sb) return j("Servidor sin configurar.", 503);
  const { uid, why } = await who(req, sb); if (!uid) return j("Sesión no válida (" + why + ").", 401);
  const sub = (await req.json().catch(() => null))?.sub;
  if (typeof sub?.endpoint !== "string" || !sub.endpoint.startsWith("https://") || !sub.keys?.p256dh || !sub.keys?.auth) return j("Suscripción no válida.", 400);
  const { error } = await sb.from("push_subs").upsert({ user_id: uid, endpoint: sub.endpoint, sub: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } } });
  return error ? j("No se pudo guardar.", 500) : Response.json({ ok: true });
}
// Baja del dispositivo.
export async function DELETE(req: Request) {
  const sb = sbAdmin(); if (!sb) return j("Servidor sin configurar.", 503);
  const { uid, why } = await who(req, sb); if (!uid) return j("Sesión no válida (" + why + ").", 401);
  const ep = (await req.json().catch(() => null))?.endpoint; if (typeof ep !== "string") return j("Falta el dispositivo.", 400);
  await sb.from("push_subs").delete().eq("user_id", uid).eq("endpoint", ep);
  return Response.json({ ok: true });
}
