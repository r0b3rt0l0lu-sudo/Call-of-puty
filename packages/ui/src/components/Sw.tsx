"use client";
import { useEffect, useState } from "react";
import { mode, pending } from "../lib/store";

/** Registra el service worker y avisa cuando no hay conexión o quedan cambios por enviar. */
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
  const [on, setOn] = useState(true), [n, setN] = useState(0);
  useEffect(() => {
    const u = () => { setOn(navigator.onLine); setN(pending()); }; u();
    ["online", "offline", "midia-queue"].forEach((e) => window.addEventListener(e, u));
    return () => ["online", "offline", "midia-queue"].forEach((e) => window.removeEventListener(e, u));
  }, []);
  if (mode !== "supabase" || (on && !n)) return null;
  return <p className="msg" role="status" style={{ position: "fixed", top: 8, left: 8, right: 8, zIndex: 50, margin: 0, textAlign: "center" }}>
    {on ? `Enviando ${n} ${n === 1 ? "cambio" : "cambios"}…` : `Sin conexión${n ? ` · ${n} ${n === 1 ? "cambio" : "cambios"} por enviar` : ""}. Tus cambios se guardan en el móvil.`}</p>;
}
