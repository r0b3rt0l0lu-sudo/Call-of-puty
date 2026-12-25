import { readdirSync, readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import worker, { RUTAS, trozo } from "../worker";
const app = new URL("../app/", import.meta.url), ASSETS = { fetch: vi.fn(async () => new Response("", { status: 404 })) }, pide = (p: string, method = "GET") => worker.fetch(new Request("https://x" + p, { method }), { ASSETS }).then((r) => r.status);
it("Cloudflare atiende todas las rutas de la app", () => { expect(Object.keys(RUTAS).sort()).toEqual(readdirSync(app, { recursive: true }).map(String).filter((f) => f.endsWith("route.ts")).map((f) => "/" + f.replace("/route.ts", "")).sort()); });
it("método no admitido, ruta desconocida y nombres heredados", async () => { expect(await pide("/api/ai/coach")).toBe(405); expect(await pide("/nada")).toBe(404); expect(await pide("/api/cron/recordatorios")).toBe(401); expect(await pide("/api/ai/coach", "PUT")).toBe(405); expect(ASSETS.fetch).toHaveBeenCalledTimes(1); });
it("vídeos a trozos", async () => {
  const t = async (r: string | null) => { const x = await trozo(new Response("0123456789"), r); return [x.status, await x.text(), x.headers.get("content-range")]; };
  expect(await t("bytes=0-1")).toEqual([206, "01", "bytes 0-1/10"]); expect(await t("bytes=7-")).toEqual([206, "789", "bytes 7-9/10"]); expect(await t("bytes=-2")).toEqual([206, "89", "bytes 8-9/10"]); expect(await t("bytes=5-99")).toEqual([206, "56789", "bytes 5-9/10"]);
  expect(await t("bytes=10-")).toEqual([416, "", "bytes */10"]); expect(await t(null)).toEqual([200, "0123456789", null]); expect(await t("bytes=-")).toEqual([200, "0123456789", null]);
});
it("wrangler.jsonc deja llegar al worker todas las rutas y los vídeos", () => {
  const lista: string[] = JSON.parse(/"run_worker_first": (\[.*?\])/.exec(readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8"))![1]);
  const llega = (p: string) => lista.some((l) => { const [a, b] = l.split("*"); return p.startsWith(a) && p.endsWith(b); });
  expect([...Object.keys(RUTAS), "/tutoriales/hoy.mp4"].filter((p) => !llega(p))).toEqual([]); expect(llega("/ajustes")).toBe(false);
});
