import { describe, expect, it } from "vitest";
import { ratingAvg, habitGrid, pendingRev, reviewMonday } from "./revision";

describe("revision", () => {
  it("rejilla: null sin datos, hecho/no hecho", () => {
    const g = habitGrid({ "2026-12-19": { habits: { a: true } }, "2026-12-20": { habits: {} } } as any, ["a"], "2026-12-20", 3);
    expect(g.dates).toEqual(["2026-12-18", "2026-12-19", "2026-12-20"]);
    expect(g.rows[0]).toMatchObject({ cells: [null, true, false], done: 1, total: 2 });
  });
  it("semana a revisar", () => {
    expect(reviewMonday("2026-12-20")).toBe("2026-12-14"); // domingo → esta semana
    expect(reviewMonday("2026-12-18")).toBe("2026-12-14"); // viernes
    expect(reviewMonday("2026-12-16")).toBe("2026-12-07"); // miércoles → la anterior
  });
  it("pendientes", () => expect(pendingRev({ trabajo: [{ text: "a" }, { text: "b", done: true }], estudio: [] })).toEqual({ trabajo: ["a"] }));
  it("media de notas", () => { expect(ratingAvg({ ratings: { a: 4, b: 5 } })).toBe(4.5); expect(ratingAvg({})).toBeNull(); });
});
