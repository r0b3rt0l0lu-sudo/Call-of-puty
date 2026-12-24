import { expect, it } from "vitest";
import { setConfig } from "@midia/core";
import { dice, estado, hasta, tramos } from "./widgets";

it("estado: cuenta los hábitos de hoy, da el siguiente y no enseña días futuros", () => {
  setConfig({ habits: [["agua", "Beber agua"], ["lectura", "Leer"]], questions: [] });
  const e = estado({ "2026-12-21": { habits: { agua: true, lectura: true } }, "2026-12-24": { habits: { agua: true } }, "2026-12-25": { habits: { agua: true } } }, "2026-12-24");
  expect([e.hechos, e.n, e.lv, e.sig?.k]).toEqual([1, 2, 0.5, "lectura"]); expect(e.semana).toEqual([10, 0, 0, 5, 0, 0, 0]);
  expect(dice("dia", e)).toBe("1 de 2 hábitos"); expect(estado({}, "2026-12-26").hechos).toBe(0);
});
it("firma: se escribe por longitud, en orden y salta de un trazo a otro", () => {
  const t = tramos("M0 0L10 0M0 5L10 5"); expect(t).toEqual([[[0, 0], [10, 0]], [[0, 5], [10, 5]]]);
  expect(hasta(t, 0)).toEqual([]); expect(hasta(t, 0.75)).toEqual([[[0, 0], [10, 0]], [[0, 5], [5, 5]]]); expect(hasta(t, 1)).toEqual(t);
});
