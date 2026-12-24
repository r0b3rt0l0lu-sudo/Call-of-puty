import * as webpush from "web-push";
import { HORAS_AVISO, recordatorio, tocaAviso } from "@midia/core";
import { sbAdmin } from "../../../../lib/sbAdmin";
export const runtime = "nodejs";
// worker.ts en Cloudflare llama aquí cada hora y cada persona recibe los suyos a su hora local; Vercel Cron (plan gratuito), solo a las 19:00 UTC: allí únicamente salen los de las 20:00 de España en invierno.
// shortcut: todos los envíos de una hora van juntos; con el plan gratuito de Cloudflare (10 ms de cálculo, 50 conexiones) caben unos 20 móviles por hora: con más, repartir en tandas o pasar al plan de pago.
/** Hora, día de la semana y fecha en la zona de la persona. */
const local = (now: Date, timeZone: string) => { const fecha = new Intl.DateTimeFormat("en-CA", { timeZone }).format(now); return { fecha, dow: new Date(fecha + "T12:00:00Z").getUTCDay(), hora: +new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", hourCycle: "h23" }).format(now) }; };
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET, pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY, sb = sbAdmin();
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("No autorizado", { status: 401 });
  if (!pub || !priv || !sb) return Response.json({ error: "Faltan claves de avisos." }, { status: 503 });
  const vapidDetails = { subject: "mailto:no-reply@ritmia.app", publicKey: pub, privateKey: priv };
  const now = new Date(), zonas = new Map<string, ReturnType<typeof local>>();
  const { data: subs } = await sb.from("push_subs").select("user_id, endpoint, sub"); let sent = 0, gone = 0;
  const tocan = (subs ?? []).flatMap((s) => { const tz = s.sub.tz ?? "Europe/Madrid"; let l = zonas.get(tz); if (!l) zonas.set(tz, l = local(now, tz)); const cual = tocaAviso(s.sub.horas ?? HORAS_AVISO.siempre, l.dow, l.hora); return cual ? [{ ...s, cual, fecha: l.fecha }] : []; });
  const { data: days } = tocan.length ? await sb.from("days").select("user_id, date, data").in("date", [...new Set(tocan.map((s) => s.fecha))]).in("user_id", [...new Set(tocan.map((s) => s.user_id))]) : { data: [] };
  const dia = new Map((days ?? []).map((d) => [d.user_id + d.date, d.data]));
  await Promise.all(tocan.map(async (s) => {
    const a = recordatorio(s.cual, dia.get(s.user_id + s.fecha)); if (!a) return;
    try { const q = webpush.generateRequestDetails(s.sub, JSON.stringify(a), { vapidDetails }), { "Content-Length": _, ...headers } = q.headers as Record<string, string>; // con fetch y no con sendNotification: así vale igual en Cloudflare
      const r = await fetch(q.endpoint, { method: q.method, headers, body: q.body as any }); if (!r.ok) throw { statusCode: r.status }; sent++; }
    catch (e: any) { if (e?.statusCode === 404 || e?.statusCode === 410) { gone++; await sb.from("push_subs").delete().eq("user_id", s.user_id).eq("endpoint", s.endpoint); } }
  }));
  return Response.json({ sent, gone });
}
