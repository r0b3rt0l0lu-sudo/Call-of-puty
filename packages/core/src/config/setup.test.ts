import { describe, it, expect } from "vitest";
import { cleanSetup, setupState, SETUP_STEPS } from "./setup";
import { conOriginal } from "./original";
import { profileConfig } from "./profiles";
import { cleanConfig } from "./saas";
import type { AppConfig } from "./runtime";
describe("setup", () => {
  const con = (done: string[] = [], tutor = false, x: Partial<AppConfig> = {}) => cleanConfig({ ...profileConfig("profesional"), features: { tutor }, setup: { start: "2026-12-20", done }, ...x });
  /** Todos los pasos que vería esa persona, en orden, con los días ya abiertos. */
  const pasos = (c: AppConfig, hoy = "2026-12-30") => { const l: string[] = []; for (let s; (s = setupState({ ...c, setup: { ...c.setup!, done: l } }, hoy)?.next); ) l.push(s.id); return l; };
  it("dos pasos el primer día y dos más cada día", () => {
    expect(pasos(con(), "2026-12-20")).toEqual(["tutoriales", "coach"]);
    expect(pasos(con(), "2026-12-21")).toEqual(["tutoriales", "coach", "preguntas", "rutinas"]);
    expect(setupState(con(["tutoriales", "coach"]), "2026-12-20")).toMatchObject({ next: null, done: 2, total: 5 });
  });
  it("no vuelve a preguntar lo que ya se dijo al entrar o se eligió después", () => {
    expect(pasos(con())).not.toContain("idioma"); expect(pasos(con([], true))[0]).toBe("idioma");
    expect(pasos(con([], false, { routine: { am: { guia: "fogg" } } }))).not.toContain("rutinas");
    expect(pasos(con([], false, { partes: ["habitos", "noche"] }))).not.toContain("preguntas");
    expect(pasos(conOriginal(con([], true), true))).toEqual(["tutoriales", "coach"]);
  });
  it("sin setup no hay nada", () => expect(setupState(cleanConfig({}), "2026-12-20")).toBeNull());
  it("limpia basura", () => { expect(cleanSetup({ start: "x" })).toBeUndefined(); expect(cleanSetup({ start: "2026-12-20", done: ["coach", "zzz", "ia", "coach"] })!.done).toEqual(["coach"]); });
  it("quien entra como estudiante u opositor ya ha dicho a qué se dedica", () => { expect(profileConfig("estudiante").ai?.perfil).toEqual({ ocupacion: ["estudios"] }); expect(profileConfig("opositor").ai?.perfil).toEqual({ ocupacion: ["oposicion"] }); expect(profileConfig("libre").ai?.perfil).toEqual({}); });
});
