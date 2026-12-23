import { describe, expect, it } from "vitest";
import { GRADOS, GUIAS, ICON_KINDS, OBJ_CRECIMIENTO, RETOS, TECNICAS, alternaTecnica, cleanConfig, guiaDe, ponGuia, profileConfig } from "../index";
const base = () => ({ ...profileConfig("profesional"), onboarded: true }), pon = (c: any, x: object) => cleanConfig({ ...c, ...x });
describe("crecimiento", () => {
  it("el catálogo es coherente: ids e iconos únicos, fuentes abiertas y pasos con objeto conocido", () => {
    const todo = [...GUIAS, ...TECNICAS, ...RETOS], pasos = GUIAS.flatMap((g) => g.pasos);
    expect(new Set(todo.map((x) => x.id)).size).toBe(todo.length); expect(new Set(pasos.map((x) => x.id)).size).toBe(pasos.length); expect(new Set(OBJ_CRECIMIENTO).size).toBe(OBJ_CRECIMIENTO.length);
    for (const x of todo) { expect(x.fuente[1]).toMatch(/^https:\/\//); expect(GRADOS[x.g]).toBeTruthy(); }
    for (const x of pasos) expect(ICON_KINDS).toContain(x.o);
    for (const x of TECNICAS) expect((x.min ?? "").length).toBeLessThanOrEqual(30);
    for (const x of RETOS) expect(x.obj.length).toBeLessThanOrEqual(140);
    for (const l of [GUIAS.filter((x) => x.r === "am"), GUIAS.filter((x) => x.r === "pm"), TECNICAS, RETOS]) expect(l.map((x) => x.g)).toEqual(l.map((x) => x.g).sort());
  });
  it("solo una rutina por momento, y al quitarla vuelven los pasos propios", () => {
    const c = pon(base(), { routine: { am: { off: ["brief"], custom: [["x", "Café"]] } } }), a = pon(c, ponGuia(c, "am", "sharma")), b = pon(a, ponGuia(a, "am", "aurelio")), n = pon(b, ponGuia(b, "pm", "seneca"));
    expect(b.routine!.am!.guia).toBe("aurelio"); expect([n.routine!.am!.guia, n.routine!.pm!.guia]).toEqual(["aurelio", "seneca"]); expect(pon(b, ponGuia(b, "am"))).toEqual(c);
    expect(guiaDe("am", "seneca")).toBeUndefined(); expect(cleanConfig({ routine: { am: { guia: "seneca" }, pm: { guia: 7 } } }).routine!.am).not.toHaveProperty("guia");
  });
  it("si la parte del día estaba oculta, vuelve a verse", () => { const c = pon(base(), { partes: ["tareas"] }); expect(pon(c, ponGuia(c, "am", "sharma")).partes).toEqual(["habitos", "manana", "tareas"]); expect(pon(c, ponGuia(c, "pm", "seneca")).partes).toEqual(["habitos", "tareas", "noche"]); });
  it("cada técnica entra como hábito con su icono, su peso y su meta, y sale sin dejar rastro", () => {
    for (const t of TECNICAS) { const c = base(), a = pon(c, alternaTecnica(c, t)), k = "cr-" + t.id; expect(a.habits.at(-1)).toEqual([k, t.t]); expect(a.weights[k]).toBe(t.g); expect(a.habitIcons![k]).toBe(t.o); expect(a.habitGoals![k]).toEqual(t.meta); expect(a.habitMin![k]).toBe(t.min); expect(pon(a, alternaTecnica(a, t))).toEqual(c); }
  });
});
