import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PERMISO_V } from "@midia/core";
let config: any; const rpc = vi.fn(async () => ({ data: true, error: null }));
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ auth: { getUser: async () => ({ data: { user: { id: "u" } } }) }, rpc, from: (t: string) => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: t === "profiles" ? { config } : null }) }) }) }) }) }));
import { guard } from "./guard";
const llama = async (permiso?: object) => { config = { onboarded: true, permiso }; const fn = vi.fn(async () => Response.json({ ok: true })), r = await guard(new Request("http://x", { headers: { authorization: "Bearer t" } }), "coach", fn); return [r.status, fn.mock.calls.length, rpc.mock.calls.length]; };
beforeEach(() => { rpc.mockClear(); vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://x.supabase.co"); vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "k"); });
afterEach(() => vi.unstubAllEnvs());
it("sin permiso de IA no se envía nada ni se gasta cupo", async () => {
  expect(await llama()).toEqual([403, 0, 0]); expect(await llama({ v: PERMISO_V, at: PERMISO_V })).toEqual([403, 0, 0]);
  expect(await llama({ v: PERMISO_V, at: PERMISO_V, ia: PERMISO_V })).toEqual([200, 1, 1]);
});
