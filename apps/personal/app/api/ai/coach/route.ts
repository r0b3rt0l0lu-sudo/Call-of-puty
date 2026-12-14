import { COACH_SYSTEM, coachPrompt } from "@midia/core";
import { claude } from "../../../../lib/claude";
export const runtime = "nodejs";
// Versión personal: un solo usuario, sin límite. (En la SaaS la misma ruta comprueba ai_usage antes de llamar.)
export async function POST(req: Request) {
  let body: any; try { body = await req.json(); } catch { return Response.json({ error: "JSON no válido." }, { status: 400 }); }
  if (!body?.data || JSON.stringify(body.data).length > 60_000) return Response.json({ error: "Datos ausentes o demasiado grandes." }, { status: 400 });
  try { return Response.json({ text: await claude(COACH_SYSTEM, coachPrompt(body.data)) }); }
  catch (e) { return Response.json({ error: (e as Error).message }, { status: 502 }); }
}
