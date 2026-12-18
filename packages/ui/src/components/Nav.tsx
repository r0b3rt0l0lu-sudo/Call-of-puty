"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon3D from "./Icon3D";
const TABS = [["/", "Hoy", "hoy"], ["/semana", "Semana", "semana"], ["/calendario", "Calendario", "calendario"], ["/coach", "Coach", "coach"], ["/mas", "Más", "mas"]];
export default function Nav() {
  const p = usePathname();
  if (["/acceso", "/legal", "/bienvenida", "/eliminar-cuenta", "/onboarding"].includes(p)) return null; // pantallas previas a la app: sin barra de secciones
  return <nav className="tabs" aria-label="Secciones">{TABS.map(([h, l, i]) => <Link key={h} href={h} aria-current={p === h || (h === "/mas" && !TABS.some(([x]) => x !== "/" && x !== "/mas" && p.startsWith(x))  && p !== "/") ? "page" : undefined}><Icon3D name={i} size={30} />{l}</Link>)}</nav>;
}
