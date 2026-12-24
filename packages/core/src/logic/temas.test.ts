import { expect, it } from "vitest";
import { temasDe } from "./temas";
import { cleanConfig, conOriginal, pasoActivo, ponPaso, metaDia, ORIGINAL } from "../index";
it("temas: suma horas una sola vez, se queda con la última valoración y pone primero lo que peor va", () => {
  const r = temasDe({ "2026-11-01": { list: [{ id: "a", title: "Ondas", min: 30, done: true, exam: "e", topic: "Ondas", fb: { ratings: { Ondas: "rojo" }, note: "Bien", at: 1 } }, { id: "b", title: "Verbos", min: 20, done: true, subj: "Lengua", fb: { ratings: { Verbos: "naranja" }, at: 1 } }, { id: "c", title: "Sin hacer", min: 99, subj: "Lengua" }] }, "2026-11-02": { list: [{ id: "d", title: "verbos", min: 10, done: true, subj: "Lengua", fb: { ratings: { verbos: "amarillo" }, at: 2 } }] } },
    { e: { subject: "Física", title: "", date: "2026-11-09", topics: [{ name: "Ondas", cells: { "2026-11-01": { min: 30, color: "rojo" }, "2026-11-03": { min: 15, color: "verde" } } }, { name: "Vacío" }] } });
  expect(r.map((t) => [t.asig, t.tema, t.min, t.color, t.nota])).toEqual([["Lengua", "Verbos", 30, "amarillo", undefined], ["Física", "Ondas", 45, "verde", "Bien"]]); });
it("los pasos nuevos no aparecen solos; con la rutina original, sí, también a quien ya la tenía", () => {
  const c = cleanConfig({}); expect(pasoActivo(c, "am", "plan")).toBe(false); expect(pasoActivo(cleanConfig({ routine: { am: ponPaso(c.routine?.am, "plan", true) } }), "am", "plan")).toBe(true);
  const o = conOriginal(c, true), vieja = cleanConfig({ ...o, tentName: "Tentaciones", pepis: ORIGINAL.pepis.slice(0, 3), routine: { am: { custom: [] }, pm: {} } });
  for (const x of [o, vieja]) { expect(pasoActivo(x, "am", "metas")).toBe(true); expect(pasoActivo(x, "pm", "facetas")).toBe(true); expect(x.pepis).toHaveLength(5); }
  const sinUna = cleanConfig({ ...o, pepis: o.pepis.slice(0, 4), routine: { ...o.routine, am: ponPaso(o.routine?.am, "plan", false) } }); expect(sinUna.pepis).toHaveLength(4); expect(pasoActivo(sinUna, "am", "plan")).toBe(false); });
it("lo previsto un día manda sobre el de la semana, también si es cero", () => { const t = [0, 0, 60, 0, 0, 0, 0]; expect(metaDia(t, "2026-11-03")).toBe(60); expect(metaDia(t, "2026-11-03", { meta: 0 })).toBe(0); });
