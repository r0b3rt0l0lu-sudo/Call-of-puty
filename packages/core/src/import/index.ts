import type { Days } from "../types";
export const COLLECTIONS = ["days", "weeks", "commweek", "studyplan", "exams", "sessions", "subjhours", "briefs", "motiv", "coach", "settings", "quad", "german", "avatar", "stocks"] as const;
export type Collection = (typeof COLLECTIONS)[number];
export type Imported = Partial<Record<Collection, Record<string, any>>> & { days?: Days };
export type ImportResult = { data: Imported; counts: Record<string, number>; warnings: string[] };
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const isObj = (v: unknown): v is Record<string, any> => !!v && typeof v === "object" && !Array.isArray(v);

/**
 * Acepta el JSON exportado: `{days:{…}, weeks:{…}}`, o envuelto en `{collections:{…}}`,
 * o con cada colección como lista `[{id,…}]`. Respeta los nombres de campos originales.
 * Ignora `planner` (pestaña Estudio, no migrada). No inventa ni elimina campos.
 */
export function importExport(raw: unknown): ImportResult {
  const warnings: string[] = [], data: Imported = {}, counts: Record<string, number> = {};
  if (!isObj(raw)) throw new Error("El archivo no es un JSON de Mi día (se esperaba un objeto).");
  const src = isObj(raw.collections) ? raw.collections : raw;
  for (const c of COLLECTIONS) {
    let v = (src as any)[c]; if (v == null) continue;
    if (Array.isArray(v)) v = Object.fromEntries(v.filter((x) => isObj(x) && (x.id ?? x.date)).map((x) => { const { id, ...rest } = x; return [String(id ?? x.date), rest]; }));
    if (!isObj(v)) { warnings.push(`«${c}» ignorada: formato no válido.`); continue; }
    const out: Record<string, any> = {};
    for (const [id, doc] of Object.entries(v)) {
      if (["days", "weeks", "commweek", "studyplan", "sessions", "briefs", "motiv"].includes(c) && !ISO.test(id)) { warnings.push(`${c}/${id}: id no es una fecha AAAA-MM-DD, omitido.`); continue; }
      if (!isObj(doc)) { warnings.push(`${c}/${id}: no es un objeto, omitido.`); continue; }
      out[id] = doc;
    }
    (data as any)[c] = out; counts[c] = Object.keys(out).length;
  }
  if ("planner" in src) warnings.push("«planner» (Estudio) no se importa: esa pestaña no se migra.");
  if (!Object.keys(data).length) throw new Error("No se encontró ninguna colección conocida (days, weeks, exams…).");
  return { data, counts, warnings };
}
