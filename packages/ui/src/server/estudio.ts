import { parseQuestions } from "@midia/core";
import type { Guard } from "./guard";
import { claude } from "./claude";
// Práctica personalizada de un tema (DeepTutor, arXiv 2604.26962): ideas → pregunta/respuesta/explicación → validador independiente; y explicación guiada a medida.
const cut = (v: unknown, n: number) => String(v ?? "").slice(0, n);
const arr = (v: unknown, n: number, m: number) => (Array.isArray(v) ? v.slice(0, n).map((x) => cut(x, m)).filter(Boolean) : []);
const LV = ["", "básico (conceptos y definiciones)", "intermedio (aplicar y relacionar)", "avanzado (casos, trampas y razonamiento en varios pasos)"];
export async function estudioPOST(req: Request, guard: Guard = (_r, _k, fn) => fn()) { return guard(req, "estudio", () => run(req)); }
async function run(req: Request) {
  let b: any; try { b = await req.json(); } catch { return Response.json({ error: "JSON no válido." }, { status: 400 }); }
  const tema = cut(b.tema, 100), materia = cut(b.materia, 100); if (!tema) return Response.json({ error: "Falta el tema." }, { status: 400 });
  const diff = Math.min(3, Math.max(1, Math.round(+b.diff || 2)));
  try {
    if (b.kind === "preguntas") {
      const gaps = arr(b.gaps, 3, 80), known = arr(b.known, 6, 80);
      const sys = `Eres un tutor exigente y claro. Prepara preguntas tipo test para estudiar «${tema}» (${materia || "asignatura sin indicar"}). Nivel ${LV[diff]}. ` +
        `Primero decide mentalmente qué conceptos preguntar: prioriza las lagunas del alumno y evita repetir lo que ya domina. Cada pregunta: 4 opciones plausibles y distintas, una sola correcta, explicación breve de por qué, y la laguna o concepto que evalúa. ` +
        `Si no tienes seguridad de un dato, no lo preguntes. Responde SOLO con JSON: {"preguntas":[{"q":string,"opciones":[string,string,string,string],"correcta":0-3,"explicacion":string,"laguna":string}]}`;
      const t = await claude(sys, `Lagunas activas del alumno (trabaja estas): ${gaps.join(" | ") || "ninguna aún"}\nYa domina: ${known.join(" | ") || "nada registrado"}\nFallos recientes: ${arr(b.wrong, 5, 160).join(" | ") || "ninguno"}\nCrea 4 preguntas.`, 1800);
      const qs = parseQuestions(t, 4); if (!qs.length) throw new Error("La IA no devolvió preguntas válidas.");
      // Validador estructuralmente separado: resuelve cada pregunta sin ver la respuesta propuesta; solo se conservan las coincidentes.
      const v = await claude(`Eres un revisor independiente. Para cada pregunta tipo test indica qué opción es la correcta según tu propio razonamiento, o -1 si hay más de una correcta, ninguna, o la pregunta es dudosa. Responde SOLO con JSON: {"respuestas":[número,...]} en el mismo orden.`, qs.map((q, i) => `${i + 1}. ${q.q}\n${q.options.map((o, k) => `${k}) ${o}`).join("\n")}`).join("\n\n"), 300);
      const m = v.match(/\{[\s\S]*\}/); let r: number[] = []; try { r = JSON.parse(m?.[0] ?? "{}").respuestas ?? []; } catch { /* sin validación fiable: se descarta todo */ }
      const good = qs.filter((q, i) => r[i] === q.answer); if (!good.length) throw new Error("Ninguna pregunta pasó la revisión. Inténtalo de nuevo.");
      return Response.json({ preguntas: good, descartadas: qs.length - good.length });
    }
    if (b.kind === "explicar") {
      const q = cut(b.q, 400), ops = arr(b.opciones, 4, 200), ok = Math.round(+b.correcta), chosen = Math.round(+b.elegida);
      if (!q || ops.length !== 4 || !(ok >= 0 && ok <= 3) || !(chosen >= 0 && chosen <= 3)) return Response.json({ error: "Datos no válidos." }, { status: 400 });
      const t = await claude(`Eres un tutor que guía paso a paso, nivel ${LV[diff]}. Explica en español de España, tuteando, máximo 130 palabras: 1) por qué la opción elegida no es correcta (qué confusión suele haber detrás), 2) el razonamiento correcto en pasos cortos, 3) una pregunta breve para que el alumno compruebe que lo ha entendido. Sin inventar datos.`, `Tema: ${tema}\nPregunta: ${q}\n${ops.map((o, k) => `${k}) ${o}`).join("\n")}\nCorrecta: ${ok}\nElegida: ${chosen}\nLaguna: ${cut(b.laguna, 80)}`, 500);
      return Response.json({ text: t });
    }
    return Response.json({ error: "Tipo no válido." }, { status: 400 });
  } catch (e) { return Response.json({ error: (e as Error).message }, { status: 502 }); }
}
