import { claude } from "@midia/ui/server/claude";
export const runtime = "nodejs";
export async function POST(req: Request) {
  let b: any; try { b = await req.json(); } catch { return Response.json({ error: "JSON no válido." }, { status: 400 }); }
  const data = JSON.stringify(b?.data ?? {}).slice(0, 8000); if (data.length < 5) return Response.json({ error: "Sin datos." }, { status: 400 });
  try { return Response.json({ text: await claude("Analiza esta cartera con fines EDUCATIVOS: explica qué muestran las métricas (medias, RSI, volatilidad, caída máxima) y qué riesgos ves. No des recomendaciones de compra o venta ni predicciones. Español de España, máximo 200 palabras. Termina con: «Información educativa, no recomendación de inversión.»", data, 600) }); }
  catch (e) { return Response.json({ error: (e as Error).message }, { status: 502 }); }
}
