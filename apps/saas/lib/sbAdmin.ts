import { createClient } from "@supabase/supabase-js";
/** Cliente con service_role (solo servidor) o null si falta la configuración. */
export const sbAdmin = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/(rest|auth)\/v1.*$/, "").replace(/\/+$/, ""), sk = process.env.SUPABASE_SERVICE_ROLE_KEY?.replace(/[\s"']+/g, "");
  return url && sk ? createClient(url, sk, { auth: { persistSession: false } }) : null;
};

// Devuelve el id o el motivo del fallo (para distinguir «sin sesión» de «clave del servidor mal puesta»).
export async function who(req: Request, sb: NonNullable<ReturnType<typeof sbAdmin>>): Promise<{ uid?: string; why?: string }> {
  const t = (req.headers.get("authorization") ?? "").replace(/^Bearer /, ""); if (!t) return { why: "no llegó la sesión" };
  const { data, error } = await sb.auth.getUser(t); return data.user ? { uid: data.user.id } : { why: error ? `Supabase rechaza la comprobación (${error.name}${"status" in error ? " " + error.status : ""})` : "sesión caducada" };
}
