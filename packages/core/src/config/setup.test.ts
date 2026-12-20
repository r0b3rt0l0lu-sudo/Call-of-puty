import { describe, it, expect } from "vitest";
import { cleanSetup, setupState, SETUP_STEPS } from "./setup";
describe("setup", () => {
  const s = { start: "2026-12-20", done: [] as string[] };
  it("dos pasos el primer día, los seis al tercero", () => {
    expect(setupState(s, "2026-12-20")!.next!.id).toBe("preguntas");
    expect(setupState({ ...s, done: ["preguntas", "rutinas"] }, "2026-12-20")!.next).toBeNull();
    expect(setupState({ ...s, done: ["preguntas", "rutinas"] }, "2026-12-21")!.next!.id).toBe("tentaciones");
    expect(setupState({ ...s, done: SETUP_STEPS.slice(0, 5).map((p) => p.id) }, "2026-12-22")!.next!.id).toBe("ia");
  });
  it("nivel por pasos hechos y sin setup no hay nada", () => {
    expect(setupState({ ...s, done: SETUP_STEPS.map((p) => p.id) }, "2026-12-30")!.level).toBe(3);
    expect(setupState(undefined, "2026-12-20")).toBeNull();
  });
  it("limpia basura", () => { expect(cleanSetup({ start: "x" })).toBeUndefined(); expect(cleanSetup({ start: "2026-12-20", done: ["ia", "zzz", "ia"] })!.done).toEqual(["ia"]); });
});
