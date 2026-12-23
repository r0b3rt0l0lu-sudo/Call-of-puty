import { REGLAS_IA } from "@midia/core";
import type { Guard } from "./guard";
import { claude } from "./claude";
// kind = dia (plan de hoy para la semana) | semana (análisis de la revisión semanal) | sesiones (1-3 sesiones de estudio). El cliente manda datos ya resumidos; aquí solo se acota y se pide JSON.
const cut = (v: unknown, n: number) => String(v ?? "").slice(0, n);
const parse = (t: string) => { const m = t.match(/\{[\s\S]*\}/); if (!m) throw new Error("La IA no devolvió JSON."); try { return JSON.parse(m[0]); } catch { throw new Error("La IA devolvió JSON no válido."); } };
const SEMANA = `Analizas la semana de una persona a partir de sus registros y le dices qué mejorar la siguiente. Escribe en español de España, con frases cortas y normales, sin emojis ni frases motivadoras.
Busca relaciones entre los datos: qué días y hábitos fallan juntos, qué pasa con el ánimo o la nota cuando falta algo, qué cambia respecto a la semana anterior, y si lo que cuenta en la revisión o el diario coincide con lo registrado. Una coincidencia de pocos días no es una causa: dilo como indicio.
Usa solo los datos dados. Los días que no aparecen no tienen registro, no son fallos; si \`hoy\` es anterior a \`hasta\`, la semana no ha terminado. Si hay pocos días, dilo en el resumen. No des consejo médico ni psicológico.
${REGLAS_IA} En ese caso, "resumen" lo dice, "bien" va vacío y "mejorar" lleva un único elemento: pedir ayuda hoy.
Responde SOLO JSON: {"resumen":"la conclusión principal, máximo 35 palabras","bien":["1-3 cosas que han funcionado, cada una con su dato, máximo 20 palabras"],"mejorar":[{"que":"qué mejorar, máximo 10 palabras","dato":"el dato que lo demuestra, máximo 25 palabras","accion":"un cambio concreto y pequeño, con cuándo o cuánto, máximo 25 palabras"}]}. "mejorar" lleva de 1 a 3 elementos, el más importante primero; si solo hay uno que merezca la pena, pon uno. Si todo se ha cumplido, propón un paso más en algo que ya hace, sin inventar fallos.`;
export async function planPOST(req: Request, guard: Guard = (_r, _k, fn) => fn()) { return guard(req, "plan", () => run(req)); }
async function run(req: Request) {
  let b: any; try { b = await req.json(); } catch { return Response.json({ error: "JSON no válido." }, { status: 400 }); }
  const ctx = JSON.stringify(b?.ctx ?? {}).slice(0, b?.kind === "semana" ? 40_000 : 12_000);
  try {
    if (b.kind === "dia") {
      const t = await claude(`Eres un coach que traza el plan de HOY para cumplir los objetivos de la semana. Propón 3-5 acciones concretas y pequeñas; prioriza los objetivos de la revisión semanal (revision) y los disruptivos (metas de crecimiento, fuera de la rutina) y no olvides los rutinarios. Responde SOLO JSON: {"items":[{"cat":"rutinario|disruptivo|revisión","text":string,"why":string}]}. Español de España.`, ctx, 900);
      const items = (parse(t).items ?? []).slice(0, 5).map((i: any) => ({ cat: cut(i.cat, 20), text: cut(i.text, 160), why: cut(i.why, 200), done: false }));
      if (!items.length) throw new Error("La IA no propuso acciones."); return Response.json({ items });
    }
    if (b.kind === "sesiones") {
      const t = await claude(`Propón 1-3 sesiones de estudio para hoy según los exámenes próximos, temas con menos minutos o peor valoración. Responde SOLO JSON: {"sesiones":[{"title":string,"min":number,"exam":string,"topic":string,"why":string}]} donde "exam" es el id del examen y "topic" el nombre exacto del tema (ambos pueden ir vacíos). Español de España.`, ctx, 900);
      const sesiones = (parse(t).sesiones ?? []).slice(0, 3).map((s: any) => ({ title: cut(s.title, 80), min: Math.min(180, Math.max(15, +s.min || 45)), exam: cut(s.exam, 40), topic: cut(s.topic, 80), why: cut(s.why, 200) }));
      if (!sesiones.length) throw new Error("La IA no propuso sesiones."); return Response.json({ sesiones });
    }
    if (b.kind === "semana") {
      const t = await claude(SEMANA, ctx, 1500), j = parse(t), list = (v: unknown) => (Array.isArray(v) ? v.slice(0, 3) : []);
      const mejorar = list(j.mejorar).map((m: any) => ({ que: cut(m?.que, 120), dato: cut(m?.dato, 240), accion: cut(m?.accion, 200) })).filter((m) => m.que && m.accion);
      if (!mejorar.length) throw new Error("La IA no propuso mejoras.");
      return Response.json({ resumen: cut(j.resumen, 300), bien: list(j.bien).map((x) => cut(x, 200)).filter(Boolean), mejorar });
    }
    return Response.json({ error: "Tipo no válido." }, { status: 400 });
  } catch (e) { return Response.json({ error: (e as Error).message }, { status: 502 }); }
}
