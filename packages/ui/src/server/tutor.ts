import type { Guard } from "./guard";
import { claude } from "./claude";
// Una sola ruta para el tutor de idiomas: kind = palabra | test | asesor | motiv. Los prompts viven aquí (servidor).
const J = "Responde SOLO con JSON válido, sin texto alrededor.";
const cut = (v: unknown, n: number) => String(v ?? "").slice(0, n);
const arr = (v: unknown, n: number, m: number) => (Array.isArray(v) ? v.slice(0, n).map((x) => cut(x, m)) : []);
export async function tutorPOST(req: Request, guard: Guard = (_r, _k, fn) => fn()) { return guard(req, "tutor", () => run(req)); }
async function run(req: Request) {
  let b: any; try { b = await req.json(); } catch { return Response.json({ error: "JSON no válido." }, { status: 400 }); }
  const L = cut(b.lang, 30) || "alemán", N = /^[ABC][12]$/.test(b.nivel) ? b.nivel : "B1";
  try {
    if (b.kind === "palabra") {
      const used = arr(b.used, 150, 40);
      const t = await claude(`Eres profesor de ${L} (nivel ${N}) y de español. ${J} Forma: {"de":{"palabra":string,"articulo":string,"traduccion":string,"pronunciacion":string,"ejemplo":string,"ejemplo_es":string},"es":{"palabra":string,"tipo":string,"definicion":string,"ejemplo":string}}. La palabra en español debe ser poco común. No repitas ninguna de estas: ${used.join(", ") || "(ninguna)"}.`, "Palabra del día.", 700);
      return Response.json({ word: parse(t) });
    }
    if (b.kind === "test") {
      const failed = arr(b.failed, 10, 120), topic = cut(b.topic, 60) || `mezcla de temas ${N}`;
      const t = await claude(`Eres profesor de ${L}. Crea un test ${N} de 10 preguntas de opción múltiple sobre: ${topic}. Incluye (si hay) estas preguntas falladas antes: ${failed.join(" | ") || "ninguna"}. ${J} Forma: {"preguntas":[{"q":string,"opciones":[string,string,string,string],"correcta":0-3,"explicacion":string}]}. Explicaciones en español.`, "Genera el test.", 3500);
      const p = parse(t); if (!Array.isArray(p.preguntas) || !p.preguntas.length) throw new Error("La IA no devolvió preguntas.");
      return Response.json({ test: p.preguntas.slice(0, 10) });
    }
    if (b.kind === "asesor") {
      const msg = cut(b.msg, 400); if (!msg) return Response.json({ error: "El mensaje está vacío." }, { status: 400 });
      const t = await claude(`Eres profesor de ${L} nivel ${N} para un hispanohablante. Corrige las frases que te envíen, explica brevemente y propone un mini ejercicio. Máximo 120 palabras. Fallos recientes del alumno: ${arr(b.failed, 10, 120).join(" | ") || "ninguno"}.`, msg, 500);
      return Response.json({ text: t });
    }
    if (b.kind === "motiv") {
      const t = await claude("Escribe un mensaje motivador para empezar el día: máximo 2 frases y 35 palabras, en español de España, sobrio y sin emojis.", `Nota de ayer: ${cut(b.nota, 10)}. ${b.examen ? `Próximo examen: ${cut(b.examen, 100)}.` : ""}`, 150);
      return Response.json({ text: t });
    }
    return Response.json({ error: "Tipo no válido." }, { status: 400 });
  } catch (e) { return Response.json({ error: (e as Error).message }, { status: 502 }); }
}
function parse(t: string) { const m = t.match(/\{[\s\S]*\}/); if (!m) throw new Error("La IA no devolvió JSON."); try { return JSON.parse(m[0]); } catch { throw new Error("La IA devolvió JSON no válido."); } }
