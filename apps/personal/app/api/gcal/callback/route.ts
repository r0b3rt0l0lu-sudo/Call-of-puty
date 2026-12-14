export const runtime = "nodejs";
export async function GET(req: Request) {
  const u = new URL(req.url), code = u.searchParams.get("code"), state = u.searchParams.get("state"), ck = /(?:^|; )gstate=([^;]+)/.exec(req.headers.get("cookie") ?? "")?.[1];
  const id = process.env.GOOGLE_CLIENT_ID, sec = process.env.GOOGLE_CLIENT_SECRET, app = process.env.APP_URL;
  if (!code || !state || state !== ck || !id || !sec || !app) return Response.json({ error: "Autorización no válida." }, { status: 400 });
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code, client_id: id, client_secret: sec, redirect_uri: app + "/api/gcal/callback", grant_type: "authorization_code" }) });
  const j = await r.json(); if (!r.ok || !j.refresh_token) return Response.json({ error: "Google no devolvió permiso." }, { status: 502 });
  // El refresh token vive solo en una cookie httpOnly del navegador (nunca llega al JS del cliente).
  return new Response(null, { status: 302, headers: { location: "/", "set-cookie": [`grt=${j.refresh_token}; HttpOnly; Secure; SameSite=Lax; Path=/api/gcal; Max-Age=31536000`, `gstate=; Path=/api/gcal; Max-Age=0`].join(", ") } });
}
