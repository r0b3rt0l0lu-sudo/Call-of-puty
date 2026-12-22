import { describe, expect, it, vi } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { rejillaCompartida } from "./rejilla";

const T = "0b0e3c1a-1111-4222-8333-444455556666";
const sb = (owners: object[]) => {
  const f = vi.fn(async (u: any) => { const s = decodeURIComponent(String(u)); return Response.json(s.includes("/kv?") ? owners : s.includes("/profiles?") ? [{ config: { habits: [["leer", "Leer"]], questions: [["q", "PRIVADO"]] } }] : [{ date: "2026-12-22", habits: { leer: true, oculto: "PRIVADO" } }]); });
  return { f, c: createClient("http://x", "k", { global: { fetch: f as any } }) };
};
describe("rejilla compartida", () => {
  it("solo salen hábitos y marcas, y solo de su dueño y de 7 días", async () => {
    const { f, c } = sb([{ user_id: "u1" }]);
    expect(await rejillaCompartida(c, T, "2026-12-22")).toEqual({ habits: [["leer", "Leer"]], days: { "2026-12-22": { habits: { leer: true } } } });
    const dias = decodeURIComponent(String(f.mock.calls.find(([u]) => String(u).includes("/days?"))![0]));
    expect(dias).toContain("select=date,habits:data->habits&user_id=eq.u1&date=gte.2026-12-16&date=lte.2026-12-22");
  });
  it("token mal formado: ni pregunta a la base; anulado o repetido: nada", async () => {
    const a = sb([{ user_id: "u1" }]); expect(await rejillaCompartida(a.c, "x' or 1=1", "2026-12-22")).toBeNull(); expect(a.f).not.toHaveBeenCalled();
    expect(await rejillaCompartida(sb([]).c, T, "2026-12-22")).toBeNull();
    expect(await rejillaCompartida(sb([{ user_id: "u1" }, { user_id: "u2" }]).c, T, "2026-12-22")).toBeNull();
  });
});
