import { expect, it } from "vitest";
import { setConfig } from "@midia/core";
import { dice, estado, hasta, lista, tramos } from "./widgets";

it("estado: cuenta los hábitos de hoy, da el siguiente y no enseña días futuros", () => {
  setConfig({ habits: [["agua", "Beber agua"], ["lectura", "Leer"]], questions: [] });
  const e = estado({ "2026-12-21": { habits: { agua: true, lectura: true } }, "2026-12-24": { habits: { agua: true } }, "2026-12-25": { habits: { agua: true } } }, "2026-12-24");
  expect([e.hechos, e.n, e.lv, e.sig?.k]).toEqual([1, 2, 0.5, "lectura"]); expect(e.semana).toEqual([10, 0, 0, 5, 0, 0, 0]);
  expect(dice("dia", e)).toBe("1 de 2 hábitos. Faltan: Leer"); expect(estado({}, "2026-12-26").hechos).toBe(0);
});
it("estado: racha, media sin contar hoy y cambio frente a la semana pasada", () => {
  const ok = { habits: { agua: true, lectura: true } }, e = estado({ "2026-12-16": { habits: { agua: true } }, "2026-12-22": ok, "2026-12-23": ok, "2026-12-24": { habits: { agua: true } } }, "2026-12-24");
  expect([e.sig?.racha, e.obj.racha, e.media, e.cambio, e.hoy]).toEqual([2, 3, 10, 5, 3]);
  const v = estado({}, "2026-12-24"); expect([v.media, v.cambio]).toEqual([null, null]);
});
it("sin nombres no sale nada escrito por la persona", () => {
  setConfig({ compromiso: { texto: "Dejar de fumar", firma: "t:Marta Ruiz", fecha: "2026-12-01" } }); const e = estado({}, "2026-12-24", false);
  expect(JSON.stringify(e)).not.toMatch(/Leer|Beber|fumar|arta|Ruiz/); expect(dice("dia", e) + dice("siguiente", e) + dice("objeto", e) + dice("firma", e)).not.toMatch(/Leer|Beber|fumar/); setConfig({ compromiso: undefined });
});
it("lista: une los nombres y resume los que no caben", () => { expect([lista([], 2), lista(["A"], 2), lista(["A", "B"], 2), lista(["A", "B", "C", "D"], 2)]).toEqual(["", "A", "A y B", "A, B y 2 más"]); });
it("firma: se escribe por longitud, en orden y salta de un trazo a otro", () => {
  const t = tramos("M0 0L10 0M0 5L10 5"); expect(t).toEqual([[[0, 0], [10, 0]], [[0, 5], [10, 5]]]);
  expect(hasta(t, 0)).toEqual([]); expect(hasta(t, 0.75)).toEqual([[[0, 0], [10, 0]], [[0, 5], [5, 5]]]); expect(hasta(t, 1)).toEqual(t);
});
