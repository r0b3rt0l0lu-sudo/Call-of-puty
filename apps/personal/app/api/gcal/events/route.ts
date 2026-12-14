export const runtime = "nodejs";
export async function GET(req: Request) {
  const id = process.env.GOOGLE_CLIENT_ID, sec = process.env.GOOGLE_CLIENT_SECRET;
  if (!id || !sec) return Response.json({ error: "not_configured" }, { status: 503 });
  const rt = /(?:^|; )grt=([^;]+)/.exec(req.headers.get("cookie") ?? "")?.[1]; if (!rt) return Response.json({ error: "needs_auth" }, { status: 401 });
  const date = new URL(req.url).searchParams.get("date") ?? ""; if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return Response.json({ error: "Fecha no válida." }, { status: 400 });
  const t = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: id, client_secret: sec, refresh_token: rt, grant_type: "refresh_token" }) });
  const tj = await t.json(); if (!t.ok) return Response.json({ error: "needs_reauth" }, { status: 401 });
  const tz = new URL(req.url).searchParams.get("tz") ?? "Europe/Madrid", min = new Date(date + "T00:00:00Z"), max = new Date(+min + 36 * 3600e3); // margen de huso; el cliente filtra por día local
  const q = new URLSearchParams({ singleEvents: "true", orderBy: "startTime", timeMin: new Date(+min - 12 * 3600e3).toISOString(), timeMax: max.toISOString(), timeZone: tz });
  const r = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${q}`, { headers: { authorization: "Bearer " + tj.access_token } });
  const j = await r.json(); if (!r.ok) return Response.json({ error: "Google respondió " + r.status }, { status: 502 });
  return Response.json({ events: (j.items ?? []).map((e: any) => ({ t: String(e.summary ?? "(sin título)").slice(0, 120), start: e.start?.dateTime ?? e.start?.date, end: e.end?.dateTime ?? e.end?.date, allDay: !e.start?.dateTime })) });
}
