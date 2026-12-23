"use client";
import { useEffect, useRef, useState } from "react";
import { notaOf } from "@midia/core";
import Objeto3D from "@midia/ui/components/Objeto3D";

/** El día de ejemplo, en el orden en que se cumple. `pasos` = toques hasta llenarlo (0 = se queda sin hacer). */
const DIA = [
  { id: "agua", k: "vaso", w: 1, pasos: 8, t: "Beber agua", d: "Cada toque suma un vaso. Con el octavo, el hábito queda cumplido y la nota empieza a subir." },
  { id: "foco", k: "reloj", w: 3, pasos: 50, t: "Trabajo profundo", d: "Pesa tres veces más que el agua, porque así se ha decidido. Es el que más mueve la nota del día." },
  { id: "ejercicio", k: "pesa", w: 2, pasos: 9, t: "Ejercicio", d: "Los minutos también se suman poco a poco, hasta llegar a los 45 previstos." },
  { id: "lectura", k: "libro", w: 2, pasos: 50, t: "Lectura", d: "Al terminar el capítulo, la nota supera la meta de 8. A partir de ahí la cifra es de oro." },
  { id: "meditacion", k: "hoja", w: 1, pasos: 0, t: "Meditar", d: "Hoy no ha habido tiempo. El día se cierra con un 8,9, sin exigir la perfección." },
];
const IDS = DIA.map((h) => h.id), HW = Object.fromEntries(DIA.map((h) => [h.id, h.w])), META = 8;
const LLENO = 0.55; // parte de cada tramo de scroll que tarda en llenarse el objeto
export const una = (n: number) => n.toLocaleString("es-ES", { minimumFractionDigits: n === 10 ? 0 : 1 });

/** Un día entero en un tramo de scroll: cada hábito se llena, su plancha pasa a azul y la nota sube. Tocar el objeto lo completa. */
export default function Dia() {
  const zona = useRef<HTMLElement>(null), [pos, setPos] = useState(0), [noche, setNoche] = useState(false);
  const tramo = () => (zona.current!.offsetHeight - innerHeight) / DIA.length;
  useEffect(() => {
    let raf = 0;
    const lee = () => { raf = 0; if (!zona.current) return; const { top, bottom } = zona.current.getBoundingClientRect(), p = -top / tramo(); setNoche(p >= 3 && bottom > 40); setPos(Math.round(Math.max(0, Math.min(DIA.length - 0.01, p)) * 100) / 100); };
    const pide = () => { raf ||= requestAnimationFrame(lee); };
    lee(); addEventListener("scroll", pide, { passive: true }); addEventListener("resize", pide);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", pide); removeEventListener("resize", pide); };
  }, []);
  const i = Math.floor(pos), nivel = (n: number) => { const { pasos } = DIA[n], v = Math.max(0, Math.min(1, (pos - n) / LLENO)); return pasos ? Math.floor(v * pasos) / pasos : 0; };
  const hechos = Object.fromEntries(DIA.map((h, n) => [h.id, nivel(n) === 1])), nota = notaOf({ habits: hechos, hw: HW }, IDS, []);
  const ve = (n: number, p: number) => scrollTo({ top: zona.current!.getBoundingClientRect().top + scrollY + (n + p) * tramo(), behavior: "smooth" });
  return <section ref={zona} className="dia" style={{ ["--n" as string]: DIA.length, ["--i" as string]: i }} data-i={i} data-noche={noche || undefined} aria-label="Un día de ejemplo">
    <div className="dia-f">
      <div className="dia-c" aria-hidden>{["man", "med", "tar", "noc"].map((c, n) => <i key={c} className={c + (n <= i ? " on" : "")} />)}</div>
      <div className="dia-n">
        <span className={"dn-n" + (nota >= META ? " meta" : "")} style={{ ["--lv" as string]: nota * 10 + "%" }}>{una(nota)}</span>
        <p><b>de 10</b>Meta {META}<br />Día de ejemplo</p>
      </div>
      <div className="dia-v"><ol className="dia-t">{DIA.map((h, n) => { const si = hechos[h.id]; return <li key={h.id} className={"hcell" + (si ? " on" : "")}>
        <span className="dia-p"><span className="hstar" role="img" aria-label={`Peso ${h.w} de 3`}>{[1, 2, 3].map((x) => <i key={x} className={x <= h.w ? "on" : undefined} />)}</span>
          <span className={"sw" + (si ? " on" : "")} style={{ ["--p" as string]: si ? 1 : 0 }} aria-hidden><i /></span></span>
        <button type="button" className="dia-o" aria-label={h.pasos ? `Completar: ${h.t}` : h.t} onFocus={(e) => e.currentTarget.matches(":focus-visible") && n !== i && ve(n, 0.1)} onClick={() => ve(n, LLENO + 0.1)}><Objeto3D kind={h.k} level={nivel(n)} size={300} inv={si} /></button>
        <div className="dia-x"><h2>{h.t}</h2><p>{h.d}</p></div>
      </li>; })}</ol></div>
    </div>
  </section>;
}
