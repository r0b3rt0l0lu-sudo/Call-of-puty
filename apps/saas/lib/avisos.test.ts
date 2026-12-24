import { afterEach, expect, it, vi } from "vitest";
import * as webpush from "web-push";
const db: any = { push_subs: [], days: [] }, altas: any[] = [];
vi.mock("./sbAdmin", () => ({ who: async () => ({ uid: "u1" }), sbAdmin: () => ({ from: (t: string) => { const q: any = { select: () => q, in: () => q, delete: () => q, eq: () => q, upsert: async (x: any) => { altas.push(x); return {}; }, then: (f: any) => f({ data: db[t] }) }; return q; } }) }));
import { GET } from "../app/api/cron/recordatorios/route";
import { POST } from "../app/api/push/subscribe/route";
const claves = webpush.generateVAPIDKeys(), keys = { p256dh: webpush.generateVAPIDKeys().publicKey, auth: "AAAAAAAAAAAAAAAAAAAAAA" };
afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
it("cada persona recibe los suyos a su hora local", async () => {
  vi.stubEnv("CRON_SECRET", "c"); vi.stubEnv("NEXT_PUBLIC_VAPID_PUBLIC_KEY", claves.publicKey); vi.stubEnv("VAPID_PRIVATE_KEY", claves.privateKey);
  const sub = (id: string, x = {}) => ({ user_id: id, endpoint: "https://p/" + id, sub: { endpoint: "https://p/" + id, keys, ...x } });
  db.push_subs = [sub("siempre"), sub("cumplido"), sub("manana", { horas: { manana: 8 } }), sub("canarias", { horas: { tarde: 20 }, tz: "Atlantic/Canary" }), sub("nada", { horas: {} })];
  db.days = [{ user_id: "cumplido", date: "2026-12-23", data: { habits: { a: true } } }];
  const pide = vi.fn(async (_: string) => new Response(null, { status: 201 })); vi.stubGlobal("fetch", pide);
  const a = async (iso: string) => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(iso)); pide.mockClear(); expect((await GET(new Request("https://x", { headers: { authorization: "Bearer c" } }))).status).toBe(200); return pide.mock.calls.map((c) => c[0].slice(10)); };
  expect(await a("2026-12-23T07:00:00Z")).toEqual(["manana"]); expect(await a("2026-12-23T19:00:00Z")).toEqual(["siempre"]); expect(await a("2026-12-23T20:00:00Z")).toEqual(["canarias"]); expect(await a("2026-07-15T18:00:00Z")).toEqual(["siempre", "cumplido"]); expect(await a("2026-12-23T12:00:00Z")).toEqual([]);
});
it("el alta guarda solo horas y zona válidas", async () => {
  const pon = (b: object) => POST(new Request("https://x", { method: "POST", body: JSON.stringify({ sub: { endpoint: "https://p/1", keys }, ...b }) }));
  await pon({ horas: { manana: 8, tarde: 3 }, tz: "Atlantic/Canary" }); await pon({ tz: "No/Existe" });
  expect(altas.map((x) => [x.sub.horas, x.sub.tz])).toEqual([[{ manana: 8 }, "Atlantic/Canary"], [undefined, undefined]]);
});
