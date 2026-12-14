"use client";
import { SAAS_DEFAULT, cleanConfig, setConfig, type AppConfig } from "@midia/core";
import { supabase } from "@midia/ui/lib/store";

/** Sin Supabase configurado la SaaS funciona en modo demo local (localStorage), solo para desarrollo y pruebas. */
export const demo = !supabase;
export type Session = { id: string; email: string } | null;
export async function session(): Promise<Session> {
  if (!supabase) return { id: "demo", email: "demo@local" };
  const { data } = await supabase.auth.getSession(); const u = data.session?.user; return u ? { id: u.id, email: u.email ?? "" } : null;
}
export async function loadConfig(uid: string): Promise<AppConfig | null> {
  let raw: unknown;
  if (!supabase) raw = JSON.parse(localStorage.getItem("cfg") ?? "null");
  else { const { data } = await supabase.from("profiles").select("config").eq("user_id", uid).maybeSingle(); raw = data?.config; }
  return raw && Object.keys(raw as object).length ? cleanConfig(raw) : null;
}
export async function saveConfig(uid: string, cfg: AppConfig): Promise<void> {
  const clean = cleanConfig(cfg);
  if (!supabase) localStorage.setItem("cfg", JSON.stringify(clean));
  else { const { error } = await supabase.from("profiles").upsert({ user_id: uid, config: clean }); if (error) throw error; }
  setConfig(clean);
}
export { SAAS_DEFAULT };
