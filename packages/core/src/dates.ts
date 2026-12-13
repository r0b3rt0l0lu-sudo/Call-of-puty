export const isoDate = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const fromIso = (s: string): Date => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (iso: string, n: number): string => { const d = fromIso(iso); d.setDate(d.getDate() + n); return isoDate(d); };
export const mondayOf = (iso: string): string => { const d = fromIso(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return isoDate(d); };
