"use client";
import { SAAS_DEFAULT, cleanConfig, setConfig, type AppConfig } from "@midia/core";
import { localUser, supabase } from "@midia/ui/lib/store";

/** Sin Supabase configurado la SaaS funciona en modo demo local (localStorage), solo para desarrollo y pruebas. */
export const demo = !supabase;
export type Session = { id: string; email: string } | null;
export async function session(): Promise<Session> {
  if (!supabase) return { id: "demo", email: "demo@local" };
  const { data, error } = await supabase.auth.getSession(); const u = data.session?.user;
  if (u) return { id: u.id, email: u.email ?? "" };
  return !navigator.onLine || error ? localUser() : null; // sin red el token caducado no se puede renovar: se sigue con la sesión guardada
}
export async function loadConfig(uid: string): Promise<AppConfig | null> {
  let raw: unknown;
  if (!supabase) raw = JSON.parse(localStorage.getItem("cfg") ?? "null");
  else {
    const off = !navigator.onLine; // sin red ni se intenta: la consulta tarda varios segundos en fallar
    const { data, error } = off ? { data: null, error: new Error("offline") } : await supabase.from("profiles").select("config").eq("user_id", uid).maybeSingle();
    if (error) { raw = JSON.parse(localStorage.getItem("midia:cfg") ?? "null"); if (!raw) throw error; } // sin red: la última config guardada en el móvil
    else { raw = data?.config; if (raw) localStorage.setItem("midia:cfg", JSON.stringify(raw)); }
  }
  return raw && Object.keys(raw as object).length ? cleanConfig(raw) : null;
}
export async function saveConfig(uid: string, cfg: AppConfig): Promise<void> {
  const clean = cleanConfig(cfg);
  if (!supabase) localStorage.setItem("cfg", JSON.stringify(clean));
  else { const { error } = await supabase.from("profiles").upsert({ user_id: uid, config: clean }); if (error) throw error; }
  setConfig(clean);
}
export { SAAS_DEFAULT };
