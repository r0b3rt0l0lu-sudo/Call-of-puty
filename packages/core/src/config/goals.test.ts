import { describe, expect, it } from "vitest";
import { cleanGoals, goalStep } from "./goals";
describe("metas de hábito", () => {
  it("solo acepta hábitos existentes y metas de 2 a 999", () => {
    expect(cleanGoals({ a: { n: 30, unit: "minutos de lectura larga" }, b: { n: 1 }, c: { n: 5 }, d: { n: 5000 } }, ["a", "b", "d"])).toEqual({ a: { n: 30, unit: "minutos de l" } });
    expect(cleanGoals("x", ["a"])).toEqual({});
  });
  it("el paso crece con la meta", () => { expect([goalStep(8), goalStep(30), goalStep(200)]).toEqual([1, 5, 10]); });
});

import { cleanMins } from "./goals";
describe("cleanMins", () => {
  it("solo ids existentes, sin vacíos y acotado", () => expect(cleanMins({ a: " 5 min ", b: "x", c: "" }, ["a", "c"])).toEqual({ a: "5 min" }));
});
