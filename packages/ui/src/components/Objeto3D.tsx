"use client";
import { useEffect, useId, useRef, useState } from "react";
import { SHAPES } from "../lib/siluetas";
// Objeto con volumen que se llena de líquido según `level` (0..1). Al subir de nivel "salta" y se mueve el líquido; al llegar a 1 sale el check verde y salpica.
// Responde siempre al toque, aunque no esté dentro de un botón: se inclina hacia el dedo, salta y mueve el líquido.
// `sello={false}`: es un dibujo de menú, no algo cumplido, y va sin check.
// `kind`: una forma del catálogo, o `img:data:…` (icono subido por el usuario: se rellena con una máscara).
export default function Objeto3D({ kind, level, size = 84, sello = true }: { kind: string; level: number; size?: number; sello?: boolean }) {
  const uid = useId().replace(/:/g, ""), lv = Math.max(0, Math.min(1, level)), prev = useRef(lv), [pulse, setPulse] = useState(0), [burst, setBurst] = useState(0);
  useEffect(() => { if (lv > prev.current) { setPulse((n) => n + 1); if (lv >= 1) setBurst((n) => n + 1); } prev.current = lv; }, [lv]);
  const img = kind.startsWith("img:") ? kind.slice(4) : null, sh = SHAPES[kind] ?? SHAPES.estrella, sand = kind === "reloj";
  const fy = Math.round((8 + (1 - lv) * 86) * 10) / 10, w = size, h = Math.round(size * 1.12);
  const cls = "ob" + (pulse ? (pulse % 2 ? " pA" : " pB") : "") + (burst ? (burst % 2 ? " bA" : " bB") : "");
  const tilt = (e: React.PointerEvent<HTMLSpanElement>) => { const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; e.currentTarget.style.setProperty("--ry", `${(x * 40).toFixed(1)}deg`); e.currentTarget.style.setProperty("--rx", `${(-y * 30).toFixed(1)}deg`); };
  const flat = (e: React.PointerEvent<HTMLSpanElement>) => { e.currentTarget.style.removeProperty("--rx"); e.currentTarget.style.removeProperty("--ry"); };
  const dl = (uid.length * 37 % 40) / 10;
  return <span className={cls} aria-hidden style={{ width: w, height: h, ["--dl" as string]: `-${dl}s` }} onPointerDown={tilt} onPointerMove={tilt} onPointerLeave={flat} onPointerUp={flat} onPointerCancel={flat} onClick={() => setPulse((n) => n + 1)}>
    <svg viewBox="0 0 100 112" width={w} height={h} style={{ overflow: "visible" }}>
      <defs>
        {!img && <><clipPath id={uid + "f"}><path d={sh.d} /></clipPath><clipPath id={uid + "e"}><path d={sh.d} transform="translate(1.2 7)" /></clipPath></>}
        <clipPath id={uid + "m"}><rect x="0" y={fy} width="100" height="130" /></clipPath>
        <linearGradient id={uid + "ge"} x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stopColor="#F2FEFF" /><stop offset="1" stopColor="#B5DCE6" /></linearGradient>
        <linearGradient id={uid + "gf"} x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stopColor="#3FD6FF" /><stop offset=".45" stopColor="#00A3D9" /><stop offset="1" stopColor="#0085B3" /></linearGradient>
        <linearGradient id={uid + "gl"} x1="0" y1="0" x2=".55" y2=".75"><stop offset="0" stopColor="#fff" stopOpacity=".75" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <filter id={uid + "b"} x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      <ellipse className="shad" cx="50" cy="104" rx="30" ry="5" filter={`url(#${uid}b)`} />
      <g className="body">
        {img ? <>
          <image href={img} x="8" y="8" width="84" height="84" opacity=".35" style={{ filter: "grayscale(1)" }} />
          <g clipPath={`url(#${uid}m)`} className="lvl"><image href={img} x="8" y="8" width="84" height="84" /></g>
        </> : <>
          {[7, 6, 5, 4, 3, 2, 1].map((i) => <path key={i} d={sh.d} transform={`translate(${i * .35} ${i})`} fill={`hsl(197 ${28 + (7 - i) * 3}% ${38 + (7 - i) * 3.2}%)`} />)}
          {!sand && <g clipPath={`url(#${uid}e)`}><g className="lvl" style={{ transform: `translateY(${fy + 7}px)` }}><rect x="0" y="0" width="100" height="130" fill="#003E5C" /></g></g>}
          <path d={sh.d} fill={`url(#${uid}ge)`} />
          <g clipPath={`url(#${uid}f)`}>
            {sand ? <g>
              <rect className="lvl" x="0" y="16" width="100" height="34" fill={`url(#${uid}gf)`} style={{ transformBox: "view-box", transformOrigin: "50px 50px", transform: `scaleY(${1 - lv})` }} />
              <rect className="lvl" x="0" y="50" width="100" height="34" fill={`url(#${uid}gf)`} style={{ transformBox: "view-box", transformOrigin: "50px 84px", transform: `scaleY(${lv})` }} />
            </g> : <g className="lvl" style={{ transform: `translateY(${fy}px)` }}><g className="slosh"><rect x="-20" y="0" width="140" height="130" fill={`url(#${uid}gf)`} /><rect x="-20" y="0" width="140" height="3" fill="#9EEBFF" />{lv > 0 && lv < 1 && <g className="wave"><path d="M-60 0 q15 -5 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 v6 h-270z" fill="#6FE3FF" opacity=".8" transform="translate(0 -3)" /></g>}</g></g>}
            {sand && lv > 0 && lv < 1 && <rect className="stream" x="49" y="46" width="2" height="36" fill="#7BEFFF" />}
            <rect x="0" y="0" width="100" height="100" fill={`url(#${uid}gl)`} />
            <path d={sh.d} transform="translate(2.6 2.6)" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="4" />
            <path d={sh.d} transform="translate(-2.4 -2.6)" fill="none" stroke="#001F2E" strokeOpacity=".28" strokeWidth="4" />
          </g>
          {sh.caps && <g><path d={sh.caps} transform="translate(0 4)" fill="#001F2E" /><path d={sh.caps} fill="#003E5C" /></g>}
          <path d={sh.detail || "M0 0"} fill="none" stroke="#001F2E" strokeOpacity=".3" strokeWidth={sh.dw ?? 3} strokeLinecap="round" strokeLinejoin="round" />
          <path d={sh.d} fill="none" stroke="#001F2E" strokeOpacity=".16" strokeWidth="1.2" />
        </>}
        {sello && lv >= 1 && <g><circle cx="84" cy="21" r="12" fill="#0B8A50" /><circle cx="84" cy="18" r="12" fill="#16B26A" /><path d="M78.5 18.5l4 4 7.5-8" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></g>}
      </g>
      <g className="burst">
        <circle cx="50" cy="40" r="30" fill="none" stroke="#3FD6FF" strokeWidth="3" />
        {[[5, "#00A3D9", -34, -30], [4, "#3FD6FF", 32, -34], [3.5, "#16B26A", -40, 4], [4.5, "#00A3D9", 40, 0], [3, "#9EEBFF", 4, -44]].map(([r, c, dx, dy], i) => <circle key={i} cx="50" cy="30" r={r as number} fill={c as string} style={{ ["--dx" as any]: dx + "px", ["--dy" as any]: dy + "px" }} />)}
      </g>
    </svg>
  </span>;
}
