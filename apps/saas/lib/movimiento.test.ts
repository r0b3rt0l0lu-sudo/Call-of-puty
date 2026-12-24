import { expect, it } from "vitest";
import { pendiente } from "@midia/ui/lib/movimiento";
it("el agua queda horizontal respecto al suelo", () => {
  expect(pendiente(60, 0)).toBeCloseTo(0);
  expect(pendiente(60, 30)).toBeGreaterThan(0.2); // lado derecho abajo: el agua sube por la derecha
  expect(pendiente(60, -30)).toBeCloseTo(-pendiente(60, 30));
  expect(pendiente(0, 5)).toBeLessThan(0.2); // sobre la mesa casi no se mueve
  expect(pendiente(0, -60, 90)).toBeCloseTo(0); // apaisado y recto
  expect(pendiente(20, -60, 90)).toBeCloseTo(0.39, 1);
});
