import { createClient } from "@supabase/supabase-js";
import { cleanConfig, hayPermisoIA, iaCtx } from "@midia/core";
import { reqCtx } from "@midia/ui/server/claude";
import type { Guard } from "@midia/ui/server/guard";

// Límites mensuales de llamadas a IA por usuario. Ajustables por entorno.
export const LIMITS = { free: +(process.env.AI_LIMIT_FREE ?? 10), pro: +(process.env.AI_LIMIT_PRO ?? 300) };
const month = () => new Date().toISOString().slice(0, 7);
const j = (error: string, status: number) => Response.json({ error }, { status });
/** Comprueba sesión y cupo de IA; ejecuta la ruta con el tono del usuario; reserva el uso antes y lo devuelve si falla. */
export const guard: Guard = async (req, kind, fn) => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/(rest|auth)\/v1.*$/, "").replace(/\/+$/, ""), sk = process.env.SUPABASE_SERVICE_ROLE_KEY?.replace(/[\s"']+/g, "");
  if (!url || !sk) { // modo demo local: sin Supabase no hay cuentas ni cupo; en producción se rechaza
    return process.env.NODE_ENV === "production" ? j("Servidor sin configurar.", 503) : fn();
  }
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer /, ""); if (!token) return j("Hay que iniciar sesión.", 401);
  const sb = createClient(url, sk, { auth: { persistSession: false } });
  const { data: u } = await sb.auth.getUser(token); const uid = u.user?.id; if (!uid) return j("Sesión no válida.", 401);
  const [{ data: sub }, { data: prof }] = await Promise.all([
    sb.from("subscriptions").select("status").eq("user_id", uid).maybeSingle(), sb.from("profiles").select("config").eq("user_id", uid).maybeSingle()]);
  if (!hayPermisoIA(prof?.config)) return j("La IA necesita su permiso. Se activa en Ajustes, en Privacidad.", 403); // antes de gastar cupo y de enviar nada
  const pro = sub?.status === "active" || sub?.status === "trialing", limit = pro ? LIMITS.pro : LIMITS.free;
  // reserva atómica del cupo antes de llamar a Claude; se devuelve si la llamada falla
  const { data: ok, error } = await sb.rpc("reserve_ai", { p_user: uid, p_month: month(), p_kind: kind, p_limit: limit });
  if (error) return j("No se pudo comprobar el cupo de IA.", 503);
  if (!ok) return j(pro ? "Ha alcanzado su límite de IA de este mes." : `Ha utilizado sus ${limit} usos gratuitos de IA de este mes. El plan Pro amplía el límite.`, 429);
  const refund = () => sb.rpc("refund_ai", { p_user: uid, p_month: month(), p_kind: kind });
  let res: Response;
  try { res = await reqCtx.run(prof?.config ? iaCtx(cleanConfig(prof.config)) : {}, fn); } catch (e) { await refund(); throw e; }
  if (!res.ok) await refund();
  return res;
};
