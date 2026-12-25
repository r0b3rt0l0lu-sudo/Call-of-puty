import { describe, expect, it } from "vitest";
import { AM_STEPS, PM_STEPS, BASICOS, conFicha, igualesDe, GRADOS, GUIAS, HABITOS, ICON_KINDS, OBJ_CRECIMIENTO, RETOS, TECNICAS, ESENCIAL, OBJETIVOS, alternaTecnica, cleanConfig, guiaDe, ponGrupo, ponGuia, quitaGrupo, profileConfig } from "../index";
const base = () => ({ ...profileConfig("profesional"), onboarded: true }), pon = (c: any, x: object) => cleanConfig({ ...c, ...x });
describe("crecimiento", () => {
  it("el catálogo es coherente: ids e iconos únicos, fuentes abiertas y pasos con objeto conocido", () => {
    const todo = [...GUIAS, ...HABITOS, ...TECNICAS, ...RETOS], pasos = GUIAS.flatMap((g) => g.pasos), serie = GUIAS.filter((g) => g.serie);
    for (const g of serie) for (const x of g.pasos) expect((g.r === "am" ? AM_STEPS : PM_STEPS).map(([k]) => k)).toContain(x.id);
    expect(new Set(todo.map((x) => x.id)).size).toBe(todo.length); expect(new Set(pasos.map((x) => x.id)).size).toBe(pasos.length); expect(new Set(OBJ_CRECIMIENTO).size).toBe(OBJ_CRECIMIENTO.length);
    for (const x of todo) { if (!("serie" in x)) expect(x.fuente![1]).toMatch(/^https:\/\//); expect(GRADOS[x.g]).toBeTruthy(); }
    for (const x of pasos) expect(ICON_KINDS).toContain(x.o);
    for (const x of [...HABITOS, ...TECNICAS]) expect((x.min ?? "").length).toBeLessThanOrEqual(30);
    for (const x of RETOS) expect(x.obj.length).toBeLessThanOrEqual(140);
    for (const l of [GUIAS.filter((x) => x.r === "am"), GUIAS.filter((x) => x.r === "md"), GUIAS.filter((x) => x.r === "pm"), HABITOS, TECNICAS, RETOS]) expect(l.map((x) => x.g)).toEqual(l.map((x) => x.g).sort());
  });
  it("solo una rutina por momento, y al quitarla vuelven los pasos propios", () => {
    const c = pon(base(), { routine: { am: { off: ["goals"], custom: [["x", "Café"]] } } }), a = pon(c, ponGuia(c, "am", "calma")), b = pon(a, ponGuia(a, "am", "fogg")), n = pon(b, ponGuia(b, "pm", "neff"));
    expect(b.routine!.am!.guia).toBe("fogg"); expect([n.routine!.am!.guia, n.routine!.pm!.guia]).toEqual(["fogg", "neff"]); expect(pon(b, ponGuia(b, "am"))).toEqual(c);
    expect(guiaDe("am", "neff")).toBeUndefined(); expect(cleanConfig({ routine: { am: { guia: "neff" }, pm: { guia: 7 } } }).routine!.am).not.toHaveProperty("guia");
  });
  it("si la parte del día estaba oculta, vuelve a verse", () => { const c = pon(base(), { partes: ["tareas"] }); expect(pon(c, ponGuia(c, "am", "calma")).partes).toEqual(["habitos", "manana", "tareas"]); expect(pon(c, ponGuia(c, "pm", "neff")).partes).toEqual(["habitos", "tareas", "noche"]); });
  it("cada técnica entra como hábito con su icono, su peso y su meta, y sale sin dejar rastro", () => {
    for (const t of [...HABITOS, ...TECNICAS]) { const c = pon(base(), { habits: [["ejercicio", "Ejercicio"]] }), a = pon(c, alternaTecnica(c, t)), k = "cr-" + t.id; expect(a.habits.at(-1)).toEqual([k, t.t]); expect(a.weights[k]).toBe(t.g); expect(a.habitIcons![k]).toBe(t.o); expect(a.habitGoals![k]).toEqual(t.meta); expect(a.habitMin![k]).toBe(t.min); expect(pon(a, alternaTecnica(a, t))).toEqual(c); }
  });
  it("una ficha sustituye al hábito sencillo que pide lo mismo, y los sencillos no repiten ninguna", () => {
    const c = base(), t = HABITOS.find((x) => x.id === "lectura30")!; expect(igualesDe(c, t).map(([k]) => k)).toEqual(["lectura"]);
    const a = pon(c, alternaTecnica(c, t)).habits.map(([k]) => k); expect(a).not.toContain("lectura"); expect(a).toHaveLength(c.habits.length);
    const ids = BASICOS.map(([, id]) => id); expect(ids).toContain("agua"); expect(ids.filter(conFicha)).toEqual([]);
  });
  it("la tarde es un momento aparte y se coloca tras la mañana", () => { const c = pon(base(), { partes: ["manana", "noche"] }), a = pon(c, ponGuia(c, "md", "siesta")); expect(a.routine!.md!.guia).toBe("siesta"); expect(a.partes).toEqual(["habitos", "manana", "tarde", "noche"]); expect(cleanConfig({ routine: { md: { guia: "calma" } } }).routine!.md).not.toHaveProperty("guia"); });
  it("sustituye los hábitos de serie y respeta los propios y los ya elegidos", () => {
    const c = pon(base(), { habits: [["ejercicio", "Ejercicio"], ["habc1234", "Regar el huerto"], ["cr-suspiro", "Suspiro cíclico"]] }), a = pon(c, ponGrupo(c, ESENCIAL, true));
    expect(a.habits.map(([k]) => k)).toEqual(["habc1234", "cr-suspiro", ...ESENCIAL.grupo.map((k) => "cr-" + k)]); expect(pon(a, ponGrupo(a, ESENCIAL, true))).toEqual(a); expect(a.habitGoals!["cr-raciones"]).toEqual({ n: 5, unit: "raciones" });
  });
  it("cada ficha sirve para una sola cosa y los grupos salen de sus propios hábitos y técnicas", () => {
    const ids = OBJETIVOS.flatMap((f) => f.ids), activables = [...HABITOS, ...TECNICAS].map((x) => x.id);
    expect(ids.slice().sort()).toEqual([...GUIAS, ...HABITOS, ...TECNICAS, ...RETOS].map((x) => x.id).sort());
    for (const f of OBJETIVOS) { expect(f.grupo.length).toBeGreaterThanOrEqual(3); for (const id of f.grupo) { expect(f.ids).toContain(id); expect(activables).toContain(id); } expect(ICON_KINDS).toContain(f.o); }
  });
  it("un grupo se añade a los hábitos que ya había y se puede retirar", () => {
    const c = pon(base(), {}), f = OBJETIVOS[0], a = pon(c, ponGrupo(c, f)); expect(a.habits).toHaveLength(c.habits.length + f.grupo.length); expect(pon(a, quitaGrupo(a, f)).habits).toEqual(c.habits);
  });
});
