import { juntaPausa, rangoDias, soloPausa, type Days, type EnPausa, type Pausa } from "@midia/core";
import { deleteDoc, patchDay } from "./store";

/** Pone días en pausa. Si alguno ya tenía algo en pausa, se suma. Devuelve los días como quedan. */
export async function ponPausa(days: Days, desde: string, hasta: string, que: EnPausa): Promise<Days> {
  const l = rangoDias(desde, hasta).map((iso) => [iso, juntaPausa(days[iso]?.pausa, que)] as const);
  await Promise.all(l.map(([iso, v]) => patchDay(iso, days[iso] ?? {}, ["pausa"], v)));
  return { ...days, ...Object.fromEntries(l.map(([iso, v]) => [iso, { ...days[iso], pausa: v }])) };
}
/** Termina una pausa desde el día indicado; lo ya pasado en pausa se queda como estaba. */
export async function quitaPausa(days: Days, p: Pausa, desde: string): Promise<Days> {
  const out = { ...days };
  await Promise.all(rangoDias(desde > p.desde ? desde : p.desde, p.hasta).map((iso) => {
    if (soloPausa(days[iso])) { delete out[iso]; return deleteDoc("days", iso); }
    out[iso] = { ...days[iso], pausa: false }; return patchDay(iso, days[iso], ["pausa"], false);
  }));
  return out;
}
