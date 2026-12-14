import { createClient } from "@supabase/supabase-js";
import { billingOn } from "../../../../lib/stripe";
export const runtime = "nodejs";
// Stripe en MODO TEST y APAGADO: sin BILLING_ENABLED=true no hace nada. Claves sk_test_… solo en servidor.
export async function POST(req: Request) {
  if (!billingOn()) return Response.json({ error: "Los pagos aún no están activados." }, { status: 501 });
  const { STRIPE_SECRET_KEY: key, STRIPE_PRICE_PRO: price, APP_URL: app, NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: sk } = process.env;
  if (!key || !price || !app || !url || !sk) return Response.json({ error: "Faltan variables de Stripe/Supabase." }, { status: 503 });
  const { data: u } = await createClient(url, sk, { auth: { persistSession: false } }).auth.getUser((req.headers.get("authorization") ?? "").replace(/^Bearer /, "")); if (!u.user) return Response.json({ error: "Inicia sesión." }, { status: 401 });
  const r = await fetch("https://api.stripe.com/v1/checkout/sessions", { method: "POST", headers: { authorization: "Bearer " + key, "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ mode: "subscription", "line_items[0][price]": price, "line_items[0][quantity]": "1", client_reference_id: u.user.id, success_url: app + "/plan?ok=1", cancel_url: app + "/plan" }) });
  const j = await r.json(); if (!r.ok) return Response.json({ error: "Stripe respondió " + r.status }, { status: 502 }); return Response.json({ url: j.url });
}
