import { AsyncLocalStorage } from "node:async_hooks";
/** Contexto por petición (la SaaS guarda aquí el tono de IA elegido por el usuario). */
export const reqCtx = new AsyncLocalStorage<{ tone?: string }>();
// Solo servidor: la clave nunca llega al cliente. Llamada directa a la Messages API (sin SDK).
export async function claude(system: string, user: string, maxTokens = 600): Promise<string> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("Falta ANTHROPIC_API_KEY en el servidor.");
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST", headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: process.env.CLAUDE_MODEL ?? "claude-sonnet-5-5", max_tokens: maxTokens, system: system + (reqCtx.getStore()?.tone ? `\nTono de tus respuestas: ${reqCtx.getStore()!.tone}.` : ""), messages: [{ role: "user", content: user }] }),
  });
  if (!r.ok) throw new Error(`La IA respondió ${r.status}.`);
  const j = await r.json(); return (j.content ?? []).map((b: any) => b.text ?? "").join("").trim();
}
