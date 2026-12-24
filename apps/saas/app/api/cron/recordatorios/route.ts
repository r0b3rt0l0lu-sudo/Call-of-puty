import * as webpush from "web-push";
import { recordatorio } from "@midia/core";
import { sbAdmin } from "../../../../lib/sbAdmin";
export const runtime = "nodejs";
// Vercel Cron (ver vercel.json) o worker.ts en Cloudflare llaman aquí una vez al día con `Authorization: Bearer $CRON_SECRET`.
// shortcut: hora fija en UTC y fecha de Madrid para todos; con plan Pro de Vercel se puede lanzar cada hora y filtrar por zona de cada usuario.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET, pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY, sb = sbAdmin();
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("No autorizado", { status: 401 });
  if (!pub || !priv || !sb) return Response.json({ error: "Faltan claves de avisos." }, { status: 503 });
  const vapidDetails = { subject: "mailto:no-reply@ritmia.app", publicKey: pub, privateKey: priv };
  const now = new Date(), today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(now), dow = new Date(today + "T12:00:00Z").getUTCDay();
  const { data: subs } = await sb.from("push_subs").select("user_id, endpoint, sub"); let sent = 0, gone = 0;
  const ids = [...new Set((subs ?? []).map((s) => s.user_id))], { data: days } = ids.length ? await sb.from("days").select("user_id, data").eq("date", today).in("user_id", ids) : { data: [] };
  const byUser = new Map((days ?? []).map((d) => [d.user_id, d.data]));
  await Promise.all((subs ?? []).map(async (s) => {
    const a = recordatorio(dow, byUser.get(s.user_id)); if (!a) return;
    try { const q = webpush.generateRequestDetails(s.sub, JSON.stringify(a), { vapidDetails }), { "Content-Length": _, ...headers } = q.headers as Record<string, string>; // con fetch y no con sendNotification: así vale igual en Cloudflare
      const r = await fetch(q.endpoint, { method: q.method, headers, body: q.body as any }); if (!r.ok) throw { statusCode: r.status }; sent++; }
    catch (e: any) { if (e?.statusCode === 404 || e?.statusCode === 410) { gone++; await sb.from("push_subs").delete().eq("user_id", s.user_id).eq("endpoint", s.endpoint); } }
  }));
  return Response.json({ sent, gone });
}
