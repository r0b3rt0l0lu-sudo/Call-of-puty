import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyStripe } from "./stripe";
const sign = (raw: string, t: number, s: string) => `t=${t},v1=${createHmac("sha256", s).update(`${t}.${raw}`).digest("hex")}`;
describe("stripe webhook", () => {
  it("acepta firma válida y rechaza manipulada, caducada o de otro secreto", () => {
    const raw = '{"a":1}', now = 1_000_000;
    expect(verifyStripe(raw, sign(raw, now, "s"), "s", now)).toBe(true);
    expect(verifyStripe(raw + " ", sign(raw, now, "s"), "s", now)).toBe(false);
    expect(verifyStripe(raw, sign(raw, now - 301, "s"), "s", now)).toBe(false);
    expect(verifyStripe(raw, sign(raw, now, "otro"), "s", now)).toBe(false);
    expect(verifyStripe(raw, "basura", "s", now)).toBe(false);
  });
});
