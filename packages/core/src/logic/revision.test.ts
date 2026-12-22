import { describe, expect, it } from "vitest";
import { ratingAvg, habitGrid, pendingRev, reviewMonday, runs, weekCard } from "./revision";

describe("revision", () => {
  it("rejilla: null sin datos, hecho/no hecho", () => {
    const g = habitGrid({ "2026-12-19": { habits: { a: true } }, "2026-12-20": { habits: {} } } as any, ["a"], "2026-12-20", 3);
    expect(g.dates).toEqual(["2026-12-18", "2026-12-19", "2026-12-20"]);
    expect(g.rows[0]).toMatchObject({ cells: [null, true, false], done: 1, total: 2 });
  });
  it("imagen para compartir: solo los hábitos elegidos; sin datos no cuenta", () => {
    const w = weekCard({ "2026-12-19": { habits: { a: true, privado: true } }, "2026-12-20": { habits: {} } } as any, [["a", "Leer"]], "2026-12-20");
    expect(w).toMatchObject({ done: 1, total: 2, pct: 50 }); expect(JSON.stringify(w)).not.toContain("privado"); expect(w.rows[0].label).toBe("Leer");
    expect(weekCard({}, [["a", "Leer"]], "2026-12-20").pct).toBe(0);
    expect(runs([true, true, false, null, true, true, true])).toEqual([[0, 2], [4, 3]]);
  });
  it("semana a revisar", () => {
    expect(reviewMonday("2026-12-20")).toBe("2026-12-14"); // domingo → esta semana
    expect(reviewMonday("2026-12-18")).toBe("2026-12-14"); // viernes
    expect(reviewMonday("2026-12-16")).toBe("2026-12-07"); // miércoles → la anterior
  });
  it("pendientes", () => expect(pendingRev({ trabajo: [{ text: "a" }, { text: "b", done: true }], estudio: [] })).toEqual({ trabajo: ["a"] }));
  it("media de notas", () => { expect(ratingAvg({ ratings: { a: 4, b: 5 } })).toBe(4.5); expect(ratingAvg({})).toBeNull(); });
});
