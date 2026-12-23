import type { Guard } from "./guard";
import { claude } from "./claude";
const SYSTEM = `Eres un coach de comunicación basado en "Cómo ganar amigos e influir sobre las personas" de Dale Carnegie. Recibes las victorias y errores ("cagadas" en el JSON) de comunicación de una semana. Responde SOLO con JSON válido, en español de España, con esta forma: {"resumen":string,"victorias":[{"t":string,"principio":string,"como":string}],"cagadas":[{"t":string,"principio":string,"como":string}],"patrones":[string],"semana":[string],"frase":string}. "principio" es el principio de Carnegie aplicado o infringido; "como" es cómo repetirlo o corregirlo. "semana": 2-3 acciones para la semana siguiente. Sé concreto y breve.`;
export async function comunicacionPOST(req: Request, guard: Guard = (_r, _k, fn) => fn()) { return guard(req, "comunicacion", () => run(req)); }
async function run(req: Request) {
  let b: any; try { b = await req.json(); } catch { return Response.json({ error: "JSON no válido." }, { status: 400 }); }
  const items = (k: string) => (Array.isArray(b?.[k]) ? b[k].slice(0, 30).map((s: unknown) => String(s).slice(0, 400)) : []);
  const wins = items("wins"), fails = items("fails"), mine = String(b?.mine ?? "").slice(0, 4000);
  if (!wins.length && !fails.length && !mine) return Response.json({ error: "No hay nada que analizar esta semana." }, { status: 400 });
  try {
    const t = await claude(SYSTEM, JSON.stringify({ victorias: wins, cagadas: fails, miResumen: mine }), 1500);
    const m = t.match(/\{[\s\S]*\}/); if (!m) throw new Error("La IA no devolvió JSON.");
    return Response.json({ ai: JSON.parse(m[0]) });
  } catch (e) { return Response.json({ error: (e as Error).message }, { status: 502 }); }
}
