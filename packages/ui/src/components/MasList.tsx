import Link from "next/link";
// Iconos de línea 24×24, por ruta
export const I: Record<string, string> = {
  "/": "M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1v-7.5Z",
  "/crecimiento": "M4 20v-4h5v-5h5V6h6M16 3l4 3-4 3",
  "/semana": "M4 20V12h4v8H4ZM10 20V6h4v14h-4ZM16 20v-9h4v9h-4Z",
  "/calendario": "M4 9h16M8 3v4M16 3v4M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z",
  "/coach": "M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4.5 19.5l1.3-4.2A7.5 7.5 0 1 1 20 11.5Z",
  "/mas": "M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z",
  "/personalizar": "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z",
  "/calendario?p=revision": "M4 9h16M8 3v4M16 3v4M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM9 15l2 2 4-4",
  "/progreso": "M12 3c1 4 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2 .9-3.4 2-4.5.3 1.6 1 2.4 1.9 2.6C10 9 10.4 6 12 3Z",
  "/examenes": "M4 20l1-4.500L16 4.500l3.5 3.500L8.5 19 4 20ZM13.5 7l3.5 3.5",
  "/tutor": "M4 6h10M9 4v2M12.500 6c-1 4-4 7-8 8.500M6 9c1.500 2.500 4 4.500 7 5.500M12.500 20l4-9 4 9M14 17h5",
  "/aleman": "M20 11.500a7.5 7.5 0 0 1-10.9 6.700L4.5 19.500l1.3-4.200A7.5 7.5 0 1 1 20 11.500Z",
  "/resumen": "M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9.5 8h5M9.5 12h5",
  "/comunicacion": "M4 5h11v8H9l-3 3v-3H4V5ZM18 9h2v8h-2v3l-3-3h-4",
  "/cuadrante": "M4 4h16v16H4V4ZM12 4v16M4 12h16",
  "/foco": "M19 13.500a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM12 10v3.500l2.2 1.500M9.5 3h5M12 3v3.5",
  "/personaje": "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4.5 20c.8-3.6 3.8-5.5 7.5-5.500s6.7 1.9 7.5 5.5",
  "/tutoriales": "M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM10 8.500v7l6-3.500Z",
  "/medida": "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4M4 12h16",
  "/compromiso": "M4 17c3-1 4-9 6.500-11 1.500-1 2.500 1 1 4C9.500 14 8 17 9.500 17.500s2.500-3 4-3 .5 2.500 2 2.500 2-1 4.500-1M4 21h16",
  "/widgets": "M4 4h7v7H4V4ZM14 4h6v16h-6V4ZM4 14h7v6H4v-6Z",
  "/plan": "M3 6h18v12H3V6ZM3 10h18M7 14.500h4",
  "/ajustes": "M4 7h9M17 7h3M4 17h3M11 17h9M17 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM11 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
};
const Svg = ({ d, c }: { d: string; c?: string }) => <svg className={c} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
/** Pantalla «Más»: filas como las de unos ajustes. links: [ruta, texto, para qué sirve]. */
export default function MasList({ links, titulos = ["Progreso", "Cuenta"] }: { links: string[][]; titulos?: [string, string] }) {
  const cuenta = (h: string) => h === "/ajustes" || h === "/personalizar" || h === "/plan" || h === "/tutoriales" || h === "/medida" || h === "/compromiso" || h === "/widgets", fila = ([h, l, d]: string[]) => <Link key={h} className="ar" href={h}><Svg c="ic" d={I[h]} /><span className="ar-t"><b>{l}</b>{d && <span className="lb">{d}</span>}</span><Svg d="m9 5 7 7-7 7" /></Link>;
  return <main><h1 className="hl">Más</h1>
    {titulos[0] && <p className="lb">{titulos[0]}</p>}<div className="group">{links.filter(([h]) => !cuenta(h)).map(fila)}</div>
    <p className="lb">{titulos[1]}</p><div className="group">{links.filter(([h]) => cuenta(h)).map(fila)}</div></main>;
}
