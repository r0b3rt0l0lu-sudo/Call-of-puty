"use client";
import { apiFetch } from "../lib/api";
import { useEffect, useRef, useState } from "react";
import { ud, C, hayPermisoIA, questionIds, coachData, isoDate, mondayOf, pendingRev, rutinarios, type Rev, type Week } from "@midia/core";
import Link from "next/link";
import { Volver, enBarra } from "../components/Camino";
import { coachEnCrecimiento } from "../lib/barra";
import { flecha } from "../components/Mes";
import Objeto3D from "../components/Objeto3D";
import { useDays } from "../lib/useDays";
import { loadCol, putDoc } from "../lib/store";

type Msg = { role: "user" | "assistant"; content: string };
const IDEAS = ["¿Qué hábito me cuesta más?", "Planificar mi mañana", "Analizar mi semana"];
export default function Coach() {
  const { days, ready } = useDays(); const [msgs, setMsgs] = useState<Msg[]>([]), [at, setAt] = useState(""), [txt, setTxt] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { loadCol("coach").then((c) => { if (c.chat?.msgs) { setMsgs(c.chat.msgs); setAt(c.chat.at); } else if (c.latest) { setMsgs([{ role: "assistant", content: c.latest.text }]); setAt(c.latest.at); } }).catch(() => {}); }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, busy]);
  const send = async (t: string) => {
    t = t.trim(); if (!t || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: t.slice(0, 800) }]; setMsgs(next); setTxt(""); setBusy(true); setErr("");
    try {
      const mon = mondayOf(isoDate(new Date())), wk = (await loadCol("weeks").catch(() => ({}) as Record<string, Week>))[mon] as Week | undefined;
      const data = coachData(days, isoDate(new Date()), C.habits, questionIds, { rutinarios: rutinarios(wk).filter((g) => !g.done).map((g) => g.text), objetivos_revision: pendingRev(wk?.rev as Rev), disruptivos: (wk?.big ?? []).filter((g) => !g.done).map((g) => g.text) });
      const r = await apiFetch("/api/ai/coach", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data, messages: next }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error ?? "Error de la IA.");
      const all: Msg[] = [...next, { role: "assistant" as const, content: j.text }].slice(-30), now = new Date().toISOString(); setMsgs(all); setAt(now); await putDoc("coach", "chat", { msgs: all, at: now });
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return <main className="co">
    <header className="dh" style={{ gap: 12 }}>{!enBarra("/coach") && <Volver {...(coachEnCrecimiento() ? { href: "/crecimiento", a: "Crecimiento" } : { href: "/mas", a: "Más" })} />}<Objeto3D kind="bocadillo" level={1} size={52} /><div className="dh-t"><h1 className="hl">Coach</h1><p className="lb">{ud("Es una IA. Consulta sus hábitos y sus últimos 7 días y puede equivocarse", "Es una IA. Lee tus hábitos y tus últimos 7 días y puede equivocarse")}</p></div>
      {msgs.length > 0 && <button className="ib" aria-label="Nueva conversación" onClick={() => { setMsgs([]); putDoc("coach", "chat", { msgs: [], at: "" }).catch(() => {}); }}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg></button>}</header>
    <div className="co-m" aria-live="polite">
      {at && <p className="lb" style={{ textAlign: "center" }}>{new Date(at).toLocaleString("es-ES", { weekday: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p>}
      {!msgs.length && <div className="msg ai">{ud("Le doy la bienvenida. Puedo revisar sus últimos siete días y proponerle los siguientes pasos. ¿En qué puedo ayudarle?", "Hola. Puedo mirar tus últimos 7 días y decirte qué hacer. Pregúntame lo que quieras.")}</div>}
      {msgs.map((m, i) => <div key={i} className={"msg " + (m.role === "user" ? "me" : "ai")} style={{ whiteSpace: "pre-wrap" }}>{m.content}</div>)}
      {busy && <div className="msg ai"><span className="dots"><i /><i /><i /></span></div>}
      {err && <div className="msg ai" role="alert">{err}</div>}
      <div ref={end} />
    </div>
    {C.onboarded && !hayPermisoIA() && <Link className="ar co-q" href="/ajustes#privacidad"><span className="ar-t"><b>{ud("Falta su permiso para usar la IA", "Falta tu permiso para usar la IA")}</b><span className="lb">Se activa en Ajustes, en Privacidad. Hasta entonces no se envía nada.</span></span>{flecha("m9 5 7 7-7 7")}</Link>}
    {C.onboarded && hayPermisoIA() && Object.keys(C.ai?.perfil ?? {}).length < 2 && /* la ocupación puede venir del perfil elegido al entrar */ <Link className="ar co-q" href="/personalizar?p=coach"><span className="ar-t"><b>Doce preguntas de un toque</b><span className="lb">{ud("Con sus respuestas, el Coach dejará de darle consejos genéricos.", "Con tus respuestas, el Coach dejará de darte consejos genéricos.")}</span></span>{flecha("m9 5 7 7-7 7")}</Link>}
    {!msgs.length && <div className="co-c">{IDEAS.map((i) => <button key={i} className="b b-out" disabled={busy || !ready} onClick={() => send(i)}>{i}</button>)}</div>}
    <form className="co-f" onSubmit={(e) => { e.preventDefault(); send(txt); }}><input className="field" value={txt} onChange={(e) => setTxt(e.target.value)} maxLength={800} placeholder={ud("Escriba al Coach", "Escribe al coach")} aria-label="Mensaje para el coach" disabled={busy || !ready} />
      <button type="submit" className="ib b-fill" style={{ width: 52, height: 52 }} disabled={busy || !txt.trim()} aria-label="Enviar"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M3 20.5 21 12 3 3.5l2.5 7.7L14 12l-8.5.8z" /></svg></button></form>
  </main>;
}
