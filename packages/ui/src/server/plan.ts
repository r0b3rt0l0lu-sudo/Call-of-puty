import type { Guard } from "./guard";
import { claude } from "./claude";
// kind = dia (plan de hoy para la semana) | sesiones (1-3 sesiones de estudio). El cliente manda datos ya resumidos; aquí solo se acota y se pide JSON.
const cut = (v: unknown, n: number) => String(v ?? "").slice(0, n);
const parse = (t: string) => { const m = t.match(/\{[\s\S]*\}/); if (!m) throw new Error("La IA no devolvió JSON."); try { return JSON.parse(m[0]); } catch { throw new Error("La IA devolvió JSON no válido."); } };
export async function planPOST(req: Request, guard: Guard = (_r, _k, fn) => fn()) { return guard(req, "plan", () => run(req)); }
async function run(req: Request) {
  let b: any; try { b = await req.json(); } catch { return Response.json({ error: "JSON no válido." }, { status: 400 }); }
  const ctx = JSON.stringify(b?.ctx ?? {}).slice(0, 12_000);
  try {
    if (b.kind === "dia") {
      const t = await claude(`Eres un coach que traza el plan de HOY para cumplir los objetivos de la semana. Propón 3-5 acciones concretas y pequeñas; prioriza los objetivos de la revisión semanal (revision) y los disruptivos. Responde SOLO JSON: {"items":[{"cat":"disruptivo|reto|estudio|familia|deportista|amigo|novio|crecimiento","text":string,"why":string}]}. Español de España, tuteando.`, ctx, 900);
      const items = (parse(t).items ?? []).slice(0, 5).map((i: any) => ({ cat: cut(i.cat, 20), text: cut(i.text, 160), why: cut(i.why, 200), done: false }));
      if (!items.length) throw new Error("La IA no propuso acciones."); return Response.json({ items });
    }
    if (b.kind === "sesiones") {
      const t = await claude(`Propón 1-3 sesiones de estudio para hoy según los exámenes próximos, temas con menos minutos o peor valoración. Responde SOLO JSON: {"sesiones":[{"title":string,"min":number,"exam":string,"topic":string,"why":string}]} donde "exam" es el id del examen y "topic" el nombre exacto del tema (ambos pueden ir vacíos). Español de España.`, ctx, 900);
      const sesiones = (parse(t).sesiones ?? []).slice(0, 3).map((s: any) => ({ title: cut(s.title, 80), min: Math.min(180, Math.max(15, +s.min || 45)), exam: cut(s.exam, 40), topic: cut(s.topic, 80), why: cut(s.why, 200) }));
      if (!sesiones.length) throw new Error("La IA no propuso sesiones."); return Response.json({ sesiones });
    }
    return Response.json({ error: "Tipo no válido." }, { status: 400 });
  } catch (e) { return Response.json({ error: (e as Error).message }, { status: 502 }); }
}
