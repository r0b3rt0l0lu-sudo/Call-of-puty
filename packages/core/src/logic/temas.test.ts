import { expect, it } from "vitest";
import { temasDe } from "./temas";
import { cleanConfig, conOriginal, pasoActivo, ponPaso, metaDia, ponGuia, guiaDe, PM_STEPS } from "../index";
it("temas: suma horas una sola vez, se queda con la última valoración y pone primero lo que peor va", () => {
  const r = temasDe({ "2026-11-01": { list: [{ id: "a", title: "Ondas", min: 30, done: true, exam: "e", topic: "Ondas", fb: { ratings: { Ondas: "rojo" }, note: "Bien", at: 1 } }, { id: "b", title: "Verbos", min: 20, done: true, subj: "Lengua", fb: { ratings: { Verbos: "naranja" }, at: 1 } }, { id: "c", title: "Sin hacer", min: 99, subj: "Lengua" }] }, "2026-11-02": { list: [{ id: "d", title: "verbos", min: 10, done: true, subj: "Lengua", fb: { ratings: { verbos: "amarillo" }, at: 2 } }] } },
    { e: { subject: "Física", title: "", date: "2026-11-09", topics: [{ name: "Ondas", cells: { "2026-11-01": { min: 30, color: "rojo" }, "2026-11-03": { min: 15, color: "verde" } } }, { name: "Vacío" }] } });
  expect(r.map((t) => [t.asig, t.tema, t.min, t.color, t.nota])).toEqual([["Lengua", "Verbos", 30, "amarillo", undefined], ["Física", "Ondas", 45, "verde", "Bien"]]); });
it("la rutina del creador no se impone: quien no la elige conserva sus pasos y su orden, y al dejarla vuelven", () => {
  const c = cleanConfig({}), noche = (x: any) => PM_STEPS.map(([k]) => k).filter((k) => pasoActivo(x, "pm", k));
  expect(pasoActivo(c, "am", "plan")).toBe(false); expect(noche(c)).toEqual(["auto", "review", "pepis", "stretch", "thanks"]); expect(c.pepis).toHaveLength(3); expect(cleanConfig({ previa: {} }).routine?.pm?.on).toBeUndefined();
  const e = cleanConfig({ ...c, ...ponGuia(c, "pm", "balance") }); expect(guiaDe("pm", e.routine?.pm?.guia)?.pasos.map((p) => p.id)).toEqual(["auto", "pepis", "review", "facetas", "stretch", "thanks"]); expect(cleanConfig({ ...e, ...ponGuia(e, "pm") })).toEqual(c);
  const o = conOriginal(c, true); expect([o.routine?.am?.guia, o.routine?.pm?.guia]).toEqual(["escrito", "balance"]); expect(o.pepis).toHaveLength(5); expect(conOriginal(o, false)).toEqual(c);
  expect(pasoActivo(cleanConfig({ routine: { am: ponPaso({}, "plan", true) } }), "am", "plan")).toBe(true); });
it("lo previsto un día manda sobre el de la semana, también si es cero", () => { const t = [0, 0, 60, 0, 0, 0, 0]; expect(metaDia(t, "2026-11-03")).toBe(60); expect(metaDia(t, "2026-11-03", { meta: 0 })).toBe(0); });
it("«El día por escrito» trae sus dos personalidades, también a quien ya la seguía, y se las lleva si no se han tocado", () => {
  const c = cleanConfig({}), ids = (x: any) => x.pepis.map(([k]: string[]) => k), e = cleanConfig({ ...c, routine: { am: { guia: "escrito" } } });
  expect(ids(e)).toEqual(["t1", "t2", "t3", "t4", "t5"]); expect(cleanConfig(e)).toEqual(e); expect(cleanConfig({ ...e, ...ponGuia(e, "am") })).toEqual(c);
  expect(ids(cleanConfig({ ...e, pepis: e.pepis.slice(0, 4) }))).toEqual(["t1", "t2", "t3", "t4"]); // quitada a mano, no vuelve
  const n = cleanConfig({ ...e, pepis: e.pepis.map((p) => (p[0] === "t5" ? ["t5", "•", "Otro nombre"] : p)) }); expect(ids(cleanConfig({ ...n, ...ponGuia(n, "am", "fogg") }))).toEqual(["t1", "t2", "t3", "t5"]);
  expect(pasoActivo({ ...c, routine: { am: { on: ["jura"] } } }, "am", "jura")).toBe(false); expect(pasoActivo({ ...e, routine: { am: { on: ["jura"] } } }, "am", "jura")).toBe(true); });
