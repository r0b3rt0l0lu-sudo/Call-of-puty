import * as webpush from "web-push";
import { sbAdmin, who } from "../../../../lib/sbAdmin";
export const runtime = "nodejs";
const j = (error: string, status: number) => Response.json({ error }, { status });
// Aviso de prueba a los dispositivos del propio usuario.
export async function POST(req: Request) {
  const sb = sbAdmin(), pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  if (!sb || !pub || !priv) return j("Faltan claves de avisos en el servidor.", 503);
  const { uid, why } = await who(req, sb); if (!uid) return j("Sesión no válida (" + why + ").", 401);
  webpush.setVapidDetails("mailto:no-reply@ritmia.app", pub, priv);
  const { data: subs } = await sb.from("push_subs").select("endpoint, sub").eq("user_id", uid); if (!subs?.length) return j("Este dispositivo no está suscrito. Desactiva y vuelve a activar el aviso.", 404);
  let sent = 0, last = "";
  await Promise.all(subs.map(async (s) => {
    try { await webpush.sendNotification(s.sub, JSON.stringify({ title: "Aviso de prueba", body: "Si lo ves, los recordatorios funcionan.", url: "/ajustes" })); sent++; }
    catch (e: any) { last = String(e?.statusCode ?? e?.name ?? "error"); if (e?.statusCode === 404 || e?.statusCode === 410) await sb.from("push_subs").delete().eq("user_id", uid).eq("endpoint", s.endpoint); }
  }));
  return sent ? Response.json({ sent }) : j("El servicio de avisos rechazó el envío (" + last + ").", 502);
}
