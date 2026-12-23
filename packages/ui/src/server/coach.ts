import { COACH_SYSTEM, REGLAS_IA, coachPrompt } from "@midia/core";
import type { Guard } from "./guard";
import { claude, claudeChat } from "./claude";
// Versión personal: un solo usuario, sin límite. (En la SaaS la misma ruta comprueba ai_usage antes de llamar.)
export async function coachPOST(req: Request, guard: Guard = (_r, _k, fn) => fn()) { return guard(req, "coach", () => run(req)); }
async function run(req: Request) {
  let body: any; try { body = await req.json(); } catch { return Response.json({ error: "JSON no válido." }, { status: 400 }); }
  if (!body?.data || JSON.stringify(body.data).length > 60_000) return Response.json({ error: "Datos ausentes o demasiado grandes." }, { status: 400 });
  // Chat: historial corto (≤10 turnos de ≤800 caracteres, empezando y acabando en el usuario); los datos de la semana van como contexto.
  if (Array.isArray(body.messages)) {
    const m = body.messages.slice(-10).map((x: any) => ({ role: x?.role === "assistant" ? "assistant" : "user", content: String(x?.content ?? "").slice(0, 800) })).filter((x: any) => x.content.trim());
    while (m.length && m[0].role !== "user") m.shift();
    if (!m.length || m[m.length - 1].role !== "user") return Response.json({ error: "El mensaje está vacío." }, { status: 400 });
    const sys = `${COACH_SYSTEM.split(" Responde")[0]} Esta es una conversación: responde en español de España, en ≤90 palabras, sin el formato de cuatro partes; si te piden analizar la semana, usa los datos.\n${REGLAS_IA}\nUsa solo estos datos de mis últimos días (JSON): ${JSON.stringify(body.data)}`;
    try { return Response.json({ text: await claudeChat(sys, m, 500) }); } catch (e) { return Response.json({ error: (e as Error).message }, { status: 502 }); }
  }
  try { return Response.json({ text: await claude(`${COACH_SYSTEM}\n${REGLAS_IA}`, coachPrompt(body.data)) }); }
  catch (e) { return Response.json({ error: (e as Error).message }, { status: 502 }); }
}
