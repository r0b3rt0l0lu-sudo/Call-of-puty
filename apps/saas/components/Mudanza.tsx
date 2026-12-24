"use client";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@midia/ui/lib/api";
import { flush } from "@midia/ui/lib/store";
import { loadConfig, session } from "../lib/account";

const pendiente = () => (localStorage.getItem("midia:q") ?? "[]") !== "[]" || !!localStorage.getItem("midia:cfgp");
/** Dirección antigua: sube lo que quedara sin guardar en este móvil, apaga aquí los avisos (para no recibirlos dos veces) y lleva a la nueva. */
export default function Mudanza({ a }: { a: string }) {
  const [e, setE] = useState<"va" | "listo" | "falta">("va");
  const sube = useCallback(async () => {
    setE("va"); const s = await session().catch(() => null); if (s) { await loadConfig(s.id).catch(() => {}); await flush().catch(() => {}); }
    if (pendiente()) { setE("falta"); return; } setE("listo");
    try { const p = await (await navigator.serviceWorker?.getRegistration())?.pushManager.getSubscription(); if (p) { await apiFetch("/api/push/subscribe", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ endpoint: p.endpoint }) }); await p.unsubscribe(); } } catch { /* sin avisos que apagar */ }
  }, []);
  useEffect(() => { sube(); window.addEventListener("online", sube); return () => window.removeEventListener("online", sube); }, [sube]);
  return <main><h1>Ritmia tiene una dirección nueva</h1>
    <p>Sus registros ya están allí. Entre como siempre: con el mismo correo y la misma contraseña, o con Google.</p>
    <div role="status">{e === "va" ? <p>Comprobando que no quede nada sin guardar en este dispositivo…</p> : e === "falta" ? <p>Quedan cambios sin guardar en este dispositivo. Conéctese a internet y no borre la aplicación todavía.</p> : <p>Todo está guardado.</p>}</div>
    {e === "falta" ? <button className="b b-tonal" onClick={sube}>Reintentar</button> : e === "listo" && <><p><a className="b b-fill" href={a}>Abrir la nueva Ritmia</a></p>
      <ol><li>Instálela otra vez en la pantalla de inicio.</li><li>Active de nuevo los avisos en Ajustes.</li><li>Borre la aplicación antigua.</li></ol></>}</main>;
}
