"use client";
import { useEffect, useRef, useState } from "react";
import { escucha, permiso, pidePermiso } from "../lib/movimiento";
type Escena = typeof import("../lib/escena3d");
const ALTO = 210, ANCHO = 44, TOPE = 0.88; // TOPE: con un 10 queda aire arriba, para que se vea moverse el agua
const CLAVE = "movimiento";
/** Un recipiente por día: se llena hasta la nota (0 a 10) y el agua responde al movimiento del móvil, al dedo y al ratón. Sin WebGL quedan barras planas. */
export default function Depositos({ dias, meta, label }: { dias: { l: string; n: number | null; t: string; hoy: boolean }[]; meta: number; label: string }) {
  const cvs = useRef<(HTMLCanvasElement | null)[]>([]), ctl = useRef<ReturnType<Escena["crea"]>[]>([]), esc = useRef<Escena>(undefined), notas = useRef(dias), [plano, setPlano] = useState(false), [linea, setLinea] = useState<number>(), [pide, setPide] = useState(false);
  notas.current = dias;
  const llena = () => ctl.current.map((c, i) => setTimeout(() => c.pon(((notas.current[i].n ?? 0) / 10) * TOPE, false), i * 80));
  useEffect(() => { let off = false, llega = false, deja = () => {}, ts: ReturnType<typeof setTimeout>[] = [];
    const oye = () => { deja(); deja = escucha((p) => { llega = true; setPide(false); esc.current?.gravedad(p); }, (v) => ctl.current.forEach((c) => c.empuja(-v * 0.35))); };
    const otraVez = () => void permiso().then((ok) => ok && !off && oye()).catch(() => {});
    import("../lib/escena3d").then((m) => { if (off) return; esc.current = m; ctl.current = cvs.current.map((cv) => m.crea(cv!, "tubo", ALTO, 0, false, ANCHO)); setLinea(m.altura("tubo", (meta / 10) * TOPE)); ts = llena(); }).catch(() => !off && setPlano(true));
    oye();
    // Algunos Android tienen el permiso y no lo necesitan: el botón solo sale si pasado un momento no ha llegado nada.
    // En iPhone el permiso caduca al cerrar la app: quien ya dijo que sí lo recupera con el primer toque, sin volver a buscar el botón
    const t = setTimeout(() => { if (llega || !pidePermiso() || !matchMedia("(pointer: coarse)").matches) return; if (localStorage.getItem(CLAVE)) addEventListener("click", otraVez, { once: true }); else setPide(true); }, 900);
    const alActivar = () => oye(); addEventListener("ritmia:movimiento", alActivar);
    return () => { off = true; deja(); clearTimeout(t); ts.forEach(clearTimeout); removeEventListener("click", otraVez); removeEventListener("ritmia:movimiento", alActivar); esc.current?.gravedad(0); ctl.current.forEach((c) => c.quita()); ctl.current = []; };
  }, [meta]); // eslint-disable-line react-hooks/exhaustive-deps
  const firma = dias.map((d) => d.n ?? "-").join();
  useEffect(() => { const ts = llena(); return () => ts.forEach(clearTimeout); }, [firma]); // eslint-disable-line react-hooks/exhaustive-deps
  const activa = async () => { const ok = await permiso().catch(() => false); setPide(false); if (ok) { localStorage.setItem(CLAVE, "1"); dispatchEvent(new Event("ritmia:movimiento")); } };
  return <>
    <div className="dep" role="img" aria-label={label}>
      {(plano || linea != null) && <span className="dep-m" style={{ top: plano ? `${(1 - meta / 10) * ALTO}px` : `${linea! * ALTO}px` }} />}
      {dias.map((d, i) => <div key={i} className={"dep-d" + (d.hoy ? " hoy" : "")}>
        {plano ? <span className="dep-p" style={{ height: ALTO }}><i style={{ height: `${(d.n ?? 0) * 10}%` }} /></span>
          : <canvas ref={(e) => { cvs.current[i] = e; }} style={{ width: ANCHO, height: ALTO }} onPointerMove={(e) => ctl.current[i]?.empuja(e.movementX * 0.12)} onClick={() => ctl.current[i]?.empuja(2)} />}
        <b>{d.t}</b><span className="dep-l">{d.l}</span></div>)}
    </div>
    <p className="lb dep-t">La línea marca la meta: {meta.toLocaleString("es-ES")}</p>
    {pide && <button type="button" className="b b-tonal dep-b" onClick={() => void activa()}>Mover el agua con el móvil</button>}
  </>;
}
