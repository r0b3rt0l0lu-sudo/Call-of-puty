import Ir from "./Ir";
import { enLight } from "@midia/core";
import { barra } from "../lib/barra";
import Objeto3D from "./Objeto3D";
import { flecha } from "./Mes";

/** Las pantallas que se han elegido para la barra no llevan flecha de vuelta a Más. */
export const enBarra = (h: string) => !enLight() && barra().includes(h);
/** Cambia de subpantalla sin recargar (también sin conexión). El blur guarda lo que se estuviera escribiendo antes de cambiar. */
export const irA = (e: React.MouseEvent, url: string) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return false; e.preventDefault();
  (document.activeElement as HTMLElement | null)?.blur();
  history.pushState(null, "", url); scrollTo(0, 0); return true;
};
/** Fila que lleva a otra pantalla: un objeto que se llena con lo hecho, el nombre y una frase que dice qué hay dentro. `onClick`: para subpantallas que se abren con irA. */
export function Fila({ href, o, lv, t, d, onClick }: { href: string; o: string; lv: number; t: string; d: React.ReactNode; onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void }) {
  const dentro = <><Objeto3D kind={o} level={lv} size={60} /><span className="ar-t"><b>{t}</b><span className="lb">{d}</span></span>{flecha("m9 5 7 7-7 7")}</>;
  return onClick ? <a className="ar fila" href={href} onClick={onClick}>{dentro}</a> : <Ir va={1} className="ar fila" href={href}>{dentro}</Ir>;
}
/** Flecha de vuelta a la pantalla de la que cuelga esta. */
export function Volver({ href, a, onClick }: { href: string; a: string; onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void }) {
  const p = { className: "ib", href, "aria-label": "Volver a " + a, children: flecha("M19 12H5M11 6l-6 6 6 6") };
  return onClick ? <a {...p} onClick={onClick} /> : <Ir va={-1} {...p} />;
}
