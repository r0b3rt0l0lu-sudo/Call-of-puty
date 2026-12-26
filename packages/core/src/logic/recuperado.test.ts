import { expect, it } from "vitest";
import { recuperado } from "./recuperado";
// 2026-12-07, 14 y 21 son lunes
const dias = { "2026-12-14": 3600, "2026-12-15": 3600, "2026-12-16": 3600, "2026-12-21": 1200, "2026-12-22": 600, "2026-12-23": 9000 }, days = { "2026-12-22": { hours: { et: 2 } } };
it("compara los mismos días y deja hoy fuera", () => { const r = recuperado({ ini: "2026-12-10", dias }, days, "2026-12-23"); expect(r.min).toBe(90); expect(r.entera).toBe(false); expect(r.semanas.map((s) => [s.mon, s.uso, s.est])).toEqual([["2026-12-07", 0, 0], ["2026-12-14", 180, 0], ["2026-12-21", 180, 120]]); });
it("el lunes compara las dos semanas enteras; si se usó más, es negativo", () => { const r = recuperado({ ini: "2026-12-01", dias: { "2026-12-15": 600, "2026-12-10": 300 } }, {}, "2026-12-21"); expect([r.min, r.entera]).toEqual([-5, true]); });
it("sin una semana anterior completa no compara y dice desde cuándo", () => {
  const h = { ini: "2026-12-16", dias }; expect(recuperado(h, days, "2026-12-23")).toMatchObject({ min: null, desde: "2026-12-29" }); expect(recuperado(h, days, "2026-12-28").min).toBeNull(); expect(recuperado(h, days, "2026-12-29").min).not.toBeNull();
  expect(recuperado({ ini: "2026-12-14", dias }, days, "2026-12-22").min).toBe(40); // empezar en lunes vale
});
