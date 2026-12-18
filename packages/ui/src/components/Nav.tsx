"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const TABS = [["/", "Hoy", "☀️"], ["/semana", "Semana", "🗓️"], ["/calendario", "Calendario", "📅"], ["/coach", "Coach", "🧠"], ["/mas", "Más", "☰"]];
export default function Nav() {
  const p = usePathname();
  if (["/acceso", "/legal", "/bienvenida", "/eliminar-cuenta", "/onboarding"].includes(p)) return null; // pantallas previas a la app: sin barra de secciones
  return <nav className="tabs" aria-label="Secciones">{TABS.map(([h, l, i]) => <Link key={h} href={h} aria-current={p === h || (h === "/mas" && !TABS.some(([x]) => x !== "/" && x !== "/mas" && p.startsWith(x))  && p !== "/") ? "page" : undefined}><span aria-hidden>{i}</span>{l}</Link>)}</nav>;
}
