import { fromIso, isoDate } from "@midia/core";
import Cabecera from "./Cabecera";
/** Cuadrícula de un mes (YYYY-MM). `marca` pinta los puntos bajo cada día. */
export default function Mes({ m, today, sel, onPick, marca, clase, desde, children }: { m: string; today: string; sel: string | null; onPick: (iso: string) => void; marca: (iso: string) => React.ReactNode; /** Clase y texto añadidos de un día. */ clase?: (iso: string) => [string, string] | undefined; /** Los días anteriores no se pueden tocar. */ desde?: string; children?: React.ReactNode }) {
  const first = fromIso(m + "-01"), off = (first.getDay() + 6) % 7, n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return <div className="cl" role="group" aria-label="Calendario del mes">
    {["L", "M", "X", "J", "V", "S", "D"].map((d) => <b key={d} className="lb" style={{ textAlign: "center" }}>{d}</b>)}
    {Array.from({ length: off }, (_, i) => <i key={i} />)}
    {Array.from({ length: n }, (_, i) => { const iso = `${m}-${String(i + 1).padStart(2, "0")}`, x = clase?.(iso);
      return <button key={iso} type="button" className={"cl-d" + (iso === today ? " t" : "") + (iso === sel ? " s" : "") + (x ? " " + x[0] : "")} disabled={!!desde && iso < desde} aria-label={fromIso(iso).toLocaleDateString("es-ES", { day: "numeric", month: "long" }) + (x ? ", " + x[1] : "")} aria-pressed={iso === sel} onClick={() => onPick(iso)}><span>{i + 1}</span><em>{marca(iso)}</em></button>; })}
    {children}</div>;
}
export const flecha = (d: string) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
const EnHoja = ({ children }: { children: React.ReactNode }) => <header className="dh">{children}</header>;
/** Nombre del mes con flechas para cambiarlo. */
export function CalNav({ m, setM, h: H = "h2", vuelta, children }: { m: string; setM: (m: string) => void; h?: "h1" | "h2"; vuelta?: React.ReactNode; children?: React.ReactNode }) {
  const f = fromIso(m + "-01"), ve = (k: number) => setM(isoDate(new Date(f.getFullYear(), f.getMonth() + k, 1)).slice(0, 7));
  const Caja = H === "h1" ? Cabecera : EnHoja;
  return <Caja>{vuelta}<div className="dh-t"><H className="hl">{f.toLocaleDateString("es-ES", { month: "long", year: "numeric" }).replace(" de ", " ").replace(/^./, (c) => c.toUpperCase())}</H>{children}</div>
    <button type="button" className="ib" onClick={() => ve(-1)} aria-label="Mes anterior">{flecha("m15 5-7 7 7 7")}</button><button type="button" className="ib" onClick={() => ve(1)} aria-label="Mes siguiente">{flecha("m9 5 7 7-7 7")}</button></Caja>;
}
