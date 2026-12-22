"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@midia/ui/lib/api";
import { supabase } from "@midia/ui/lib/store";

const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const key = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
/** Interruptor de avisos: tarde sin hábitos marcados y domingo para la revisión semanal. Oculto si el navegador o el servidor no lo admiten. */
export default function Recordatorios() {
  const [on, setOn] = useState(false), [ok, setOk] = useState(false), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  useEffect(() => {
    if (!KEY || !supabase || !("serviceWorker" in navigator) || !("PushManager" in window)) return; setOk(true);
    navigator.serviceWorker.ready.then((r) => r.pushManager.getSubscription()).then((s) => setOn(!!s && Notification.permission === "granted")).catch(() => {});
  }, []);
  if (!ok) return null;
  const toggle = async () => {
    setBusy(true); setMsg("");
    try {
      const reg = await navigator.serviceWorker.ready, cur = await reg.pushManager.getSubscription();
      if (cur) { await apiFetch("/api/push/subscribe", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ endpoint: cur.endpoint }) }); await cur.unsubscribe(); setOn(false); return; }
      if ((await Notification.requestPermission()) !== "granted") { setMsg("Los avisos están bloqueados en este navegador. Actívalos en los permisos del sitio."); return; }
      const s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key(KEY!) });
      const r = await apiFetch("/api/push/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sub: s.toJSON() }) });
      if (!r.ok) { await s.unsubscribe(); throw new Error("servidor " + r.status + ": " + ((await r.json().catch(() => ({}))).error ?? "")); } setOn(true);
    } catch (e) { setMsg("No se pudo cambiar el aviso (" + ((e as Error).message || (e as Error).name) + ")."); } finally { setBusy(false); }
  };
  return <><p className="lb" style={{ margin: "18px 4px 8px" }}>Avisos</p><div className="group">
    <button className="ar" onClick={toggle} disabled={busy} role="switch" aria-checked={on}><span className="label" style={{ flex: 1, textAlign: "left" }}>Recordatorios por la tarde y revisión del domingo</span><span className="lb">{on ? "Activados" : "Desactivados"}</span></button></div>
    {on && <div className="group"><button className="ar" disabled={busy} onClick={async () => { setBusy(true); setMsg(""); try { const r = await apiFetch("/api/push/test", { method: "POST" }); setMsg(r.ok ? "Enviado. Debería llegarte en unos segundos." : (await r.json().catch(() => ({}))).error ?? "No se pudo enviar."); } catch { setMsg("No se pudo enviar."); } finally { setBusy(false); } }}><span className="label" style={{ flex: 1, textAlign: "left" }}>Enviar aviso de prueba</span></button></div>}
    {msg && <p className="msg" role="alert">{msg}</p>}</>;
}
