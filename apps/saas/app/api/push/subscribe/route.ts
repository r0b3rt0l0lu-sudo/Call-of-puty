import { limpiaHoras } from "@midia/core";
import { sbAdmin, who } from "../../../../lib/sbAdmin";
export const runtime = "nodejs";
const j = (error: string, status: number) => Response.json({ error }, { status });
const zona = (tz: unknown) => { try { return typeof tz === "string" && new Intl.DateTimeFormat("es", { timeZone: tz }) ? tz : undefined; } catch { return undefined; } };
// Alta de un dispositivo para los avisos, o cambio de sus horas.
export async function POST(req: Request) {
  const sb = sbAdmin(); if (!sb) return j("Servidor sin configurar.", 503);
  const { uid, why } = await who(req, sb); if (!uid) return j("Sesión no válida (" + why + ").", 401);
  const { sub, horas, tz } = (await req.json().catch(() => null)) ?? {};
  if (typeof sub?.endpoint !== "string" || !sub.endpoint.startsWith("https://") || !sub.keys?.p256dh || !sub.keys?.auth) return j("Suscripción no válida.", 400);
  const { error } = await sb.from("push_subs").upsert({ user_id: uid, endpoint: sub.endpoint, sub: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth }, horas: horas ? limpiaHoras(horas) : undefined, tz: zona(tz) } });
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
