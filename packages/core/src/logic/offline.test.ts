import { expect, it } from "vitest";
import { applyOps, pushOp, type Op } from "./offline";
it("superpone los cambios pendientes sin tocar el original", () => {
  const base = { "2026-01-01": { habits: { a: false } } }, ops: Op[] = [
    { f: "patchDay", a: ["2026-01-01", ["habits", "a"], true] }, { f: "patchDay", a: ["2026-01-02", ["water"], 3] },
    { f: "patchDoc", a: ["weeks", "m", ["big"], [1]] }, { f: "putDoc", a: ["days", "2026-01-03", { x: 1 }] }, { f: "deleteDoc", a: ["days", "2026-01-03"] }];
  const r = applyOps(base, "days", ops);
  expect(r["2026-01-01"].habits.a).toBe(true); expect(r["2026-01-02"].water).toBe(3); expect(r["2026-01-03"]).toBeUndefined();
  expect(base["2026-01-01"].habits.a).toBe(false); expect(applyOps({}, "weeks", ops).m.big).toEqual([1]);
});
it("marcar y desmarcar deja un solo cambio, con el último valor", () => {
  const a: Op = { f: "patchDay", a: ["d1", ["habits", "x"], true] }, b: Op = { f: "patchDay", a: ["d1", ["water"], 2] }, c: Op = { f: "patchDay", a: ["d1", ["habits", "x"], false] };
  expect(pushOp(pushOp(pushOp([], a), b), c)).toEqual([b, c]);
});
