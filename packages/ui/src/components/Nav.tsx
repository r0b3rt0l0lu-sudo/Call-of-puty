"use client";
import { useEffect, useRef, useState } from "react";
import Ir from "./Ir";
import { refracta } from "../lib/refraccion";
import { usePathname } from "next/navigation";
import { C, EN_PROGRESO, PANTALLAS, enLight, pantallas } from "@midia/core";
import { BLOQUEO, barra, coachEnCrecimiento } from "../lib/barra";
import { useAncho } from "../lib/ancho";
import { I } from "./MasList";
/** Hoy y Más son fijas; las tres del centro las elige el usuario en Personalizar (ver lib/barra.ts). Los primeros días son dos y no se eligen; en el ordenador caben todas. [ruta, texto] */
const misTabs = (ancho: boolean): [string, string][] => [["/", "Hoy"], ...(ancho && C.onboarded && !enLight() ? [...new Set([...barra(), ...pantallas(C.features).map(([h]) => h)])] : barra()).map((h): [string, string] => [h, h === BLOQUEO ? "Bloqueo" : PANTALLAS.find(([x]) => x === h)![2]]), ["/mas", "Más"]];
/** Barra de secciones: la pastilla azul viaja a la pestaña elegida y la pantalla se desliza en el mismo sentido. */
export default function Nav() {
  const p = usePathname(), prev = useRef<number | null>(null), [anim, setAnim] = useState({ dx: 0, k: 0 }), limpia = useRef<() => void>(undefined);
  const cristal = useRef((el: HTMLElement | null) => { limpia.current?.(); limpia.current = el ? refracta(el) : undefined; }).current;
  const [, pinta] = useState(0), TABS = misTabs(useAncho());
  useEffect(() => { const f = () => pinta((n) => n + 1); addEventListener("cfg", f); return () => removeEventListener("cfg", f); }, []); // al cambiarla en Personalizar se ve al momento
  // Las secciones que no son pestaña (Progreso, Ajustes…) cuelgan de "Más"; las que se abren desde Progreso mantienen la suya
  const en = (r: string) => TABS.findIndex(([h]) => h === r), i = EN_PROGRESO.includes(p) ? en("/progreso") : p === "/coach" && en(p) < 0 && coachEnCrecimiento() ? en("/crecimiento") : en(p), cur = i >= 0 ? i : TABS.length - 1;
  useEffect(() => { if (prev.current !== null && prev.current !== cur) setAnim((a) => ({ dx: (prev.current! - cur) * 100, k: a.k + 1 })); prev.current = cur; }, [cur]);
  if (["/acceso", "/legal", "/bienvenida", "/eliminar-cuenta", "/onboarding", "/permiso"].includes(p)) return null; // pantallas previas a la app: sin barra de secciones
  return <nav ref={cristal} className="tabs cristal" aria-label="Secciones"><div style={{ ["--n" as string]: TABS.length }}>
    <span key={anim.k} className={"bub" + (anim.k ? " slide" : "")} style={{ ["--i" as string]: cur, ["--dx" as string]: anim.dx + "%" }} aria-hidden />
    {TABS.map(([h, l], n) => <Ir key={h} href={h} va={n > cur ? 1 : -1} aria-current={n === cur ? "page" : undefined}><svg width="24" height="24" viewBox="0 0 24 24" fill={n === cur ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={I[h]} /></svg>{l}</Ir>)}
  </div></nav>;
}
