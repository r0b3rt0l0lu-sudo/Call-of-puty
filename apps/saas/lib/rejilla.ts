import { addDays, cleanConfig, type Days } from "@midia/core";
import type { sbAdmin } from "./sbAdmin";

export const SHARE_KEY = "share:grid"; // fila de kv con { token }; borrarla anula el enlace
/** Lo único que sale por un enlace compartido: nombres de hábitos y sus marcas de 7 días. null = enlace inexistente o anulado. */
export async function rejillaCompartida(sb: NonNullable<ReturnType<typeof sbAdmin>>, token: string, end: string): Promise<{ habits: [string, string][]; days: Days } | null> {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(token)) return null;
  // shortcut: recorre kv (la clave primaria empieza por user_id); con muchos usuarios, crear un índice sobre data->>'token'.
  const { data: rows, error } = await sb.from("kv").select("user_id").eq("key", SHARE_KEY).eq("data->>token", token).limit(2);
  if (error) throw error;
  if (rows.length !== 1) return null; // dos dueños para un token solo pasa si alguien lo copió a mano: no se enseña ninguno
  const uid = rows[0].user_id;
  const [p, d] = await Promise.all([sb.from("profiles").select("config").eq("user_id", uid).maybeSingle(), sb.from("days").select("date, habits:data->habits").eq("user_id", uid).gte("date", addDays(end, -6)).lte("date", end)]);
  if (p.error || d.error) throw p.error ?? d.error;
  if (!p.data) return null;
  const { habits } = cleanConfig(p.data.config), hechos = (h: any) => Object.fromEntries(habits.map(([k]) => [k, !!h?.[k]]));
  return { habits, days: Object.fromEntries((d.data as any[]).map((r) => [r.date, { habits: hechos(r.habits) }])) as Days };
}
