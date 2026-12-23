import { useEffect, useRef } from "react";
import { refracta } from "../lib/refraccion";
import Objeto3D from "./Objeto3D";

/** Cambia de subpágina sin recargar (también sin conexión). El blur guarda lo que se estuviera escribiendo antes de cambiar. */
export const irA = (e: React.MouseEvent, url: string) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return false; e.preventDefault();
  (document.activeElement as HTMLElement | null)?.blur();
  // El sitio de la barra se mide desde .parte: al ser sticky, su propio offsetTop se mueve con el scroll (22 = margen de abajo + hueco de arriba)
  const alto = document.querySelector<HTMLElement>(".parte")!.offsetTop - document.querySelector<HTMLElement>(".partes")!.offsetHeight - 22;
  history.pushState(null, "", url); scrollTo(0, Math.min(scrollY, Math.max(0, alto))); return true;
};
/** Barra de cristal con las subpáginas de una pantalla: [clave, objeto 3D, texto, cuánto está lleno (0..1), dirección]. Tocar la elegida solo hace algo dentro de un segundo nivel (?r=): vuelve al primero. */
export default function Partes({ label, partes, cur, onVe }: { label: string; partes: (readonly [string, string, string, number, string])[]; cur: string; onVe?: (k: string) => void }) {
  const barra = useRef<HTMLElement>(null);
  useEffect(() => refracta(barra.current!), []);
  return <nav ref={barra} className="partes cristal" aria-label={label} style={{ ["--n" as string]: partes.length, ["--i" as string]: partes.findIndex(([k]) => k === cur) }}><span className="bub" aria-hidden />
    {partes.map(([k, o, l, lv, url]) => <a key={k} href={url} aria-current={k === cur ? "page" : undefined} onClick={(e) => { if (k === cur && !new URLSearchParams(location.search).get("r")) e.preventDefault(); else if (irA(e, url)) onVe?.(k); }}><Objeto3D kind={o} level={lv} size={46} inv={k === cur} />{l}</a>)}</nav>;
}
