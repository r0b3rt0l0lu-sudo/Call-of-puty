import { afterAll, describe, expect, it } from "vitest";
import { conCrono, C, cleanConfig, pantallas, questionIds, setConfig, SAAS_DEFAULT } from "../index";
describe("personalizar", () => {
  const antes = { ...C }; afterAll(() => setConfig(antes));
  it("una config antigua conserva el comportamiento de siempre", () => {
    const c = cleanConfig({ habits: SAAS_DEFAULT.habits, onboarded: true });
    expect(c).toMatchObject({ goalsWindow: [6, 8], meta: 8, glasses: 8, horas: { am: 5, pm: 20 }, tabs: ["/progreso", "/crecimiento", "/coach"], tiempo: [0, 60, 60, 60, 60, 60, 0] }); expect(c.partes).toBeUndefined();
  });
  it("sanea horas, partes y barra", () => {
    const c = cleanConfig({ goalsWindow: [22, 3], meta: 99, horas: { am: 1, pm: "x" }, partes: ["noche", "zzz", "noche"], tabs: ["/foco", "/foco", "/tutor", "/mala"], features: { tutor: false, crono: true } });
    expect(c.goalsWindow).toEqual([22, 23]); expect(c.meta).toBe(10); expect(c.horas).toEqual({ am: 3, pm: 20 }); expect(c.partes).toEqual(["habitos", "noche"]); expect(c.tabs).toEqual(["/foco", "/progreso", "/crecimiento"]);
    expect(cleanConfig({ goalsWindow: [10] }).goalsWindow).toEqual([10, 11]); expect(cleanConfig(c)).toEqual(c);
  });
  it("sin Diario las preguntas no cuentan", () => { setConfig(cleanConfig({ partes: ["noche"] })); expect(questionIds).toEqual([]); setConfig(cleanConfig({})); expect(questionIds.length).toBe(7); });
  it("lo que se ha unido o retirado se traduce", () => {
    const c = cleanConfig({ tabs: ["/rachas", "/historia", "/resumen"], pepis: [["movil", "•", "Móvil"], ["liar", "🤥", "Mentir"]], tiempo: [30, "x", -5, 9999], features: { horas: false } });
    expect(c.tabs).toEqual(["/progreso", "/crecimiento", "/coach"]); expect(cleanConfig({ tabs: ["/examenes", "/semana", "/calendario?p=revision"] }).tabs).toEqual(["/progreso", "/examenes", "/crecimiento"]); expect(c.pepis.map(([k]) => k)).toEqual(["movil"]); expect(c.tiempo).toEqual([30, 60, 0, 720, 60, 60, 0]);
    expect(pantallas(c.features).map(([h]) => h)).not.toContain("/foco"); expect(cleanConfig(c)).toEqual(c);
    // el cronómetro nace apagado, también en cuentas anteriores, y sin horas no aparece aunque se active
    expect(cleanConfig({ tabs: ["/foco"], features: { horas: true } })).toMatchObject({ features: { crono: false }, tabs: ["/progreso", "/crecimiento", "/coach"] });
    expect([{ crono: true }, { crono: true, horas: false }].map((f) => conCrono(cleanConfig({ features: f }).features))).toEqual([true, false]);
  });
});
