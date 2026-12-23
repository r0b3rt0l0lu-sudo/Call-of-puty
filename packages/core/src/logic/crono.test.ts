import { describe, expect, it } from "vitest";
import { alMenos, duracion, mide, nuevoCrono, objetivoDe, pausa, sigue, sumaHoras } from "./crono";
const M = 60000;
describe("cronómetro", () => {
  it("el efectivo no cuenta las pausas y el total sí, salvo la última", () => {
    let c = nuevoCrono("estudio", "2026-12-23", 0); expect(mide(c, 10 * M)).toEqual({ efectivo: 10 * M, total: 10 * M });
    c = pausa(c, 10 * M); expect(mide(c, 60 * M)).toEqual({ efectivo: 10 * M, total: 10 * M }); expect(pausa(c, 99 * M)).toBe(c);
    c = sigue(c, 15 * M); expect(mide(c, 35 * M)).toEqual({ efectivo: 30 * M, total: 35 * M });
  });
  it("suma y resta horas sin pasar de los límites", () => {
    expect(sumaHoras({ at: 0.5 }, 2, 1.5, true)).toEqual({ at: 0.5, et: 2, ep: 1.5, tt: 2 }); expect(sumaHoras({ et: 2, ep: 1.5 }, 1, 1)).toEqual({ et: 3, ep: 2.5 });
    expect(sumaHoras({ et: 0.5, ep: 0.5 }, -1, -1)).toEqual({ et: 0, ep: 0 }); expect(sumaHoras({ et: 23, ep: 3 }, 5, 5)).toEqual({ et: 24, ep: 8 });
  });
  it("lo repartido entre exámenes no se cuenta dos veces", () => { expect(alMenos({ et: 2, ep: 1 }, 45)).toEqual({ et: 2, ep: 1 }); expect(alMenos({ et: 0.5, ep: 0.25 }, 60)).toEqual({ et: 1, ep: 1 }); });
  it("objetivo por día de la semana y duraciones", () => { expect(objetivoDe([7, 1, 2, 3, 4, 5, 6], "2026-12-23")).toBe(3); expect(objetivoDe(undefined, "2026-12-23")).toBe(0); expect([0, 45, 60, 95].map(duracion)).toEqual(["0 min", "45 min", "1 h", "1 h 35 min"]); });
});
