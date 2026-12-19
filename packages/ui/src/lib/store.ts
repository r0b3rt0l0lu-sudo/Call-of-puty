"use client";
import { createClient } from "@supabase/supabase-js";
import type { Day, Days } from "@midia/core";

// Un solo punto de acceso a los datos. Con NEXT_PUBLIC_SUPABASE_URL va a Postgres (RPC patch_day = guardado por campo);
// sin él, localStorage (modo local / pruebas).
// Tolera una URL pegada con espacios, barra final o /rest/v1 (error típico que da "Invalid path specified in request URL").
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/(rest|auth)\/v1.*$/, "").replace(/\/+$/, ""), key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
const sb = url && key ? createClient(url, key) : null;
export const mode = sb ? "supabase" : "local";

// Supabase corta cada consulta en 1000 filas: se pide por páginas (ordenadas, para que no se repitan ni se salten filas).
const PAGE = 1000;
export async function all(q: () => any): Promise<any[]> {
  const out: any[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await q().range(from, from + PAGE - 1); if (error) throw error;
    out.push(...(data ?? [])); if ((data?.length ?? 0) < PAGE) return out;
  }
}

export async function loadDays(): Promise<Days> {
  if (sb) {
    const data = await all(() => sb.from("days").select("date,data").order("date"));
    return Object.fromEntries(data.map((r: any) => [r.date, r.data]));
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

// Colecciones genéricas (weeks, exams, kv…): una fila/clave por documento.
const KEYCOL: Record<string, string> = { days: "date", sessions: "date", briefs: "date", weeks: "monday", commweek: "monday", studyplan: "monday", exams: "id" };
const KV = ["subjhours", "quad", "german", "coach", "settings", "avatar", "stocks", "motiv", "learner"];
export const loadCol = async (col: string): Promise<Record<string, any>> => {
  if (sb) {
    const k = KEYCOL[col] ?? "key", t = KEYCOL[col] ? col : "kv";
    const data = await all(() => { const q = sb.from(t).select(`${k},data`).order(k); return t === "kv" ? q.like("key", col + ":%") : q; });
    return Object.fromEntries(data.map((r: any) => [String(r[k]).replace(col + ":", ""), r.data]));
  }
  const out: Record<string, any> = {}, pre = `${col === "days" ? "day" : col}:`;
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith(pre)) out[k.slice(pre.length)] = JSON.parse(localStorage.getItem(k)!); }
  return out;
};
/** Guarda un documento entero (importador y colecciones pequeñas). Los días del día a día usan patchDay. */
export const putDoc = async (col: string, id: string, doc: unknown): Promise<void> => {
  if (sb) {
    const k = KEYCOL[col]; const { data: u } = await sb.auth.getUser(); const user_id = u.user?.id;
    const row: Record<string, unknown> = k ? { user_id, [k]: id, data: doc } : { user_id, key: `${col}:${id}`, data: doc };
    const { error } = await sb.from(k ? col : "kv").upsert(row); if (error) throw error; return;
  }
  localStorage.setItem(`${col === "days" ? "day" : col}:${id}`, JSON.stringify(doc));
};
export const isKv = (c: string) => KV.includes(c);

export const deleteDoc = async (col: string, id: string): Promise<void> => {
  if (sb) { const k = KEYCOL[col]; const { error } = await sb.from(k ? col : "kv").delete().eq(k ?? "key", k ? id : `${col}:${id}`); if (error) throw error; return; }
  localStorage.removeItem(`${col === "days" ? "day" : col}:${id}`);
};
/** Token de la sesión de Supabase (null en modo local o sin sesión). */
export const getToken = async (): Promise<string | null> => (sb ? (await sb.auth.getSession()).data.session?.access_token ?? null : null);
export const supabase = sb;

/** Guardado por campo de un documento (weeks, commweek, studyplan, sessions, briefs, exams): cambia solo `path`; dos pestañas no se pisan. */
export async function patchDoc(col: string, id: string, path: (string | number)[], value: unknown): Promise<void> {
  const p = path.map(String);
  if (sb) { const { error } = await sb.rpc("patch_doc", { p_table: col, p_key: id, p_path: p, p_value: value }); if (error) throw error; return; }
  const k = `${col}:${id}`, cur = JSON.parse(localStorage.getItem(k) ?? "{}"); setIn(cur, p, value); localStorage.setItem(k, JSON.stringify(cur));
}
