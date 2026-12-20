import { describe, it, expect } from "vitest";
import { cierreDia } from "./cierre";
const H: [string, string][] = [["a", "Agua"], ["b", "Estudio"], ["c", "Paseo"]], w = (k: string) => ({ a: 1, b: 3, c: 2 } as any)[k];
describe("cierreDia", () => {
  it("mejor = hecho de más peso; mañana = pendiente de más peso", () => expect(cierreDia({ habits: { a: true, c: true } }, H, w)).toEqual({ hechos: 2, total: 3, mejor: "Paseo", manana: "Estudio" }));
  it("día perfecto o vacío", () => { expect(cierreDia({ habits: { a: true, b: true, c: true } }, H, w).manana).toBeNull(); expect(cierreDia({}, H, w).mejor).toBeNull(); });
});
