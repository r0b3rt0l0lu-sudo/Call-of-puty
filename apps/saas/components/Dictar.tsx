"use client";
import { useEffect, useRef, useState } from "react";

const ERR: Record<string, string> = { "not-allowed": "No hay permiso para usar el micrófono. Se activa en los ajustes del navegador.", "audio-capture": "No se ha encontrado ningún micrófono.", "no-speech": "No se ha oído nada. Pulse otra vez y hable cerca del teléfono." };
/** Dictado con el reconocimiento de voz del navegador: lo dicho se añade a lo que ya hubiera escrito. Donde no existe (Firefox) no se muestra y queda el teclado. */
export default function Dictar({ v, onChange }: { v: string; onChange: (t: string) => void }) {
  const rec = useRef<any>(null), [oye, setOye] = useState(false), [err, setErr] = useState(""), SR = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
  useEffect(() => () => { if (rec.current) { rec.current.onresult = null; rec.current.abort(); } }, []);
  if (!SR) return null;
  const empieza = () => { // una frase cada vez: con `continuous`, Chrome en Android repite palabras
    const r = (rec.current = new SR()), antes = v.trim(); r.lang = "es-ES"; r.interimResults = true; setErr("");
    r.onresult = (e: any) => { const t = Array.from(e.results as ArrayLike<any>, (x) => x[0].transcript).join("").trim(); if (t) onChange(antes ? `${antes} ${t}` : t[0].toUpperCase() + t.slice(1)); };
    r.onerror = (e: any) => { if (e.error !== "aborted") setErr(ERR[e.error.replace("service-", "")] ?? "No se ha podido escuchar. Compruebe la conexión o escríbalo."); };
    r.onend = () => { rec.current = null; setOye(false); };
    try { r.start(); setOye(true); } catch { rec.current = null; setErr("No se ha podido abrir el micrófono."); }
  };
  return <div className="voz"><button type="button" className={"b " + (oye ? "b-fill" : "b-tonal")} aria-pressed={oye} onClick={() => (oye ? rec.current?.stop() : empieza())}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3" /></svg>{oye ? "Detener" : "Decirlo con la voz"}</button>
    <span className={err ? "msg" : "lb"} role="status">{err || (oye ? "Escuchando…" : "")}</span></div>;
}
