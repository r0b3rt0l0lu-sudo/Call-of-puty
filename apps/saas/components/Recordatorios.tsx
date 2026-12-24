"use client";
import { useEffect, useState } from "react";
import { HORAS_AVISO, OPCIONES_AVISO, limpiaHoras, type Horas } from "@midia/core";
import { apiFetch } from "@midia/ui/lib/api";
import { supabase } from "@midia/ui/lib/store";

const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const key = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const T: Record<keyof Horas, string> = { manana: "Por la mañana, lo previsto para hoy", tarde: "Por la tarde, si no hay hábitos marcados", domingo: "El domingo, la revisión semanal" };
const LS = "avisos"; // horas elegidas en este móvil
const leidas = (): Horas => { try { const x = localStorage.getItem(LS); return x ? limpiaHoras(JSON.parse(x)) : HORAS_AVISO.siempre; } catch { return HORAS_AVISO.siempre; } };
const guarda = async (s: PushSubscription, horas: Horas) => {
  const r = await apiFetch("/api/push/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sub: s.toJSON(), horas, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }) });
  if (!r.ok) throw new Error("servidor " + r.status + ": " + ((await r.json().catch(() => ({}))).error ?? "")); try { localStorage.setItem(LS, JSON.stringify(horas)); } catch {}
};
/** Interruptor de avisos y hora de cada uno. Oculto si el navegador o el servidor no lo admiten. */
export default function Recordatorios() {
  const [on, setOn] = useState(false), [ok, setOk] = useState(false), [busy, setBusy] = useState(false), [msg, setMsg] = useState(""), [h, setH] = useState<Horas>({});
  useEffect(() => {
    if (!KEY || !supabase || !("serviceWorker" in navigator) || !("PushManager" in window)) return; setOk(true); setH(leidas());
    navigator.serviceWorker.ready.then((r) => r.pushManager.getSubscription()).then((s) => setOn(!!s && Notification.permission === "granted")).catch(() => {});
  }, []);
  if (!ok) return null;
  const toggle = async () => {
    setBusy(true); setMsg("");
    try {
      const reg = await navigator.serviceWorker.ready, cur = await reg.pushManager.getSubscription();
      if (cur) { await apiFetch("/api/push/subscribe", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ endpoint: cur.endpoint }) }); await cur.unsubscribe(); setOn(false); return; }
      if ((await Notification.requestPermission()) !== "granted") { setMsg("Los avisos están bloqueados en este navegador. Se activan en los permisos del sitio."); return; }
      const s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key(KEY!) });
      try { await guarda(s, HORAS_AVISO.nuevas); } catch (e) { await s.unsubscribe(); throw e; } setH(HORAS_AVISO.nuevas); setOn(true);
    } catch (e) { setMsg("No se pudo cambiar el aviso (" + ((e as Error).message || (e as Error).name) + ")."); } finally { setBusy(false); }
  };
  const cambia = async (k: keyof Horas, v: string) => {
    const antes = h, n = { ...h, [k]: v ? +v : undefined }; setH(n); setBusy(true); setMsg("");
    try { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (!s) throw new Error("los avisos están apagados"); await guarda(s, n); }
    catch (e) { setH(antes); setMsg("No se pudo cambiar la hora (" + (e as Error).message + ")."); } finally { setBusy(false); }
  };
  return <><p className="lb">Avisos</p><div className="group">
    <button className="ar" onClick={toggle} disabled={busy} role="switch" aria-checked={on}><span className="label" style={{ flex: 1, textAlign: "left" }}>Recibir avisos en este dispositivo</span><span className={"sw" + (on ? " on" : "")} style={{ ["--p" as string]: on ? 1 : 0 }} aria-hidden><i /></span></button>
    {on && (Object.keys(T) as (keyof Horas)[]).map((k) => <label key={k} className="ar"><span className="ar-t"><b>{T[k]}</b></span>
      <select value={h[k] ?? ""} disabled={busy} onChange={(e) => cambia(k, e.target.value)} style={{ width: "auto", flex: "none" }}><option value="">No avisar</option>{OPCIONES_AVISO[k].map((n) => <option key={n} value={n}>{n}:00</option>)}</select></label>)}</div>
    {msg && <p className="msg" role="alert">{msg}</p>}</>;
}
