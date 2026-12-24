"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { refracta } from "../lib/refraccion";
import { usePathname, useRouter } from "next/navigation";
import { C, EN_PROGRESO, PANTALLAS, TABS_BASE, TABS_LIGHT, enLight } from "@midia/core";
import { I } from "./MasList";
/** Hoy y Más son fijas; las tres del centro las elige el usuario en Personalizar. En la disposición sencilla son dos y no se eligen. [ruta, texto] */
const misTabs = (): [string, string][] => [["/", "Hoy"], ...(enLight() ? TABS_LIGHT : C.tabs ?? TABS_BASE).map((h): [string, string] => [h, PANTALLAS.find(([x]) => x === h)![2]]), ["/mas", "Más"]];
const espera = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** Barra de secciones: la pastilla azul viaja a la pestaña elegida y la pantalla se desliza en el mismo sentido (View Transitions; sin soporte, cambia al momento). */
export default function Nav() {
  const p = usePathname(), r = useRouter(), ruta = useRef(p), prev = useRef<number | null>(null), [anim, setAnim] = useState({ dx: 0, k: 0 }), limpia = useRef<() => void>(undefined);
  const cristal = useRef((el: HTMLElement | null) => { limpia.current?.(); limpia.current = el ? refracta(el) : undefined; }).current;
  const [, pinta] = useState(0), TABS = misTabs();
  useEffect(() => { const f = () => pinta((n) => n + 1); addEventListener("cfg", f); return () => removeEventListener("cfg", f); }, []); // al cambiarla en Personalizar se ve al momento
  ruta.current = p;
  // Las secciones que no son pestaña (Progreso, Ajustes…) cuelgan de "Más"; en la sencilla, las que se abren desde Progreso mantienen la suya
  const en = (r: string) => TABS.findIndex(([h]) => h.split("?")[0] === r), i = enLight() && EN_PROGRESO.includes(p) ? en("/progreso") : en(p), cur = i >= 0 ? i : TABS.length - 1;
  useEffect(() => { if (prev.current !== null && prev.current !== cur) setAnim((a) => ({ dx: (prev.current! - cur) * 100, k: a.k + 1 })); prev.current = cur; }, [cur]);
  if (["/acceso", "/legal", "/bienvenida", "/eliminar-cuenta", "/onboarding", "/permiso"].includes(p)) return null; // pantallas previas a la app: sin barra de secciones
  const ve = (e: React.MouseEvent, h: string, n: number) => {
    const d = document as Document & { startViewTransition?: (f: () => Promise<void>) => unknown }, raiz = document.documentElement;
    if (e.metaKey || e.ctrlKey || e.shiftKey || (enLight() ? h === p : n === cur) || !d.startViewTransition || raiz.dataset.rm === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault(); raiz.style.setProperty("--ir", String(n > cur ? 1 : -1));
    // Se espera a que la pantalla nueva esté pintada (como mucho 0,6 s: la vista queda congelada mientras tanto)
    d.startViewTransition(async () => { r.push(h); for (let t = 0; t < 30 && (ruta.current !== h.split("?")[0] || document.querySelector("main[aria-busy=true]")); t++) await espera(20); });
  };
  return <nav ref={cristal} className="tabs cristal" aria-label="Secciones"><div style={{ ["--n" as string]: TABS.length }}>
    <span key={anim.k} className={"bub" + (anim.k ? " slide" : "")} style={{ ["--i" as string]: cur, ["--dx" as string]: anim.dx + "%" }} aria-hidden />
    {TABS.map(([h, l], n) => <Link key={h} href={h} aria-current={n === cur ? "page" : undefined} onClick={(e) => ve(e, h, n)}><svg width="24" height="24" viewBox="0 0 24 24" fill={n === cur ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={I[h]} /></svg>{l}</Link>)}
  </div></nav>;
}
