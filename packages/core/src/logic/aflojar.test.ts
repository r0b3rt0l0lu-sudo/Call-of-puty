import { describe, expect, it } from "vitest";
import { cleanConfig } from "../config/saas";
import { renueva } from "../config/fase";
import { setupState } from "../config/setup";
import { afloja } from "./aflojar";
import { notaOf } from "./nota";
const f = (dias: number, de: number, a: number) => ({ dias, de, a }), L = { on: [{ id: "ig", tope: 30 }, { id: "yt" }], horas: [f(31, 540, 840), f(127, 1320, 420)] }, MAR4 = 1440 + 240, MAR10 = 1440 + 600;
describe("aflojar el bloqueo", () => {
  it("quitar una app o subir su tiempo", () => {
    expect(afloja(L, { ...L, on: [L.on[0]] }, MAR4)).toBe(true); expect(afloja(L, { ...L, on: [{ id: "ig", tope: 35 }, L.on[1]] }, MAR4)).toBe(true); expect(afloja(L, { ...L, on: [{ id: "ig", tope: 0 }, L.on[1]] }, MAR4)).toBe(true);
    expect(afloja(L, { ...L, on: [{ id: "ig", tope: 25 }, { id: "yt", tope: 60 }, { id: "tk" }] }, MAR4)).toBe(false);
  });
  it("acortar el horario; moverlo solo si suelta lo que está en pausa", () => {
    expect(afloja(L, { ...L, horas: [f(31, 540, 840)] }, MAR10)).toBe(true); expect(afloja(L, { ...L, horas: [f(31, 540, 839), f(127, 1320, 420)] }, 0)).toBe(true);
    const mov = { ...L, horas: [f(31, 660, 960), f(127, 1320, 420)] }; expect(afloja(L, mov, 1440 + 1200)).toBe(false); expect(afloja(L, mov, MAR10)).toBe(true);
    expect(afloja(L, { ...L, horas: [f(127, 1320, 840)] }, MAR10)).toBe(false); // más larga aunque sea otra
    expect(afloja({ ...L, horas: [f(64, 0, 0)] }, { ...L, horas: [f(64, 1380, 1380)] }, 6 * 1440 + 1400)).toBe(false); // 24 h que cruzan al lunes
  });
  it("dejar de bloquear al estudiar", () => { const e = { on: [{ id: "yt" }], horas: [], estudio: true }; expect(afloja(e, { ...e, estudio: false }, 0)).toBe(true); expect(afloja(e, { ...e, on: [] }, 0)).toBe(true); expect(afloja({ ...e, estudio: false }, e, 0)).toBe(false); });
  it("sin nada protegido no cuesta", () => { expect(afloja({ on: [], horas: L.horas }, { on: [], horas: [] }, MAR10)).toBe(false); expect(afloja({ on: L.on.slice(1), horas: [] }, { on: [], horas: [] }, MAR10)).toBe(false); });
  it("los puntos salen de la nota de ese día, sin bajar de cero", () => { const d = { habits: { a: true, b: true } }; expect(notaOf({ ...d, menos: 2 }, ["a", "b"], [])).toBe(8); expect(notaOf({ habits: { a: true }, menos: 6 }, ["a", "b"], [])).toBe(0); });
});
describe("opción dura", () => {
  const k = { texto: "Correr", firma: "t:Ana", fecha: "2026-12-01" }, rota = { ...k, firma: "", rota: "2026-12-26" };
  it("solo con firma, y con los pases contados", () => {
    expect(cleanConfig({ compromiso: k, bloqueo: { duro: true, pases: 1 } }).bloqueo).toEqual({ duro: true, pases: 1 }); expect(cleanConfig({ bloqueo: { duro: true } }).bloqueo).toBeUndefined();
    expect(cleanConfig({ compromiso: rota, bloqueo: { duro: true, pases: 9 } }).bloqueo).toEqual({ pases: 2 });
  });
  it("sin la firma queda el objetivo, se ofrece firmar y al hacerlo vuelve", () => {
    const c = cleanConfig({ compromiso: { ...rota, firma: "t:Ana" } }); expect(c.compromiso).toEqual(rota); expect(setupState(c, {}, "2026-12-26")).toBe("compromiso");
    const n = renueva(c, {}, { texto: "Correr", diario: "", firma: "t:Ana", hoy: "2026-12-27" }).compromiso!; expect(n.firma).toBe("t:Ana"); expect(n.rota).toBeUndefined(); expect(n.antes).toHaveLength(1);
  });
});
