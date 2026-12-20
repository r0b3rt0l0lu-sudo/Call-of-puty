import { describe, it, expect } from "vitest";
import { patronFlojo } from "./patron";
import { addDays, fromIso } from "../dates";

const today = "2026-12-20";
const mk = (fail: (dow: number) => boolean) => { const days: any = {}; for (let i = 1; i <= 56; i++) { const d = addDays(today, -i); days[d] = { habits: { a: !fail(fromIso(d).getDay()) } }; } return days; };
describe("patronFlojo", () => {
  it("detecta el día que siempre falla", () => { const p = patronFlojo(mk((w) => w === 4), today, ["a"]); expect(p).toMatchObject({ id: "a", dow: 4, miss: 8, total: 8 }); });
  it("nada si no hay patrón", () => expect(patronFlojo(mk(() => false), today, ["a"])).toBeNull());
  it("ignora días sin registro", () => expect(patronFlojo({}, today, ["a"])).toBeNull());
});
