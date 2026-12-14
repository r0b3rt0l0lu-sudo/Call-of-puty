import { createClient } from "@supabase/supabase-js";
import { billingOn, verifyStripe } from "../../../../lib/stripe";
export const runtime = "nodejs";
export async function POST(req: Request) {
  if (!billingOn()) return Response.json({ error: "Pagos desactivados." }, { status: 501 });
  const secret = process.env.STRIPE_WEBHOOK_SECRET, url = process.env.NEXT_PUBLIC_SUPABASE_URL, sk = process.env.SUPABASE_SERVICE_ROLE_KEY; if (!secret || !url || !sk) return Response.json({ error: "Sin configurar." }, { status: 503 });
  const raw = await req.text(); if (!verifyStripe(raw, req.headers.get("stripe-signature") ?? "", secret)) return Response.json({ error: "Firma no válida." }, { status: 400 });
  const ev = JSON.parse(raw), o = ev.data?.object, sb = createClient(url, sk, { auth: { persistSession: false } });
  if (ev.type === "checkout.session.completed" && o?.client_reference_id) await sb.from("subscriptions").upsert({ user_id: o.client_reference_id, stripe_customer: o.customer, status: "active" });
  else if ((ev.type === "customer.subscription.updated" || ev.type === "customer.subscription.deleted") && o?.customer) await sb.from("subscriptions").update({ status: ev.type.endsWith("deleted") ? "canceled" : o.status }).eq("stripe_customer", o.customer);
  return Response.json({ ok: true });
}
