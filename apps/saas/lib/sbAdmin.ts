import { createClient } from "@supabase/supabase-js";
/** Cliente con service_role (solo servidor) o null si falta la configuración. */
export const sbAdmin = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/(rest|auth)\/v1.*$/, "").replace(/\/+$/, ""), sk = process.env.SUPABASE_SERVICE_ROLE_KEY?.replace(/[\s"']+/g, "");
  return url && sk ? createClient(url, sk, { auth: { persistSession: false } }) : null;
};
