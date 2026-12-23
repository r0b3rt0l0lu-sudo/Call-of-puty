import { describe, it, expect } from "vitest";
import { cleanSetup, pasosDe, setupState, veSetup } from "./setup";
import { conOriginal } from "./original";
import { profileConfig } from "./profiles";
import { cleanConfig } from "./saas";
import type { AppConfig } from "./runtime";
import type { Days } from "../types";
describe("setup", () => {
  const con = (setup: object = {}, x: Partial<AppConfig> = {}) => cleanConfig({ ...profileConfig("profesional"), ...x, setup });
  const uso = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`2026-12-0${i + 1}`, { habits: { foco: true } }])) as Days, HOY = "2026-12-20";
  it("al empezar solo los vídeos; el completo, tras tres días con algo registrado", () => {
    expect(setupState(con(), {}, HOY)).toBe("tutoriales"); expect(setupState(con({ done: ["tutoriales"] }), uso(2), HOY)).toBeNull();
    expect(setupState(con({ done: ["tutoriales"] }), uso(3), HOY)).toBe("completo"); expect(setupState(con(), { "2026-12-01": { hw: {} }, "2026-12-02": {}, "2026-12-03": {} } as Days, HOY)).toBe("tutoriales");
  });
  it("«Más adelante» lo aparta dos semanas", () => { expect(setupState(con({ pausa: "2026-12-07" }), uso(5), HOY)).toBeNull(); expect(setupState(con({ pausa: "2026-12-06" }), uso(5), HOY)).toBe("completo"); });
  it("terminado, vuelve al mes como puesta al día", () => { expect(setupState(con({ revisado: "2026-11-21" }), uso(5), HOY)).toBeNull(); expect(setupState(con({ revisado: "2026-11-20" }), uso(5), HOY)).toBe("al-dia"); });
  it("se completa al ver el último paso", () => {
    const c = con(), l = pasosDe(c, "completo"), r = l.reduce<AppConfig>((x, p) => { expect(x.setup!.revisado).toBeUndefined(); return { ...x, setup: veSetup(x, p, HOY) }; }, c);
    expect(r.setup).toMatchObject({ done: l, revisado: HOY }); expect(veSetup(r, "ia", "2026-12-30").revisado).toBe(HOY); expect(cleanConfig(r).setup).toEqual(r.setup);
  });
  it("no recorre lo que ya trae la rutina del creador ni un Diario oculto", () => {
    expect(pasosDe(conOriginal(con(), true), "completo")).toEqual(["ia", "coach", "hoy"]); expect(pasosDe(conOriginal(con(), true), "al-dia")).toEqual(["coach"]);
    expect(pasosDe(con({}, { partes: ["habitos", "noche"] }), "completo")).not.toContain("preguntas");
  });
  it("limpia basura y reinicia el onboarding anterior", () => { expect(cleanSetup(undefined).done).toEqual([]); expect(cleanSetup({ done: ["coach", "zzz", "coach"], revisado: "x" })).toEqual({ done: ["coach"], revisado: undefined, pausa: undefined }); expect(cleanSetup({ start: "2026-12-20", done: ["coach"] }).done).toEqual([]); });
  it("quien entra como estudiante u opositor ya ha dicho a qué se dedica", () => { expect(profileConfig("estudiante").ai?.perfil).toEqual({ ocupacion: ["estudios"] }); expect(profileConfig("opositor").ai?.perfil).toEqual({ ocupacion: ["oposicion"] }); expect(profileConfig("libre").ai?.perfil).toEqual({}); });
});
