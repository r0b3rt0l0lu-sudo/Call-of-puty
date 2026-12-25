"use client";
import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { enLight, hayPermiso, setConfig } from "@midia/core";
import { enlace } from "@midia/ui/lib/store";
import { loadConfig, session } from "../lib/account";
import Mudanza from "./Mudanza";
import { vista } from "../lib/vistas";

const INFO = ["/legal", "/bienvenida", "/eliminar-cuenta"], PUBLIC = ["/acceso", ...INFO]; // informativas: las ve cualquiera, con o sin sesión, y salen ya escritas del servidor
/** Durante los primeros días apunta qué se ha abierto, para la guía. */
function Visita() { const p = usePathname().slice(1), q = useSearchParams().get("p"), v = p || q; useEffect(() => { if (v && enLight()) vista(v); }, [v]); return null; }
/** Puerta: sin sesión → /bienvenida desde la portada y /acceso desde el resto; sin permiso para guardar sus datos → /permiso (y Ajustes, para exportar o borrar); sin onboarding → /onboarding; con ambos carga la config del usuario ANTES de pintar nada. */
function Puerta({ children }: { children: React.ReactNode }) {
  const path = usePathname(), r = useRouter(), [ok, setOk] = useState(INFO.includes(path)), [bad, setBad] = useState(false);
  useEffect(() => { let off = false; (async () => {
    if (INFO.includes(path)) { setOk(true); return; }
    if (enlace === "nueva") { if (path === "/acceso") setOk(true); else r.replace("/acceso"); return; } // el enlace ya abre sesión: antes de entrar se pide la contraseña nueva
    const s = await session(); if (off) return;
    if (!s) { setOk(PUBLIC.includes(path)); if (!PUBLIC.includes(path)) r.replace(path === "/" && !enlace ? "/bienvenida" : "/acceso"); return; }
    const cfg = await loadConfig(s.id).catch(() => undefined); if (off) return;
    if (cfg === undefined) { setBad(true); return; }
    if (cfg) setConfig(cfg);
    if (!hayPermiso(cfg)) { const v = path === "/permiso" || path === "/ajustes"; if (!v) r.replace("/permiso"); setOk(v); return; }
    if (!cfg?.onboarded) { if (path !== "/onboarding") r.replace("/onboarding"); setOk(path === "/onboarding"); return; }
    if (path === "/acceso" || path === "/permiso") { r.replace("/"); return; } setOk(true);
  })(); return () => { off = true; }; }, [path, r]);
  return ok ? <>{children}<Suspense><Visita /></Suspense></> : bad ? <main><p role="alert">No se ha podido cargar la cuenta. Compruebe la conexión: la primera vez hace falta internet.</p><p><button className="b b-tonal" onClick={() => location.reload()}>Reintentar</button></p></main> : <main aria-busy="true"><p>Cargando…</p></main>;
}
/** Con NEXT_PUBLIC_MUDANZA (la dirección nueva), la dirección antigua solo enseña adónde ir. */
export default function AuthGate({ children }: { children: React.ReactNode }) {
  const path = usePathname(), a = process.env.NEXT_PUBLIC_MUDANZA; return a && !INFO.includes(path) ? <Mudanza a={a} /> : <Puerta>{children}</Puerta>;
}
