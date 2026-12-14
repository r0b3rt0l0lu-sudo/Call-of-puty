import { createClient } from "@supabase/supabase-js";
import { timingSafeEqual } from "node:crypto";
export const runtime = "nodejs";
// API de servicio (SOLO personal): tus tareas programadas leen/escriben tus datos con SERVICE_KEY. Contrato: docs/api-datos.md.
// Variables de servidor: SERVICE_KEY (≥32 car.), SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, PERSONAL_USER_ID.
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const TABLE: Record<string, { t: string; k: string }> = { weeks: { t: "weeks", k: "monday" }, commweek: { t: "commweek", k: "monday" }, studyplan: { t: "studyplan", k: "monday" }, briefs: { t: "briefs", k: "date" }, sessions: { t: "sessions", k: "date" }, days: { t: "days", k: "date" }, exams: { t: "exams", k: "id" } };
const hits: number[] = []; // límite 60/min (por instancia; suficiente para un único usuario)
const j = (o: unknown, status = 200) => Response.json(o, { status });
const authed = (req: Request) => {
  const key = process.env.SERVICE_KEY ?? "", got = (req.headers.get("authorization") ?? "").replace(/^Bearer /, "");
  if (key.length < 32 || got.length !== key.length) return false; return timingSafeEqual(Buffer.from(got), Buffer.from(key));
};
async function handle(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (!authed(req)) return j({ error: "No autorizado." }, 401);
  const now = Date.now(); while (hits.length && hits[0] < now - 60_000) hits.shift(); if (hits.length >= 60) return j({ error: "Demasiadas peticiones." }, 429); hits.push(now);
  const url = process.env.SUPABASE_URL, sk = process.env.SUPABASE_SERVICE_ROLE_KEY, uid = process.env.PERSONAL_USER_ID;
  if (!url || !sk || !uid) return j({ error: "Servidor sin configurar (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, PERSONAL_USER_ID)." }, 503);
  const sb = createClient(url, sk, { auth: { persistSession: false } }), { path } = await params, [col, id, sub] = path, u = new URL(req.url);
  if (req.method === "DELETE") return j({ error: "DELETE deshabilitado." }, 405);
  try {
    if (col === "export" && req.method === "GET") {
      const out: Record<string, Record<string, unknown>> = {};
      for (const [c, { t, k }] of Object.entries(TABLE)) { const { data } = await sb.from(t).select(`${k},data`).eq("user_id", uid); if (data?.length) out[c] = Object.fromEntries(data.map((r: any) => [r[k], r.data])); }
      const { data: kv } = await sb.from("kv").select("key,data").eq("user_id", uid); for (const r of kv ?? []) { const [c, i] = String(r.key).split(":"); (out[c] ??= {})[i ?? "main"] = r.data; }
      return j(out);
    }
    const T = TABLE[col]; if (!T) return j({ error: "Colección desconocida." }, 404);
    if (["days", "weeks", "commweek", "studyplan", "briefs", "sessions"].includes(col) && id && !ISO.test(id)) return j({ error: "Fecha no válida." }, 400);
    if (col === "days" && !id && req.method === "GET") {
      const from = u.searchParams.get("from") ?? "", to = u.searchParams.get("to") ?? from; if (!ISO.test(from) || !ISO.test(to)) return j({ error: "from/to no válidos." }, 400);
      const { data, error } = await sb.from("days").select("date,data,rev").eq("user_id", uid).gte("date", from).lte("date", to); if (error) throw error; return j(data);
    }
    if (!id) return j({ error: "Falta id." }, 400);
    if (req.method === "GET") { const { data, error } = await sb.from(T.t).select("data" + (col === "days" ? ",rev" : "")).eq("user_id", uid).eq(T.k, id).maybeSingle(); if (error) throw error; return j(data ?? {}); }
    const body: any = await req.json().catch(() => null); if (!body) return j({ error: "JSON no válido." }, 400);
    if (col === "days" && req.method === "PATCH") {
      // Siempre por campo: nunca se reemplaza el día entero.
      const sets: { path: string[]; value: unknown }[] = body.set ? Object.entries(body.set).map(([k, v]) => ({ path: [k], value: v })) : [{ path: body.path, value: body.value }];
      let rev = 0; for (const s of sets) {
        if (!Array.isArray(s.path) || !s.path.length || s.path.some((p) => typeof p !== "string" || !p) || ["edits", "updated"].includes(s.path[0])) return j({ error: "Ruta no válida (edits/updated los pone el servidor)." }, 400);
        const { data, error } = await sb.rpc("patch_day_for", { p_user: uid, p_date: id, p_path: s.path, p_value: s.value ?? null }); if (error) throw error; rev = data;
      } return j({ ok: true, rev });
    }
    if (col === "days" && sub === "wplan" && req.method === "PUT") { const { error } = await sb.rpc("patch_day_for", { p_user: uid, p_date: id, p_path: ["wplan"], p_value: body }); if (error) throw error; return j({ ok: true }); }
    if (req.method === "PUT" || req.method === "POST") {
      let data = body;
      if (col === "commweek") { const { data: cur } = await sb.from("commweek").select("data").eq("user_id", uid).eq("monday", id).maybeSingle(); data = { ...(cur?.data ?? {}), ai: body.ai }; } // solo `ai`, sin tocar mine/reto
      const { error } = await sb.from(T.t).upsert({ user_id: uid, [T.k]: id, data, ...(col === "days" ? {} : {}) }); if (error) throw error; return j({ ok: true });
    }
    return j({ error: "Método no permitido." }, 405);
  } catch (e) { return j({ error: (e as Error).message }, 500); }
}
export { handle as GET, handle as PUT, handle as PATCH, handle as POST, handle as DELETE };
