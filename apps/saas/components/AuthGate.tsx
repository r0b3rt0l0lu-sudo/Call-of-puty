"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { setConfig } from "@midia/core";
import { loadConfig, session } from "../lib/account";

const PUBLIC = ["/acceso", "/legal", "/bienvenida", "/eliminar-cuenta"];
/** Puerta: sin sesión → /acceso; sin onboarding → /onboarding; con ambos carga la config del usuario ANTES de pintar nada. */
export default function AuthGate({ children }: { children: React.ReactNode }) {
  const path = usePathname(), r = useRouter(), [ok, setOk] = useState(false), [bad, setBad] = useState(false);
  useEffect(() => { let off = false; (async () => {
    if (path === "/legal" || path === "/bienvenida" || path === "/eliminar-cuenta" || path.startsWith("/r/")) { setOk(true); return; } // informativas: las ve cualquiera, con o sin sesión
    const s = await session(); if (off) return;
    if (!s) { setOk(PUBLIC.includes(path)); if (!PUBLIC.includes(path)) r.replace("/acceso"); return; }
    const cfg = await loadConfig(s.id).catch(() => undefined); if (off) return;
    if (cfg === undefined) { setBad(true); return; }
    if (!cfg?.onboarded) { if (path !== "/onboarding") r.replace("/onboarding"); setOk(path === "/onboarding"); return; }
    setConfig(cfg); if (path === "/acceso") { r.replace("/"); return; } setOk(true);
  })(); return () => { off = true; }; }, [path, r]);
  return ok ? <>{children}</> : bad ? <main><p role="alert">No se pudo cargar tu cuenta. Comprueba la conexión: la primera vez hace falta internet.</p><p><button className="b b-tonal" onClick={() => location.reload()}>Reintentar</button></p></main> : <main aria-busy="true"><p>Cargando…</p></main>;
}
