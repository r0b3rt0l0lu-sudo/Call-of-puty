/** Memoria del alumno por tema (idea de DeepTutor, arXiv 2604.26962): huellas de práctica → lagunas activas/resueltas → siguiente práctica. */
export type Weakness = { id: string; text: string; state: "active" | "resolved"; seen: number; streak: number; last: string };
export type Trace = { date: string; q: string; ok: boolean; gap?: string };
export type Learner = { weak: Weakness[]; traces: Trace[]; known: string[] };
export type Question = { q: string; options: string[]; answer: number; why: string; gap: string };
export const EMPTY_LEARNER: Learner = { weak: [], traces: [], known: [] };
export const RESOLVE_AFTER = 2; // aciertos seguidos sobre la laguna para darla por resuelta (se exige evidencia, no un umbral de confianza)
const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
const cap = <T,>(l: T[], n: number) => l.slice(-n);

/** Cierra el bucle: una respuesta actualiza huellas, lagunas y lo dominado. */
export function applyResult(l: Learner, r: { date: string; q: string; ok: boolean; gap?: string }): Learner {
  const gap = (r.gap ?? "").trim().slice(0, 80), id = slug(gap);
  const traces = cap([...l.traces, { date: r.date, q: r.q.slice(0, 200), ok: r.ok, ...(gap ? { gap } : {}) }], 60);
  if (!id) return { ...l, traces };
  let weak = l.weak, known = l.known;
  const w = weak.find((x) => x.id === id);
  if (!r.ok) {
    weak = w ? weak.map((x) => (x.id === id ? { ...x, state: "active" as const, seen: x.seen + 1, streak: 0, last: r.date } : x)) : [...weak, { id, text: gap, state: "active", seen: 1, streak: 0, last: r.date }];
    known = known.filter((k) => slug(k) !== id);
  } else if (w?.state === "active") {
    const streak = w.streak + 1, done = streak >= RESOLVE_AFTER;
    weak = weak.map((x) => (x.id === id ? { ...x, streak, last: r.date, state: done ? "resolved" : "active" } : x));
    if (done && !known.some((k) => slug(k) === id)) known = cap([...known, gap], 30);
  } else if (!w && !known.some((k) => slug(k) === id)) known = cap([...known, gap], 30);
  return { weak: cap(weak, 40), traces, known };
}
/** Dificultad 1–3 calibrada con la precisión reciente (zona de desarrollo próximo). */
export function difficulty(l: Learner): 1 | 2 | 3 {
  const t = l.traces.slice(-6); if (t.length < 3) return 2;
  const acc = t.filter((x) => x.ok).length / t.length; return acc < 0.4 ? 1 : acc < 0.75 ? 2 : 3;
}
/** Lagunas activas a trabajar primero: más falladas y más recientes. */
export const focus = (l: Learner, n = 3) => l.weak.filter((w) => w.state === "active").sort((a, b) => b.seen - a.seen || b.last.localeCompare(a.last)).slice(0, n);
/** Valida lo que devuelve la IA: descarta preguntas mal formadas en vez de fiarse. */
export function parseQuestions(text: string, max = 5): Question[] {
  const m = text.match(/\{[\s\S]*\}/); if (!m) return [];
  let j: any; try { j = JSON.parse(m[0]); } catch { return []; }
  const out: Question[] = [];
  for (const p of Array.isArray(j?.preguntas) ? j.preguntas : []) {
    const options = Array.isArray(p?.opciones) ? p.opciones.map((o: unknown) => String(o).slice(0, 200)) : [], answer = Number(p?.correcta);
    if (typeof p?.q !== "string" || options.length !== 4 || new Set(options).size !== 4 || !Number.isInteger(answer) || answer < 0 || answer > 3) continue;
    out.push({ q: p.q.slice(0, 400), options, answer, why: String(p.explicacion ?? "").slice(0, 600), gap: String(p.laguna ?? "").slice(0, 80) });
    if (out.length >= max) break;
  }
  return out;
}
