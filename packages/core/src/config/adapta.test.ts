import { describe, expect, it } from "vitest";
import { FUNCIONES, ajustes, cleanConfig, profileConfig, retira, sobra, soloEsencial, type AppConfig, type Days } from "../index";
import { addDays } from "../dates";
const HOY = "2026-12-23", on = (c: AppConfig) => FUNCIONES.filter((f) => f.on(c)).map((f) => f.id);
const dias = (n: number, d: object): Days => Object.fromEntries(Array.from({ length: n }, (_, i) => [addDays(HOY, -1 - i), structuredClone(d)])) as Days;
describe("funciones heredadas", () => {
  it("una cuenta existente las conserva todas y solo lo esencial las retira", () => {
    expect(on(cleanConfig({ onboarded: true }))).toHaveLength(3);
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
  it("las respuestas también eligen el tono, la calma y los exámenes; un tono propio se respeta", () => {
    const r = { objetivo: ["estres"], tiempo: ["15"], fallo: ["animo"], ocupacion: ["estudios"] }, c = soloEsencial(con("profesional", {})), d = cleanConfig({ ...c, habits: c.habits.filter(([k]) => k !== "meditacion"), ai: { ...c.ai, perfil: r } });
    expect(ajustes(d).map((a) => a.id)).toEqual(["uno", "meditacion", "examenes", "tono"]);
    const n = cleanConfig(ajustes(d).reduce((x, a) => a.pon(x), d)); expect(n).toMatchObject({ objetivosDia: 1, features: { examenes: true }, ai: { tone: "suave y motivador" } }); expect(ajustes(n)).toEqual([]);
    expect(ajustes(cleanConfig({ ...d, ai: { ...d.ai, tone: "con humor" } })).map((a) => a.id)).not.toContain("tono");
  });
  it("si cambia una respuesta, lo aplicado antes se vuelve a proponer", () => {
    const con1 = (c: any, r: object) => cleanConfig({ ...c, ai: { ...c.ai, perfil: r } }), aplica = (c: any) => cleanConfig(ajustes(c).reduce((x, a) => a.pon(x), c));
    const a = aplica(con1(soloEsencial(con("profesional", {})), { jornada: ["tarde"], actividad: ["0"] })), b = con1(a, { jornada: ["noche"], actividad: ["5"] });
    expect(ajustes(a)).toEqual([]); expect(ajustes(b).map((x) => x.id)).toEqual(["franja", "entreno"]); expect(aplica(b)).toMatchObject({ goalsWindow: [14, 18], gymDays: [1, 2, 3, 4, 5] });
  });
  it("respeta lo ajustado a mano, lo descartado y los temas que no se quieren tratar", () => {
    const c = con("libre", { jornada: ["tarde"], evitar: ["peso"] });
    expect(ajustes(c).map((a) => a.id)).toEqual(["franja", "peso"]);
    expect(ajustes(cleanConfig({ ...c, goalsWindow: [7, 9], vistos: ["a:peso"] }))).toEqual([]);
  });
});
describe("lo que no se usa", () => {
  const c = profileConfig("libre"), uso = { habits: { ejercicio: true }, answers: Object.fromEntries(c.questions.slice(1).map(([k]) => [k, "no"])), routine: { pm: { auto: true, stretch: true, thanks: "x" } }, tasks: [{ text: "x", done: false, obj: true }], comm: { win: "x" }, pepi: { t1: "ok" } };
  it("espera a tener diez días con registro", () => { expect(sobra(c, dias(9, uso), HOY)).toBeNull(); expect(sobra(c, {}, HOY)).toBeNull(); });
  it("ofrece la pregunta sin responder; retirada o conservada, no vuelve", () => {
    const d = dias(10, uso), s = sobra(c, d, HOY)!; expect(s).toMatchObject({ id: "pregunta:ayuda", tipo: "pregunta" });
    expect(sobra(retira(c, s.id), d, HOY)).toBeNull(); expect(sobra({ ...c, vistos: [s.id] }, d, HOY)).toBeNull();
  });
  it("los días anteriores al último cambio no cuentan", () => expect(sobra({ ...c, cambio: addDays(HOY, -5) }, dias(10, uso), HOY)).toBeNull());
  it("si no se toca una parte entera, ofrece la parte y no sus piezas; con rutina guiada, no", () => {
    const d = dias(10, { ...uso, tasks: [], answers: { ...uso.answers, ayuda: "si" } }); expect(sobra(c, d, HOY)!.id).toBe("parte:manana");
    expect(retira(c, "parte:manana").partes).not.toContain("manana"); expect(sobra({ ...c, routine: { ...c.routine, am: { guia: "x" } } }, d, HOY)).toBeNull();
  });
  it("un paso suelto", () => { const d = dias(12, { ...uso, answers: { ...uso.answers, ayuda: "si" }, comm: undefined }), s = sobra(c, d, HOY)!; expect(s.id).toBe("paso:pm:review"); expect(retira(c, s.id).routine?.pm?.off).toContain("review"); expect(sobra({ ...c, features: { comunicacion: false } }, d, HOY)).toBeNull(); });
});
