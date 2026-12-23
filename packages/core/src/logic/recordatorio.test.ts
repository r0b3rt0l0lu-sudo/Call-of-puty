import { expect, it } from "vitest";
import { recordatorio } from "./recordatorio";
it("domingo siempre; entre semana solo sin hábitos", () => {
  expect(recordatorio(0, { habits: { a: true } } as any)?.url).toBe("/calendario?p=revision");
  expect(recordatorio(3, undefined)?.url).toBe("/");
  expect(recordatorio(3, { habits: { a: false } } as any)).not.toBeNull();
  expect(recordatorio(3, { habits: { a: true } } as any)).toBeNull();
});
