"use client";
import { useEffect, useState } from "react";
type Ev = { t: string; start: string; end: string; allDay: boolean };
const MSG: Record<string, string> = { not_configured: "Google Calendar no está configurado en el servidor.", needs_auth: "Conecta tu Google Calendar para ver el horario.", needs_reauth: "Hay que volver a conectar Google Calendar." };
export default function Horario({ date }: { date: string }) {
  const [ev, setEv] = useState<Ev[]>([]), [msg, setMsg] = useState(""), [now, setNow] = useState(Date.now());
  const load = () => fetch(`/api/gcal/events?date=${date}&tz=${Intl.DateTimeFormat().resolvedOptions().timeZone}`).then(async (r) => { const j = await r.json(); if (!r.ok || j.error) { setMsg(MSG[j.error] ?? j.error ?? "No se pudo cargar el horario."); setEv([]); return; } setMsg("");
    const d0 = +new Date(date + "T00:00"), d1 = d0 + 864e5; setEv((j.events as Ev[]).filter((e) => +new Date(e.end) > d0 && +new Date(e.start) < d1 && (!e.allDay || +new Date(e.start + "T00:00") < d1))); }).catch(() => setMsg("No se pudo cargar el horario."));
  useEffect(() => { load(); const i = setInterval(() => { load(); setNow(Date.now()); }, 600_000); return () => clearInterval(i); }, [date]);
  const hm = (s: string) => new Date(s).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  if (msg === MSG.not_configured) return null; // sin Google configurado la tarjeta no aparece
  return <section className="card" aria-labelledby="ho-t"><h2 id="ho-t">🗓️ Horario</h2>
    {msg ? <p className="sub">{msg} {msg === MSG.needs_auth || msg === MSG.needs_reauth ? <a href="/api/gcal/auth">Conectar</a> : null}</p>
      : ev.length ? <ul>{ev.map((e, i) => { const cur = !e.allDay && +new Date(e.start) <= now && now < +new Date(e.end), past = !e.allDay && +new Date(e.end) < now;
        return <li key={i} style={{ padding: "4px 14px", opacity: past ? 0.5 : 1, fontWeight: cur ? 700 : 400 }}>{e.allDay ? "Todo el día" : `${hm(e.start)}–${hm(e.end)}`} · {e.t}{cur && " · ahora"}</li>; })}</ul> : <p className="empty">Sin eventos.</p>}</section>;
}
