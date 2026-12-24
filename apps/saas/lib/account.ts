"use client";
import { C, SAAS_DEFAULT, cleanConfig, isoDate, setConfig, type AppConfig } from "@midia/core";
import { esRed, localUser, supabase } from "@midia/ui/lib/store";

/** Sin Supabase configurado la SaaS funciona en modo demo local (localStorage), solo para desarrollo y pruebas. */
export const demo = !supabase;
export type Session = { id: string; email: string } | null;
export async function session(): Promise<Session> {
  if (!supabase) return { id: "demo", email: "demo@local" };
  const { data, error } = await supabase.auth.getSession(); const u = data.session?.user;
  if (u) return { id: u.id, email: u.email ?? "" };
  return !navigator.onLine || error ? localUser() : null; // sin red el token caducado no se puede renovar: se sigue con la sesión guardada
}
// Preferencias pendientes de subir: se guardan antes en el móvil, así un cambio sin conexión (o al cerrar la app) no se pierde.
const PEND = "midia:cfgp";
let cola: Promise<void> = Promise.resolve();
async function subir(uid: string, s: string): Promise<void> {
  const { error } = await supabase!.from("profiles").upsert({ user_id: uid, config: JSON.parse(s) });
  if (error && esRed(error) && localStorage.getItem(PEND)) return; // se reintenta al volver a cargar
  if (localStorage.getItem(PEND) === s) localStorage.removeItem(PEND); // si ya hay otro cambio más nuevo, ese sigue pendiente
  if (error) throw error;
}
const encola = (uid: string, s: string) => (cola = cola.catch(() => {}).then(() => subir(uid, s)));
export async function loadConfig(uid: string): Promise<AppConfig | null> {
  let raw: unknown;
  if (!supabase) raw = JSON.parse(localStorage.getItem("cfg") ?? "null");
  else {
    await cola.catch(() => {}); // un guardado en curso va antes que esta lectura
    const p = localStorage.getItem(PEND); if (p && navigator.onLine) await encola(uid, p).catch(() => {});
    const off = !navigator.onLine; // sin red ni se intenta: la consulta tarda varios segundos en fallar
    const { data, error } = off ? { data: null, error: new Error("offline") } : await supabase.from("profiles").select("config").eq("user_id", uid).maybeSingle();
    if (error) { raw = JSON.parse(localStorage.getItem("midia:cfg") ?? "null"); if (!raw) throw error; } // sin red: la última config guardada en el móvil
    else { raw = data?.config; if (raw) localStorage.setItem("midia:cfg", JSON.stringify(raw)); }
    raw = JSON.parse(localStorage.getItem(PEND) ?? "null") ?? raw;
  }
  return raw && Object.keys(raw as object).length ? cleanConfig(raw) : null;
}
export async function saveConfig(uid: string, cfg: AppConfig): Promise<void> {
  const clean = cleanConfig({ ...cfg, permiso: cfg.permiso ?? C.permiso, cambio: isoDate(new Date()) }); // `cambio`: tras tocar los ajustes se vuelve a esperar antes de ofrecer retirar nada; `permiso`: una config nueva (la de la entrada) conserva el ya dado
  setConfig(clean); window.dispatchEvent(new Event("cfg")); // antes de la red: la pantalla siguiente puede pintarse mientras se guarda
  if (!supabase) localStorage.setItem("cfg", JSON.stringify(clean));
  else { const s = JSON.stringify(clean); try { localStorage.setItem(PEND, s); } catch { localStorage.removeItem(PEND); /* disco lleno: solo servidor */ } await encola(uid, s); }
}
export { SAAS_DEFAULT };
