import { describe, expect, it } from "vitest";
import { all } from "@midia/ui/lib/store";

// Simula la consulta de Supabase: devuelve como mucho 1000 filas por llamada, según range().
const fake = (n: number) => () => ({ range: async (a: number, b: number) => ({ data: Array.from({ length: Math.max(0, Math.min(b + 1, n) - a) }, (_, i) => a + i), error: null }) });
describe("all (paginación)", () => {
  it.each([0, 999, 1000, 1001, 2500])("trae las %i filas sin repetir ni perder", async (n) => {
    const r = await all(fake(n)); expect(r.length).toBe(n); expect(new Set(r).size).toBe(n);
  });
  it("propaga el error", async () => { await expect(all(() => ({ range: async () => ({ data: null, error: new Error("x") }) }))).rejects.toThrow("x"); });
});
