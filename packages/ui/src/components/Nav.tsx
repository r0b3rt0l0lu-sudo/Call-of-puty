"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { refracta } from "../lib/refraccion";
import { usePathname, useRouter } from "next/navigation";
// [ruta, texto, trazado del icono 24×24]
const TABS: [string, string, string][] = [
  ["/", "Hoy", "M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1v-7.5Z"],
  ["/semana", "Semana", "M4 20V12h4v8H4ZM10 20V6h4v14h-4ZM16 20v-9h4v9h-4Z"],
  ["/calendario", "Calendario", "M4 9h16M8 3v4M16 3v4M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"],
  ["/coach", "Coach", "M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4.5 19.5l1.3-4.2A7.5 7.5 0 1 1 20 11.5Z"],
  ["/mas", "Más", "M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"],
];
const espera = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** Barra de secciones: la pastilla azul viaja a la pestaña elegida y la pantalla se desliza en el mismo sentido (View Transitions; sin soporte, cambia al momento). */
export default function Nav() {
  const p = usePathname(), r = useRouter(), ruta = useRef(p), prev = useRef<number | null>(null), [anim, setAnim] = useState({ dx: 0, k: 0 }), limpia = useRef<() => void>(undefined);
  const cristal = useRef((el: HTMLElement | null) => { limpia.current?.(); limpia.current = el ? refracta(el) : undefined; }).current;
  ruta.current = p;
  // Las secciones que no son pestaña (Rachas, Ajustes…) cuelgan de "Más"
  const i = TABS.findIndex(([h]) => h === p), cur = i >= 0 ? i : 4;
  useEffect(() => { if (prev.current !== null && prev.current !== cur) setAnim((a) => ({ dx: (prev.current! - cur) * 100, k: a.k + 1 })); prev.current = cur; }, [cur]);
  if (["/acceso", "/legal", "/bienvenida", "/eliminar-cuenta", "/onboarding"].includes(p)) return null; // pantallas previas a la app: sin barra de secciones
  const ve = (e: React.MouseEvent, h: string, n: number) => {
    const d = document as Document & { startViewTransition?: (f: () => Promise<void>) => unknown }, raiz = document.documentElement;
    if (e.metaKey || e.ctrlKey || e.shiftKey || n === cur || !d.startViewTransition || raiz.dataset.rm === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault(); raiz.style.setProperty("--ir", String(n > cur ? 1 : -1));
    // Se espera a que la pantalla nueva esté pintada (como mucho 0,6 s: la vista queda congelada mientras tanto)
    d.startViewTransition(async () => { r.push(h); for (let t = 0; t < 30 && (ruta.current !== h || document.querySelector("main[aria-busy=true]")); t++) await espera(20); });
  };
  return <nav ref={cristal} className="tabs cristal" aria-label="Secciones"><div>
    <span key={anim.k} className={"bub" + (anim.k ? " slide" : "")} style={{ ["--i" as string]: cur, ["--dx" as string]: anim.dx + "%" }} aria-hidden />
    {TABS.map(([h, l, d], n) => <Link key={h} href={h} aria-current={n === cur ? "page" : undefined} onClick={(e) => ve(e, h, n)}><svg width="24" height="24" viewBox="0 0 24 24" fill={n === cur ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>{l}</Link>)}
  </div></nav>;
}
