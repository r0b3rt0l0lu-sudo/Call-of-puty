import { describe, it, expect } from "vitest";
import { cleanSetup, MUDAN, setupState } from "./setup";
import { CUESTIONARIO } from "./cuestionario";
import { profileConfig } from "./profiles";
import { cleanConfig } from "./saas";
import type { Days } from "../types";
describe("setup", () => {
  const con = (setup: object = {}) => cleanConfig({ ...profileConfig("profesional"), setup });
  const uso = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`2026-12-0${i + 1}`, { habits: { foco: true } }])) as Days, HOY = "2026-12-20";
  it("al empezar solo los vídeos; «A su medida», tras tres días con algo registrado", () => {
    expect(setupState(con(), {}, HOY)).toBe("videos"); expect(setupState(con({ videos: true }), uso(2), HOY)).toBeNull(); expect(setupState(con({ videos: true }), uso(3), HOY)).toBe("medida");
    expect(setupState(con(), { "2026-12-01": { hw: {} }, "2026-12-02": {}, "2026-12-03": {} } as Days, HOY)).toBe("videos");
  });
  it("quien lo hace antes de tiempo no vuelve a verlo hasta el mes", () => expect(setupState(con({ revisado: HOY }), uso(9), HOY)).toBeNull());
  it("«Más adelante» lo aparta dos semanas", () => { expect(setupState(con({ pausa: "2026-12-07" }), uso(5), HOY)).toBeNull(); expect(setupState(con({ pausa: "2026-12-06" }), uso(5), HOY)).toBe("medida"); });
  it("al mes, puesta al día", () => { expect(setupState(con({ revisado: "2026-11-21" }), uso(5), HOY)).toBeNull(); expect(setupState(con({ revisado: "2026-11-20" }), uso(5), HOY)).toBe("al-dia"); });
  it("a los noventa días de firmar, renovar el compromiso; en pausa no se ofrece nada", () => { const c = (fecha: string, setup = {}) => cleanConfig({ ...con({ revisado: HOY, ...setup }), compromiso: { texto: "x", firma: "t:Ana", fecha } });
    expect(setupState(c("2026-09-21"), {}, HOY)).toBe("compromiso"); expect(setupState(c("2026-09-22"), {}, HOY)).toBeNull(); expect(setupState(c("2026-09-21", { pausa: HOY }), {}, HOY)).toBeNull(); expect(setupState(c("2026-09-21"), { [HOY]: { pausa: true } }, HOY)).toBeNull(); });
  it("limpia basura y olvida el formato anterior", () => { expect(cleanSetup(undefined)).toEqual({}); expect(cleanSetup({ start: "2026-12-20", done: ["coach"], videos: 1, revisado: "x" })).toEqual({}); });
  it("la puesta al día solo repasa preguntas que existen", () => expect(MUDAN.every((id) => CUESTIONARIO.some((p) => p.id === id))).toBe(true));
  it("quien entra como estudiante u opositor ya ha dicho a qué se dedica", () => { expect(profileConfig("estudiante").ai?.perfil).toEqual({ ocupacion: ["estudios"] }); expect(profileConfig("opositor").ai?.perfil).toEqual({ ocupacion: ["oposicion"] }); expect(profileConfig("libre").ai?.perfil).toEqual({}); });
});
