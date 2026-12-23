import { describe, expect, it } from "vitest";
import { FUNCIONES, ajustes, cleanConfig, profileConfig, retira, sobra, soloEsencial, type AppConfig, type Days } from "../index";
import { addDays } from "../dates";
const HOY = "2026-12-23", on = (c: AppConfig) => FUNCIONES.filter((f) => f.on(c)).map((f) => f.id);
const dias = (n: number, d: object): Days => Object.fromEntries(Array.from({ length: n }, (_, i) => [addDays(HOY, -1 - i), structuredClone(d)])) as Days;
describe("funciones heredadas", () => {
  it("una cuenta existente las conserva todas y solo lo esencial las retira", () => {
    expect(on(cleanConfig({ onboarded: true }))).toHaveLength(5);
    const c = soloEsencial(profileConfig("profesional")); expect(on(c)).toEqual([]); expect(cleanConfig(c)).toEqual(c);
  });
  it("quien estudia no pierde el estudio", () => { expect(on(soloEsencial(profileConfig("opositor")))).toEqual(["estudio"]); });
  it("cada una se quita y se recupera", () => { for (const f of FUNCIONES) { const c = profileConfig("libre"), sin = cleanConfig(f.pon(c, false)); expect(f.on(sin)).toBe(false); expect(f.on(cleanConfig(f.pon(sin, true)))).toBe(true); } });
});
describe("ajustes según las respuestas", () => {
  const con = (id: string, perfil: Record<string, string[]>) => { const c = profileConfig(id); return cleanConfig({ ...c, ai: { ...c.ai, perfil } }); };
  it("sin respuestas no propone nada", () => expect(ajustes(profileConfig("libre"))).toEqual([]));
  it("propone, se aplica y deja de proponerse", () => {
    const c = con("profesional", { jornada: ["tarde"], freno: ["exceso", "posponer"], sueno: ["5"], actividad: ["0"], ocupacion: ["empleo"], hogar: ["pequenos"] });
    expect(ajustes(c).map((a) => a.id)).toEqual(["franja", "uno", "posponer", "sueno", "familia", "entreno", "estudio"]);
    const n = cleanConfig(ajustes(c).reduce((x, a) => a.pon(x), c)); expect(n).toMatchObject({ goalsWindow: [9, 13], objetivosDia: 1, gymDays: [1, 4] }); expect(ajustes(n)).toEqual([]);
  });
  it("respeta lo ajustado a mano, lo descartado y los temas que no se quieren tratar", () => {
    const c = con("libre", { jornada: ["tarde"], evitar: ["peso"] });
    expect(ajustes(c).map((a) => a.id)).toEqual(["franja", "peso"]);
    expect(ajustes(cleanConfig({ ...c, goalsWindow: [7, 9], vistos: ["a:peso"] }))).toEqual([]);
  });
});
describe("lo que no se usa", () => {
  const c = profileConfig("libre"), uso = { habits: { ejercicio: true }, answers: Object.fromEntries(c.questions.slice(1).map(([k]) => [k, "no"])), routine: { am: { plan: "x", brief: true, promise: { lie: "no" } }, pm: { auto: true, goalsReview: true, stretch: true, thanks: "x" } }, goals: [{ t: "x" }], v: { valentia: { s: 3 } }, planCalc: "si", liar: { tempt: "no" } };
  it("espera a tener diez días con registro", () => { expect(sobra(c, dias(9, uso), HOY)).toBeNull(); expect(sobra(c, {}, HOY)).toBeNull(); });
  it("ofrece la pregunta sin responder; retirada o conservada, no vuelve", () => {
    const d = dias(10, uso), s = sobra(c, d, HOY)!; expect(s).toMatchObject({ id: "pregunta:ayuda", tipo: "pregunta" });
    expect(sobra(retira(c, s.id), d, HOY)).toBeNull(); expect(sobra({ ...c, vistos: [s.id] }, d, HOY)).toBeNull();
  });
  it("los días anteriores al último cambio no cuentan", () => expect(sobra({ ...c, cambio: addDays(HOY, -5) }, dias(10, uso), HOY)).toBeNull());
  it("si no se toca una parte entera, ofrece la parte y no sus piezas; con rutina guiada, no", () => {
    const d = dias(10, { ...uso, routine: { pm: uso.routine.pm }, goals: undefined, answers: { ...uso.answers, ayuda: "si" } }); expect(sobra(c, d, HOY)!.id).toBe("parte:manana");
    expect(retira(c, "parte:manana").partes).not.toContain("manana"); expect(sobra({ ...c, routine: { ...c.routine, am: { guia: "x" } as object } }, d, HOY)).toBeNull();
  });
  it("un paso suelto", () => { const d = dias(12, { ...uso, answers: { ...uso.answers, ayuda: "si" }, v: undefined }), s = sobra(c, d, HOY)!; expect(s.id).toBe("paso:pm:virtues"); expect(retira(c, s.id).routine?.pm?.off).toContain("virtues"); });
});
