"use client";
import { createClient } from "@supabase/supabase-js";
import type { Day, Days } from "@midia/core";

// Un solo punto de acceso a los datos. Con NEXT_PUBLIC_SUPABASE_URL va a Postgres (RPC patch_day = guardado por campo);
// sin él, localStorage (modo local / pruebas).
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const sb = url && key ? createClient(url, key) : null;
export const mode = sb ? "supabase" : "local";

export async function loadDays(): Promise<Days> {
  if (sb) {
    const { data, error } = await sb.from("days").select("date,data");
    if (error) throw error;
    return Object.fromEntries((data ?? []).map((r: any) => [r.date, r.data]));
  }
  const out: Days = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith("day:")) out[k.slice(4)] = JSON.parse(localStorage.getItem(k)!); }
  return out;
}
const setIn = (o: any, path: string[], v: unknown) => { let c = o; path.slice(0, -1).forEach((k) => (c = c[k] ??= {})); c[path[path.length - 1]] = v; };
/** Cambia SOLO la ruta indicada (nunca el documento entero). */
export async function patchDay(date: string, day: Day, path: string[], value: unknown): Promise<void> {
  if (sb) { const { error } = await sb.rpc("patch_day", { p_date: date, p_path: path, p_value: value }); if (error) throw error; return; }
  const cur = JSON.parse(localStorage.getItem("day:" + date) ?? "{}"); setIn(cur, path, value);
  localStorage.setItem("day:" + date, JSON.stringify(cur));
}
export { setIn };
