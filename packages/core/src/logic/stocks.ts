/** Métricas técnicas sobre una serie de cierres (más antiguo primero). Solo educativo, no recomendación de inversión. */
export const sma = (c: number[], n: number): number | null => (c.length < n ? null : c.slice(-n).reduce((a, b) => a + b, 0) / n);
export const rsi = (c: number[], n = 14): number | null => {
  if (c.length <= n) return null; let g = 0, l = 0;
  for (let i = c.length - n; i < c.length; i++) { const d = c[i] - c[i - 1]; if (d >= 0) g += d; else l -= d; }
  return l === 0 ? 100 : 100 - 100 / (1 + g / l);
};
/** Volatilidad anualizada (%) de los retornos diarios. */
export const volatility = (c: number[]): number | null => {
  if (c.length < 3) return null; const r = c.slice(1).map((x, i) => Math.log(x / c[i])), m = r.reduce((a, b) => a + b, 0) / r.length;
  return Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / (r.length - 1)) * Math.sqrt(252) * 100;
};
export const maxDrawdown = (c: number[]): number => { let peak = -Infinity, dd = 0; for (const x of c) { peak = Math.max(peak, x); dd = Math.min(dd, x / peak - 1); } return dd * 100; };
export const range52 = (c: number[]) => { const w = c.slice(-252); return w.length ? { lo: Math.min(...w), hi: Math.max(...w) } : null; };
export const signals = (c: number[]): string[] => {
  const out: string[] = [], last = c[c.length - 1], s50 = sma(c, 50), s200 = sma(c, 200), r = rsi(c);
  if (s50 != null && s200 != null) out.push(s50 > s200 ? "Media 50 por encima de la 200 (tendencia alcista)" : "Media 50 por debajo de la 200 (tendencia bajista)");
  if (s50 != null) out.push(last > s50 ? "Precio sobre su media de 50 días" : "Precio bajo su media de 50 días");
  if (r != null) out.push(r >= 70 ? "RSI alto (sobrecompra)" : r <= 30 ? "RSI bajo (sobreventa)" : "RSI neutro");
  return out;
};
/** Serie de medias móviles alineada con `c` (null mientras no hay n datos). */
export const smaSeries = (c: number[], n: number): (number | null)[] => c.map((_, i) => (i + 1 < n ? null : c.slice(i + 1 - n, i + 1).reduce((a, b) => a + b, 0) / n));
/** Revisión semanal: foto del valor de la cartera; devuelve el cambio frente a la anterior. */
export type Review = { date: string; value: number; cost: number };
export const reviewDelta = (rs: Review[]) => rs.map((r, i) => ({ ...r, change: i ? r.value - rs[i - 1].value : null, pct: i && rs[i - 1].value ? (r.value / rs[i - 1].value - 1) * 100 : null }));
