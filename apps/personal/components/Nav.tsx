"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const TABS = [["/", "Hoy", "☀️"], ["/semana", "Semana", "🗓️"], ["/calendario", "Calendario", "📅"], ["/rachas", "Rachas", "🔥"], ["/examenes", "Exámenes", "🎓"], ["/aleman", "Alemán", "🇩🇪"], ["/resumen", "Resumen", "📰"], ["/coach", "Coach", "🧠"], ["/ajustes", "Ajustes", "⚙️"]];
export default function Nav() {
  const p = usePathname();
  return <nav className="tabs" aria-label="Secciones">{TABS.map(([h, l, i]) => <Link key={h} href={h} aria-current={p === h ? "page" : undefined}><span aria-hidden>{i}</span>{l}</Link>)}</nav>;
}
