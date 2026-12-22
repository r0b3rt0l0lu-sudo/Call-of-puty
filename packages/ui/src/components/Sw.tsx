"use client";
import { useEffect, useState } from "react";
import { mode } from "../lib/store";

/** Registra el service worker y muestra una marca mínima mientras no hay conexión. */
export default function Sw() {
  useEffect(() => {
    if (!window.isSecureContext || !("serviceWorker" in navigator)) return;
    // La primera visita carga los archivos antes de que el service worker mande: se guardan a mano para que la app abra sin conexión desde la segunda apertura.
    let t: ReturnType<typeof setInterval>;
    navigator.serviceWorker.register("/sw.js").then(() => navigator.serviceWorker.ready).then(async (reg) => {
      const warm = () => reg.active?.postMessage("warm"); warm(); t = setInterval(warm, 3_600_000); // al abrir y cada hora mientras esté abierta
      (reg as any).periodicSync?.register("midia-warm", { minInterval: 3_600_000 }).catch(() => {}); // con la app cerrada, solo Chrome instalado
      const urls = performance.getEntriesByType("resource").map((r) => r.name).filter((u) => u.startsWith(location.origin + "/_next/static/")), c = await caches.open("midia-v1");
      await Promise.all(urls.map((u) => c.match(u).then(async (m) => { if (!m) await c.add(u); })));
    }).catch(() => {});
    return () => clearInterval(t);
  }, []);
  const [on, setOn] = useState(true);
  useEffect(() => {
    const u = () => setOn(navigator.onLine); u();
    ["online", "offline"].forEach((e) => window.addEventListener(e, u));
    return () => ["online", "offline"].forEach((e) => window.removeEventListener(e, u));
  }, []);
  if (mode !== "supabase" || on) return null;
  return <p role="status" style={{ position: "fixed", top: 6, left: "50%", transform: "translateX(-50%)", zIndex: 50, margin: 0, padding: "2px 12px", borderRadius: 99, background: "#00182A", color: "#fff", font: "500 12px/20px system-ui, sans-serif", pointerEvents: "none" }}>Sin conexión</p>;
}
