"use client";
import { useEffect, useId, useRef, useState } from "react";
import { SHAPES } from "../lib/siluetas";
type Ctl = ReturnType<typeof import("../lib/escena3d").crea>;
/** Objeto 3D (WebGL) que se llena de líquido según `level` (0..1). `inv` = está sobre azul: el líquido pasa a blanco.
 *  `kind`: una forma del catálogo, o `img:data:…` (icono subido por el usuario). Sin WebGL queda la silueta plana, que se llena igual. */
export default function Objeto3D({ kind, level, size = 84, inv = false }: { kind: string; level: number; size?: number; inv?: boolean }) {
  const lv = Math.max(0, Math.min(1, level)), cv = useRef<HTMLCanvasElement>(null), ctl = useRef<Ctl>(undefined), now = useRef({ lv, inv }), id = useId(), [plano, setPlano] = useState(false);
  now.current = { lv, inv };
  useEffect(() => { let off = false;
    import("../lib/escena3d").then((m) => { if (!off && cv.current) ctl.current = m.crea(cv.current, kind, size, now.current.lv, now.current.inv); }).catch(() => !off && setPlano(true));
    return () => { off = true; ctl.current?.quita(); ctl.current = undefined; }; }, [kind, size]);
  // al completarse espera a que la plancha azul pase por detrás; si no, sería blanco sobre blanco
  useEffect(() => { const t = setTimeout(() => ctl.current?.pon(lv, inv), inv ? 170 : 0); return () => clearTimeout(t); }, [lv, inv]);
  const mira = (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(); ctl.current?.inclina((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5); }, suelta = () => ctl.current?.inclina(0, 0);
  const box = { width: size, height: size };
  if (plano) { const img = kind.startsWith("img:") ? kind.slice(4) : null, d = (SHAPES[kind] ?? SHAPES.estrella).d;
    return <svg className="ob" aria-hidden style={box} viewBox="0 0 100 100"><clipPath id={id}><rect y={94 - lv * 88} width="100" height="100" /></clipPath>{img ? <><image href={img} width="100" height="100" opacity=".3" /><image href={img} width="100" height="100" clipPath={`url(#${id})`} /></> : <><path d={d} fill={inv ? "#4FBBF2" : "#C3E0F4"} /><path d={d} fill={inv ? "#fff" : "#00A3D9"} clipPath={`url(#${id})`} /></>}</svg>; }
  return <canvas ref={cv} className="ob" aria-hidden style={box} onPointerDown={mira} onPointerMove={mira} onPointerLeave={suelta} onPointerUp={suelta} onPointerCancel={suelta} onClick={() => ctl.current?.toca()} />;
}
