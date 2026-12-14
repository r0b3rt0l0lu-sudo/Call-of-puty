export const runtime = "nodejs";
// Cotizaciones vía Twelve Data (clave TWELVE_DATA_KEY solo en servidor). Solo personal.
export async function GET(req: Request) {
  const key = process.env.TWELVE_DATA_KEY; if (!key) return Response.json({ error: "Falta TWELVE_DATA_KEY en el servidor." }, { status: 503 });
  const s = new URL(req.url).searchParams.get("symbol") ?? ""; if (!/^[A-Z0-9.:-]{1,12}$/.test(s)) return Response.json({ error: "Símbolo no válido." }, { status: 400 });
  const r = await fetch(`https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(s)}&interval=1day&outputsize=300&apikey=${key}`);
  const j = await r.json(); if (j.status === "error" || !j.values) return Response.json({ error: j.message ?? "Sin datos." }, { status: 502 });
  return Response.json({ closes: (j.values as { close: string }[]).map((v) => +v.close).reverse(), cur: j.meta?.currency });
}
