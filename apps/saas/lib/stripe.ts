import { createHmac, timingSafeEqual } from "node:crypto";
/** Verifica la cabecera Stripe-Signature (t=…,v1=…): HMAC-SHA256 de `${t}.${cuerpo}`, tolerancia 5 min. */
export function verifyStripe(raw: string, header: string, secret: string, now = Date.now() / 1000): boolean {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string])), t = +parts.t; if (!t || Math.abs(now - t) > 300 || !parts.v1) return false;
  const want = createHmac("sha256", secret).update(`${t}.${raw}`).digest("hex"); return want.length === parts.v1.length && timingSafeEqual(Buffer.from(want), Buffer.from(parts.v1));
}
export const billingOn = () => process.env.BILLING_ENABLED === "true";
