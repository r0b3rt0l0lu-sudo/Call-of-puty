"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
// @ts-expect-error El proyecto no instala los tipos de react-dom y este es su único uso directo.
import { createPortal } from "react-dom";

type Campo = HTMLInputElement | HTMLTextAreaElement;
/** Donde se escribe texto. Fuera quedan contraseñas, correos, números y fechas. El mismo selector está en ritmia.css, que dibuja el micrófono. */
const CAMPO = ":is(textarea,input:not([type]),input[type=text]):not(:disabled,[autocomplete*=password])", ANCHO = 48;
const ERR: Record<string, string> = { "not-allowed": "No hay permiso para usar el micrófono. Se activa en los ajustes del navegador.", "audio-capture": "No se ha encontrado ningún micrófono.", "no-speech": "No se ha oído nada. Pulse otra vez y hable cerca del micrófono." };
const reconocedor = () => (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
/** Escribe como si lo hiciera el teclado, para que React y el guardado de cada pantalla se enteren. */
const escribe = (el: Campo, t: string) => {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value")!.set!.call(el, el.maxLength > 0 ? t.slice(0, el.maxLength) : t);
  el.dispatchEvent(new Event("input", { bubbles: true })); el.scrollTop = el.scrollHeight;
};
/** Dictado en todos los campos de texto, con el reconocimiento de voz del navegador. Una sola pieza por aplicación: se coloca sobre el campo en el que se está. Donde no existe (Firefox) no aparece nada. */
export default function Voz() {
  const caja = useRef<HTMLDivElement>(null), rec = useRef<any>(null), [el, setEl] = useState<Campo | null>(null), [oye, setOye] = useState(false), [err, setErr] = useState("");
  const para = () => { const r = rec.current; rec.current = null; if (r) { r.onresult = r.onerror = r.onend = null; r.abort(); } setOye(false); };
  const empieza = (c: Campo) => { // una frase cada vez: con `continuous`, Chrome en Android repite palabras
    para(); setErr(""); const r = new (reconocedor())(), antes = c.value.trim(), l = c.closest<HTMLElement>("[lang]")?.lang || "es"; r.lang = l === "es" ? "es-ES" : l; r.interimResults = true;
    r.onresult = (e: any) => { const t = Array.from(e.results as ArrayLike<any>, (x) => x[0].transcript).join("").trim(); if (t) escribe(c, antes ? `${antes} ${t}` : t[0].toUpperCase() + t.slice(1)); };
    r.onerror = (e: any) => { if (e.error !== "aborted") setErr(ERR[e.error.replace("service-", "")] ?? "No se ha podido escuchar. Compruebe la conexión o escríbalo."); };
    r.onend = () => { rec.current = null; setOye(false); };
    try { r.start(); rec.current = r; setOye(true); } catch { setErr("No se ha podido abrir el micrófono."); }
  };
  useEffect(() => {
    if (!reconocedor()) return;
    document.documentElement.dataset.voz = ""; let tocado: EventTarget | null = null;
    const baja = (e: PointerEvent) => { const c = e.target as Campo; tocado = null; if (!c.matches?.(CAMPO) || c === document.activeElement) return; const b = c.getBoundingClientRect(); if (e.clientX > b.right - ANCHO && e.clientY < b.top + ANCHO + 8) tocado = c; };
    const entra = (e: FocusEvent) => { const c = e.target as Campo; if (!c.matches(CAMPO)) return; setErr(""); setEl(c); if (tocado === c) empieza(c); tocado = null; }; // tocar el micrófono dibujado empieza a escuchar sin un segundo toque
    const sale = (e: FocusEvent) => { if (e.target === document.activeElement) return; para(); setEl(null); }; // el aviso de permiso quita el foco a la ventana, no al campo
    document.addEventListener("pointerdown", baja); document.addEventListener("focusin", entra); document.addEventListener("focusout", sale);
    return () => { para(); document.removeEventListener("pointerdown", baja); document.removeEventListener("focusin", entra); document.removeEventListener("focusout", sale); };
  }, []); // eslint-disable-line
  useLayoutEffect(() => {
    if (!el) return;
    const pon = () => { const c = caja.current; if (!el.isConnected || el.disabled) { para(); setEl(null); return; } if (!c) return; c.style.left = c.style.top = "0"; const o = c.getBoundingClientRect(), b = el.getBoundingClientRect(); c.style.left = b.right - ANCHO - o.left + "px"; c.style.top = b.top + (el.tagName === "TEXTAREA" ? 2 : (b.height - ANCHO) / 2) - o.top + "px"; };
    pon(); const ro = new ResizeObserver(pon); ro.observe(el); ro.observe(document.body); addEventListener("scroll", pon, true);
    return () => { ro.disconnect(); removeEventListener("scroll", pon, true); };
  }, [el]); // eslint-disable-line
  return el && createPortal(<div ref={caja} className="voz"><button type="button" className={"ib" + (oye ? " on" : "")} aria-label={oye ? "Detener el dictado" : "Dictar con la voz"} onPointerDown={(e) => e.preventDefault()} onClick={() => (oye ? rec.current?.stop() : empieza(el))}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3" /></svg></button>
    <span className={err ? "voz-e cristal" : "sr"} role="status">{err || (oye ? "Escuchando…" : "")}</span></div>, el.closest("dialog") ?? document.querySelector(".r2") ?? document.body);
}
