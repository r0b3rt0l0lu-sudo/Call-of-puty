import { randomBytes } from "node:crypto";
export const runtime = "nodejs";
// Inicia OAuth de Google Calendar (solo lectura). Variables: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, APP_URL.
export async function GET() {
  const id = process.env.GOOGLE_CLIENT_ID, app = process.env.APP_URL; if (!id || !app) return Response.json({ error: "Google Calendar no está configurado (GOOGLE_CLIENT_ID, APP_URL)." }, { status: 503 });
  const state = randomBytes(16).toString("hex");
  const u = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  Object.entries({ client_id: id, redirect_uri: app + "/api/gcal/callback", response_type: "code", scope: "https://www.googleapis.com/auth/calendar.readonly", access_type: "offline", prompt: "consent", state }).forEach(([k, v]) => u.searchParams.set(k, v));
  return new Response(null, { status: 302, headers: { location: u.toString(), "set-cookie": `gstate=${state}; HttpOnly; Secure; SameSite=Lax; Path=/api/gcal; Max-Age=600` } });
}
