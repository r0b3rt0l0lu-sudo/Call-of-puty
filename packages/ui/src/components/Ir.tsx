"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
const espera = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** Enlace a otra pantalla que se desliza en el sentido del camino: 1 al entrar, -1 al volver (View Transitions; sin soporte, cambia al momento). */
export default function Ir({ va, href, ...x }: Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick"> & { va: 1 | -1; href: string }) {
  const r = useRouter();
  return <Link {...x} href={href} onClick={(e) => {
    const d = document as Document & { startViewTransition?: (f: () => Promise<void>) => unknown }, raiz = document.documentElement, aqui = () => location.pathname + location.search;
    if (e.metaKey || e.ctrlKey || e.shiftKey || href === aqui() || !d.startViewTransition || raiz.dataset.rm === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault(); raiz.style.setProperty("--ir", String(va));
    // Se espera a que la pantalla nueva esté pintada (como mucho 0,6 s: la vista queda congelada mientras tanto)
    d.startViewTransition(async () => { r.push(href); for (let t = 0; t < 30 && (aqui() !== href || document.querySelector("main[aria-busy=true]")); t++) await espera(20); });
  }} />;
}
