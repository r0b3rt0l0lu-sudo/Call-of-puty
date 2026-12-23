import { describe, expect, it } from "vitest";
import { ajustes, cleanConfig, conOriginal, detalleDe, entrenosDe, entrenosHechos, profileConfig } from "../index";
// 2026-12-21 es lunes
const c = cleanConfig({ ...profileConfig("profesional"), suave: "flexiones", entrenos: [{ dep: "atletismo", dias: { 1: { de: 1200, a: 1260 }, 2: { foco: "Series" } } }, { dep: "gimnasio", dias: { 1: { de: 1080, a: 1170, foco: "Pierna" } } }] });
const ids = (iso: string, d?: object) => entrenosDe(c, iso, d as any).map((x) => x.id);
describe("entrenos", () => {
  it("cada día muestra lo suyo, por hora, y los demás la actividad breve", () => {
    expect(ids("2026-12-21")).toEqual(["gimnasio", "atletismo"]); expect(ids("2026-12-22")).toEqual(["atletismo"]); expect(ids("2026-12-23")).toEqual(["flexiones"]);
    expect(entrenosDe(c, "2026-12-21").map(detalleDe)).toEqual(["Pierna, de 18:00 a 19:30", "De 20:00 a 21:00"]); expect(entrenosDe(c, "2026-12-23").map(detalleDe)).toEqual(["3 series de 10"]);
    expect(c.gymDays).toEqual([1, 2]); expect(entrenosDe(profileConfig("libre"), "2026-12-21")).toEqual([]);
  });
  it("cambiar solo un día no toca el plan", () => { expect(ids("2026-12-21", { entreno: "descanso" })).toEqual(["descanso"]); expect(ids("2026-12-23", { entreno: "gimnasio" })).toEqual(["gimnasio"]); expect(ids("2026-12-23", { entreno: "nada" })).toEqual(["flexiones"]); });
  it("la actividad breve no cuenta como entreno de la semana", () => {
    const h = { habits: { ejercicio: true } }; expect(entrenosHechos(c, { "2026-12-21": h, "2026-12-23": h }, "2026-12-23", ["ejercicio"])).toBe(1);
    expect(entrenosHechos(profileConfig("libre"), { "2026-12-21": h, "2026-12-23": h }, "2026-12-23", ["ejercicio"])).toBe(2); expect(entrenosHechos(c, { "2026-12-21": { entrenos: { gimnasio: true } } }, "2026-12-23", ["lectura"])).toBe(1);
  });
  it("sanea lo que llega y conserva los días de antes si no hay deportes", () => {
    expect(cleanConfig({ gymDays: [2], entrenos: [{ dep: "quidditch", dias: { 1: {} } }, { dep: "yoga", dias: { 9: {} } }, { dep: "correr", dias: {} }], suave: "x" })).toMatchObject({ entrenos: [], gymDays: [2], suave: "caminar" });
    expect(cleanConfig({ entrenos: [{ dep: "correr", dias: { 0: { de: 600, a: 500, foco: "Inventado" } } }] }).entrenos).toEqual([{ dep: "correr", dias: { 0: {} } }]);
    expect(cleanConfig(JSON.parse(JSON.stringify(c)))).toEqual(c);
  });
  it("la rutina del creador lo aparta y lo devuelve; con deportes no se proponen otros días", () => {
    const o = cleanConfig(JSON.parse(JSON.stringify(conOriginal(c, true)))); expect(o).toMatchObject({ entrenos: [], gymDays: [1, 3, 5] }); expect(conOriginal(o, false)).toMatchObject({ entrenos: c.entrenos, gymDays: [1, 2], suave: "flexiones" });
    expect(ajustes({ ...c, gymDays: [1, 4], ai: { tone: "", perfil: { actividad: ["5"] } } }).map((a) => a.id)).not.toContain("entreno");
  });
});
