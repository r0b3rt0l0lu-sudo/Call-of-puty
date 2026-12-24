"use client";
import { createClient } from "@supabase/supabase-js";
import { applyOps, pushOp, type Day, type Days, type Op } from "@midia/core";

// Un solo punto de acceso a los datos. Con NEXT_PUBLIC_SUPABASE_URL va a Postgres (RPC patch_day = guardado por campo);
// sin él, localStorage (modo local / pruebas).
// Tolera una URL pegada con espacios, barra final o /rest/v1 (error típico que da "Invalid path specified in request URL").
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/(rest|auth)\/v1.*$/, "").replace(/\/+$/, ""), key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
/** Con qué enlace de correo se ha abierto la app: "nueva" (cambiar la contraseña) o "caducado". Se lee antes de crear el cliente, que borra el hash. */
export const enlace = typeof window === "undefined" ? "" : /[#&]type=recovery\b/.test(location.hash) ? "nueva" : /[#&]error_code=otp_expired\b/.test(location.hash) ? "caducado" : "";
const sb = url && key ? createClient(url, key) : null;
export const mode = sb ? "supabase" : "local";

// Sin conexión (solo con Supabase): lo leído se copia en el móvil y las escrituras que fallan por la red se encolan y se reenvían en orden al volver.
// shortcut: copia y cola en localStorage (~5 MB); si algún día pesa, pasar a IndexedDB.
const QK = "midia:q", CK = "midia:c:";
const rd = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? "null") ?? d; } catch { return d; } };
const wr = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* disco lleno: se sigue sin copia */ } };
/** ¿El fallo es de la red (y no un rechazo del servidor)? */
export const esRed = (e: any) => !navigator.onLine || /fetch|network|load failed/i.test(String(e?.message ?? e));
const queue = () => rd<Op[]>(QK, []);
let flushing: Promise<void> | null = null;
/** Reenvía en orden lo pendiente; se para en cuanto vuelve a fallar la red. Un cambio que el servidor rechaza se aparta en midia:dead para no bloquear la cola. */
export const flush = (): Promise<void> => {
  if (!flushing) { const p = run().finally(() => { if (flushing === p) flushing = null; }); flushing = p; } // finally es asíncrono: se libera después de guardar la promesa
  return flushing;
};
async function run() {
  for (let q = queue(); q.length && navigator.onLine; q = queue()) {
    try { await exec(q[0]); } catch (e) { if (esRed(e)) return; wr("midia:dead", [...rd<Op[]>("midia:dead", []), q[0]]); }
    wr(QK, queue().slice(1));
  }
}
async function write(op: Op) {
  if (queue().length) await flush();
  if (!queue().length && navigator.onLine) { try { await exec(op); return; } catch (e) { if (!esRed(e)) throw e; } }
  wr(QK, pushOp(queue(), op));
}
if (sb && typeof window !== "undefined") {
  window.addEventListener("online", () => { flush(); }); flush();
  sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT") Object.keys(localStorage).filter((k) => k.startsWith("midia:")).forEach((k) => localStorage.removeItem(k)); });
}
/** Lee de la red y guarda copia; sin red (o si tarda más de 10 s) devuelve la copia con lo pendiente encima. */
async function cached(col: string, net: () => Promise<Record<string, any>>): Promise<Record<string, any>> {
  await flush().catch(() => {});
  try {
    if (!navigator.onLine) throw new Error("network offline");
    const d = await Promise.race([net(), new Promise<never>((_, no) => setTimeout(() => no(new Error("network timeout")), 10_000))]);
    wr(CK + col, d); return d;
  } catch (e) { if (!esRed(e)) throw e; return applyOps(rd(CK + col, {}), col, queue()); }
}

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
  if (sb) return cached("days", async () => Object.fromEntries((await all(() => sb.from("days").select("date,data").order("date"))).map((r: any) => [r.date, r.data])));
  const out: Days = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith("day:")) out[k.slice(4)] = JSON.parse(localStorage.getItem(k)!); }
  return out;
}
const setIn = (o: any, path: string[], v: unknown) => { let c = o; path.slice(0, -1).forEach((k) => (c = c[k] ??= {})); c[path[path.length - 1]] = v; };
/** Cambia SOLO la ruta indicada (nunca el documento entero). */
export async function patchDay(date: string, day: Day, path: string[], value: unknown): Promise<void> {
  dispatchEvent(new CustomEvent("dia", { detail: { date, path, value } })); // los widgets de Android se repintan con cada cambio
  if (sb) return write({ f: "patchDay", a: [date, path, value] });
  const cur = JSON.parse(localStorage.getItem("day:" + date) ?? "{}"); setIn(cur, path, value);
  localStorage.setItem("day:" + date, JSON.stringify(cur));
}
export { setIn };

// Colecciones genéricas (weeks, exams, kv…): una fila/clave por documento.
const KEYCOL: Record<string, string> = { days: "date", sessions: "date", briefs: "date", weeks: "monday", commweek: "monday", studyplan: "monday", exams: "id" };
const KV = ["subjhours", "quad", "german", "coach", "settings", "avatar", "stocks", "motiv", "learner"];
export const loadCol = async (col: string): Promise<Record<string, any>> => {
  if (sb) return cached(col, async () => {
    const k = KEYCOL[col] ?? "key", t = KEYCOL[col] ? col : "kv";
    const data = await all(() => { const q = sb.from(t).select(`${k},data`).order(k); return t === "kv" ? q.like("key", col + ":%") : q; });
    return Object.fromEntries(data.map((r: any) => [String(r[k]).replace(col + ":", ""), r.data]));
  });
  const out: Record<string, any> = {}, pre = `${col === "days" ? "day" : col}:`;
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith(pre)) out[k.slice(pre.length)] = JSON.parse(localStorage.getItem(k)!); }
  return out;
};
/** Guarda un documento entero (importador y colecciones pequeñas). Los días del día a día usan patchDay. */
export const putDoc = async (col: string, id: string, doc: unknown): Promise<void> => {
  if (sb) return write({ f: "putDoc", a: [col, id, doc] });
  localStorage.setItem(`${col === "days" ? "day" : col}:${id}`, JSON.stringify(doc));
};
export const isKv = (c: string) => KV.includes(c);

export const deleteDoc = async (col: string, id: string): Promise<void> => {
  if (sb) return write({ f: "deleteDoc", a: [col, id] });
  localStorage.removeItem(`${col === "days" ? "day" : col}:${id}`);
};
/** Token de la sesión de Supabase (null en modo local o sin sesión). */
export const getToken = async (): Promise<string | null> => (sb ? (await sb.auth.getSession()).data.session?.access_token ?? null : null);
export const supabase = sb;
/** ¿Está activado «Entrar con Google» en Supabase? Se pregunta al servidor: el botón aparece solo cuando funciona. */
export const conGoogle = async (): Promise<boolean> => { if (!sb) return false; try { const r = await fetch(url + "/auth/v1/settings", { headers: { apikey: key! } }); return !!(await r.json()).external?.google; } catch { return false; } };
/** Usuario de la sesión guardada en el móvil, sin tocar la red: con el token caducado y sin conexión getSession() devuelve null aunque sigas dentro. */
export const localUser = (): { id: string; email: string } | null => {
  const k = Object.keys(localStorage).find((x) => /^sb-.+-auth-token$/.test(x)); const u = k ? rd<any>(k, null)?.user : null;
  return u?.id ? { id: u.id, email: u.email ?? "" } : null;
};

/** Guardado por campo de un documento (weeks, commweek, studyplan, sessions, briefs, exams): cambia solo `path`; dos pestañas no se pisan. */
export async function patchDoc(col: string, id: string, path: (string | number)[], value: unknown): Promise<void> {
  const p = path.map(String);
  if (sb) return write({ f: "patchDoc", a: [col, id, p, value] });
  const k = `${col}:${id}`, cur = JSON.parse(localStorage.getItem(k) ?? "{}"); setIn(cur, p, value); localStorage.setItem(k, JSON.stringify(cur));
}

/** Ejecuta un cambio contra Supabase (también lo reenvía la cola). El usuario sale de la sesión local, que funciona sin red. */
async function exec(op: Op): Promise<void> {
  if (!sb) return; let r: { error: any };
  if (op.f === "patchDay") r = await sb.rpc("patch_day", { p_date: op.a[0], p_path: op.a[1], p_value: op.a[2] });
  else if (op.f === "patchDoc") r = await sb.rpc("patch_doc", { p_table: op.a[0], p_key: op.a[1], p_path: op.a[2], p_value: op.a[3] });
  else {
    const [col, id] = op.a as [string, string], k = KEYCOL[col];
    if (op.f === "deleteDoc") r = await sb.from(k ? col : "kv").delete().eq(k ?? "key", k ? id : `${col}:${id}`);
    else { const user_id = (await sb.auth.getSession()).data.session?.user.id; r = await sb.from(k ? col : "kv").upsert(k ? { user_id, [k]: id, data: op.a[2] } : { user_id, key: `${col}:${id}`, data: op.a[2] }); }
  }
  if (r.error) throw r.error;
}
