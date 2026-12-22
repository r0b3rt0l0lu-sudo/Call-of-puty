"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
// [ruta, texto, trazado del icono 24×24]. La pestaña activa se marca con una burbuja de cristal que viaja (y se estira) hasta ella.
const TABS: [string, string, string][] = [
  ["/", "Hoy", "M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1v-7.5Z"],
  ["/semana", "Semana", "M4 20V12h4v8H4ZM10 20V6h4v14h-4ZM16 20v-9h4v9h-4Z"],
  ["/calendario", "Calendario", "M4 9h16M8 3v4M16 3v4M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"],
  ["/coach", "Coach", "M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4.5 19.5l1.3-4.2A7.5 7.5 0 1 1 20 11.5Z"],
  ["/mas", "Más", "M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"],
];
export default function Nav() {
  const p = usePathname(), ref = useRef<HTMLElement>(null), prev = useRef<number | null>(null), [anim, setAnim] = useState({ dx: 0, k: 0 });
  // Las secciones que no son pestaña (Rachas, Ajustes…) cuelgan de "Más"
  const cur = TABS.findIndex(([h]) => h === p) >= 0 ? TABS.findIndex(([h]) => h === p) : TABS.some(([h]) => h !== "/" && h !== "/mas" && p.startsWith(h)) ? TABS.findIndex(([h]) => p.startsWith(h) && h !== "/") : p === "/" ? 0 : 4;
  useEffect(() => { if (prev.current !== null && prev.current !== cur) setAnim((a) => ({ dx: (prev.current! - cur) * ((ref.current?.offsetWidth ?? 400) / 5), k: a.k + 1 })); prev.current = cur; }, [cur]);
  if (["/acceso", "/legal", "/bienvenida", "/eliminar-cuenta", "/onboarding"].includes(p) || p.startsWith("/r/")) return null; // pantallas previas a la app o públicas: sin barra de secciones
  return <nav ref={ref} className="tabs" data-refract="0.8" data-refract-bezel="14" aria-label="Secciones">
    <span key={anim.k} className={"bub" + (anim.k ? " slide" : "")} style={{ ["--i" as any]: cur, ["--dx" as any]: anim.dx + "px" }} aria-hidden />
    {TABS.map(([h, l, d], i) => <Link key={h} href={h} aria-current={i === cur ? "page" : undefined}><span className="pill"><svg width="24" height="24" viewBox="0 0 24 24" fill={i === cur ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg></span>{l}</Link>)}
  </nav>;
}
