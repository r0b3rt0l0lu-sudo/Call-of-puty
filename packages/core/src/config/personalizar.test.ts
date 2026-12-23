import { afterAll, describe, expect, it } from "vitest";
import { C, cleanConfig, profileConfig, questionIds, setConfig, sumaPerfil, SAAS_DEFAULT } from "../index";
describe("personalizar", () => {
  const antes = { ...C }; afterAll(() => setConfig(antes));
  it("una config antigua conserva el comportamiento de siempre", () => {
    const c = cleanConfig({ habits: SAAS_DEFAULT.habits, onboarded: true });
    expect(c).toMatchObject({ goalsWindow: [6, 8], meta: 8, glasses: 8, horas: { am: 5, pm: 20 }, tabs: ["/semana", "/calendario", "/coach"] }); expect(c.partes).toBeUndefined();
  });
  it("sanea horas, partes y barra", () => {
    const c = cleanConfig({ goalsWindow: [22, 3], meta: 99, horas: { am: 1, pm: "x" }, partes: ["noche", "zzz", "noche"], tabs: ["/foco", "/foco", "/tutor", "/mala"], features: { tutor: false } });
    expect(c.goalsWindow).toEqual([22, 23]); expect(c.meta).toBe(10); expect(c.horas).toEqual({ am: 3, pm: 20 }); expect(c.partes).toEqual(["habitos", "noche"]); expect(c.tabs).toEqual(["/foco", "/semana", "/calendario"]);
    expect(cleanConfig({ goalsWindow: [10] }).goalsWindow).toEqual([10, 11]); expect(cleanConfig(c)).toEqual(c);
  });
  it("sin Diario las preguntas no cuentan", () => { setConfig(cleanConfig({ partes: ["noche"] })); expect(questionIds).toEqual([]); setConfig(cleanConfig({})); expect(questionIds.length).toBe(7); });
  it("sumar un perfil añade sin quitar ni repetir", () => {
    const a = { ...profileConfig("profesional"), weights: { ...profileConfig("profesional").weights, ejercicio: 1 } }, b = sumaPerfil(a, "familia");
    expect(b.habits.slice(0, a.habits.length)).toEqual(a.habits); expect(b.habits.map(([k]) => k)).toEqual(expect.arrayContaining(["familia", "orden"])); expect(b.habits.filter(([k]) => k === "ejercicio")).toHaveLength(1);
    expect(b.weights.ejercicio).toBe(1); expect(b.weights.familia).toBe(3); expect(b.habitIcons?.familia).toBe("corazon"); expect(b.weekCats.filter(([, l]) => /Familia/.test(l))).toHaveLength(1); expect(b.tabs).toEqual(a.tabs); expect(sumaPerfil(b, "familia")).toEqual(b);
  });
});
