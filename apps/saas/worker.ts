import * as assetlinks from "./app/.well-known/assetlinks.json/route";
import * as borrar from "./app/api/account/delete/route";
import * as coach from "./app/api/ai/coach/route";
import * as plan from "./app/api/ai/plan/route";
import * as tutor from "./app/api/ai/tutor/route";
import * as recordatorios from "./app/api/cron/recordatorios/route";
import * as gcalAuth from "./app/api/gcal/auth/route";
import * as gcalCallback from "./app/api/gcal/callback/route";
import * as gcalEvents from "./app/api/gcal/events/route";
import * as push from "./app/api/push/subscribe/route";
import * as checkout from "./app/api/stripe/checkout/route";
import * as webhook from "./app/api/stripe/webhook/route";

/** Las mismas rutas que en Vercel. Al añadir una en app/, añadirla aquí: worker.test.ts avisa si falta. */
export const RUTAS: Record<string, Record<string, unknown>> = {
  "/.well-known/assetlinks.json": assetlinks, "/api/account/delete": borrar, "/api/ai/coach": coach, "/api/ai/plan": plan, "/api/ai/tutor": tutor, "/api/cron/recordatorios": recordatorios,
  "/api/gcal/auth": gcalAuth, "/api/gcal/callback": gcalCallback, "/api/gcal/events": gcalEvents, "/api/push/subscribe": push, "/api/stripe/checkout": checkout, "/api/stripe/webhook": webhook,
};
type Env = { ASSETS: { fetch: (r: Request) => Promise<Response> } };
/** Un trozo de un archivo. Safari no reproduce un vídeo si no se le sirve a trozos, y los archivos de Cloudflare salen siempre enteros. */
export async function trozo(r: Response, rango: string | null): Promise<Response> {
  const m = /^bytes=(\d*)-(\d*)$/.exec(rango ?? ""), h = new Headers(r.headers); h.set("accept-ranges", "bytes"); if (r.status !== 200 || !m || (!m[1] && !m[2])) return new Response(r.body, { status: r.status, headers: h });
  const b = await r.arrayBuffer(), n = b.byteLength, a = m[1] ? +m[1] : Math.max(0, n - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  h.delete("content-length"); h.set("content-range", a > z ? `bytes */${n}` : `bytes ${a}-${z}/${n}`); return a > z ? new Response(null, { status: 416, headers: h }) : new Response(b.slice(a, z + 1), { status: 206, headers: h });
}
/** Entrada en Cloudflare: solo llega aquí lo que no es una página ni un archivo, y los vídeos (`run_worker_first`). */
export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const p = new URL(req.url).pathname, ruta = Object.hasOwn(RUTAS, p) ? RUTAS[p] : undefined; 
    if (!ruta) { const rango = req.headers.get("range"), r = await env.ASSETS.fetch(rango ? new Request(req.url) : req); return p.endsWith(".mp4") && req.method === "GET" ? trozo(r, rango) : r; } // vídeo o página 404
    const fn = ["GET", "POST", "DELETE"].includes(req.method) ? ruta[req.method] as ((r: Request) => Promise<Response>) | undefined : undefined;
    if (!fn) return new Response(null, { status: 405 });
    try { return await fn(req); } catch (e) { console.error(e); return Response.json({ error: "No se ha podido completar. Inténtelo de nuevo." }, { status: 500 }); }
  },
  /** Avisos diarios: hace de Vercel Cron. */
  async scheduled() {
    const r = await recordatorios.GET(new Request("https://cron/", { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } })); console.log("avisos", r.status, await r.text());
  },
};
