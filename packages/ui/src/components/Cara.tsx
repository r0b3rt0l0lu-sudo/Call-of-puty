/** Cara de ánimo de 1 (muy mal) a 5 (genial): la curva de la boca es el valor. */
export default function Cara({ v }: { v: number }) {
  const k = (v - 3) * 3.2;
  return <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden><circle cx="18" cy="18" r="15" /><path d={`M12.5 13.5v1.6M23.5 13.5v1.6M11 ${23 - k / 2}Q18 ${23 + k} 25 ${23 - k / 2}${v === 5 ? "Z" : ""}`} fill={v === 5 ? "currentColor" : "none"} strokeLinejoin="round" /></svg>;
}
