import { RATING, topicColor, topicMin, type Color, type Exam } from "./exams";
import type { Session } from "./hours";
/** Con qué nombre se guarda la valoración de una sesión: su tema o, si no tiene, lo que se estudió. */
export const claveSesion = (s: Pick<Session, "topic" | "title">) => s.topic || s.title;
export type Tema = { asig: string; tema: string; min: number; veces: number; color: Color | null; nota?: string; ult: string };
/** Cómo va cada tema: tiempo, última valoración y último comentario. Primero, los que peor van. */
export function temasDe(sessions: Record<string, { list?: Session[] }>, exams: Record<string, Exam>): Tema[] {
  const m = new Map<string, Tema & { notaEl?: string; colorEl: string }>(), k = (a: string, t: string) => a.toLowerCase() + "|" + t.trim().toLowerCase();
  const pon = (asig: string, tema: string) => { const id = k(asig, tema), x = m.get(id) ?? { asig, tema, min: 0, veces: 0, color: null, ult: "", colorEl: "" }; m.set(id, x); return x; };
  for (const e of Object.values(exams)) for (const t of e.topics ?? []) { const min = topicMin(t), color = topicColor(t); if (!min && !color) continue;
    const x = pon(e.subject, t.name), dias = Object.keys(t.cells ?? {}).filter((d) => t.cells![d].min || t.cells![d].color).sort(), el = dias.filter((d) => t.cells![d].color).pop() ?? "";
    x.min += min; if (color && el >= x.colorEl) { x.color = color; x.colorEl = el; } if ((dias.at(-1) ?? "") > x.ult) x.ult = dias.at(-1)!; }
  for (const iso of Object.keys(sessions).sort()) for (const s of sessions[iso]?.list ?? []) { if (!s.done) continue;
    const e = s.exam ? exams[s.exam] : undefined, c = claveSesion(s), x = pon(e?.subject ?? s.subj ?? "", c), color = s.fb?.ratings?.[c] as Color | undefined;
    if (!e?.topics?.some((t) => t.name === s.topic)) x.min += s.min; // lo de un tema de examen ya está en sus casillas
    x.veces++; if (iso > x.ult) x.ult = iso; if (color && RATING.includes(color) && (e?.topics?.some((t) => t.name === s.topic) ? iso > x.colorEl : iso >= x.colorEl)) { x.color = color; x.colorEl = iso; } if (s.fb?.note?.trim()) x.nota = s.fb.note.trim(); }
  const peso = (t: Tema) => (t.color ? -RATING.indexOf(t.color) : 1);
  return [...m.values()].map(({ colorEl: _, ...t }) => t).sort((a, b) => peso(a) - peso(b) || b.ult.localeCompare(a.ult));
}
