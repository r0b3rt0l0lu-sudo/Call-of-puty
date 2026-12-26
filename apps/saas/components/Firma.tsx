"use client";
import { useRef, useState } from "react";
import { C, MAX_FIRMA, cleanConfig, isoDate } from "@midia/core";
import { saveConfig, session } from "../lib/account";

const W = 320, H = 150;
const Trazo = ({ d }: { d: string }) => <path d={d} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />;
/** Recuadro para firmar con el dedo o el ratón. Quien no pueda dibujar escribe su nombre (lo ofrece la pantalla que lo usa). */
export function Firmar({ v, onChange }: { v: string; onChange: (d: string) => void }) {
  const dibuja = useRef(false), ult = useRef([0, 0]), d = v.startsWith("t:") ? "" : v;
  const punto = (e: React.PointerEvent<SVGSVGElement>) => { const b = e.currentTarget.getBoundingClientRect(), n = (x: number, m: number) => Math.min(m, Math.max(0, Math.round(x))); return [n(((e.clientX - b.left) / b.width) * W, W), n(((e.clientY - b.top) / b.height) * H, H)]; };
  const suma = (l: "M" | "L", p: number[]) => { ult.current = p; const s = `${d}${l}${p[0]} ${p[1]}`; if (s.length <= MAX_FIRMA) onChange(s); };
  return <div className="fi"><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={d ? "Firma dibujada" : "Espacio para firmar"}
    onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); dibuja.current = true; suma("M", punto(e)); }}
    onPointerMove={(e) => { if (!dibuja.current) return; const p = punto(e); if (Math.hypot(p[0] - ult.current[0], p[1] - ult.current[1]) >= 3) suma("L", p); }}
    onPointerUp={() => { dibuja.current = false; }} onPointerCancel={() => { dibuja.current = false; }}>{d && <Trazo d={d} />}</svg>{!d && <span className="lb">Firme aquí con el dedo</span>}</div>;
}
export const FirmaVista = ({ v }: { v: string }) => v.startsWith("t:") ? <p className="fi-t">{v.slice(2)}</p> : <svg className="fi-v" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Firma"><Trazo d={v} /></svg>;
/** Firma completa: dibujada, o con el nombre para quien no pueda dibujar. */
export function FirmaCampo({ v, onChange }: { v: string; onChange: (v: string) => void }) {
  const [escribe, setEscribe] = useState(v.startsWith("t:"));
  return <>{escribe ? <label>Su nombre, como firma<input autoFocus value={v.slice(2)} maxLength={40} autoComplete="name" onChange={(e) => onChange("t:" + e.target.value)} /></label> : <Firmar v={v} onChange={onChange} />}
    <div className="gu-b">{!escribe && v && <button type="button" className="b b-text" onClick={() => onChange("")}>Borrar</button>}<button type="button" className="b b-text" onClick={() => { setEscribe(!escribe); onChange(escribe ? "" : "t:"); }}>{escribe ? "Prefiero dibujarla" : "Prefiero escribir mi nombre"}</button></div>
    <p className="lb">Es una firma simbólica, sin valor legal.</p></>;
}
export const firmaValida = (v: string) => (v.startsWith("t:") ? v.trim().length > 3 : v.length > 40 && v.length <= MAX_FIRMA);
/** Quien entró antes de que existiera el compromiso no tiene firma: la hace en Widgets o en Mi compromiso. */
export function PrimeraFirma({ alFirmar }: { alFirmar: () => void }) {
  const [v, setV] = useState(""), [texto, setTexto] = useState(""), [err, setErr] = useState(false), vale = !!texto.trim() && firmaValida(v);
  const guarda = async () => { setErr(false); try { const s = await session(); if (!s) throw 0; await saveConfig(s.id, cleanConfig({ ...C, compromiso: { texto: texto.trim(), firma: v, fecha: isoDate(new Date()) } })); alFirmar(); } catch { setErr(true); } };
  return <div className="wi-f"><label>Mi objetivo principal<textarea rows={2} maxLength={160} value={texto} onChange={(e) => setTexto(e.target.value)} /></label>
    <FirmaCampo v={v} onChange={setV} />
    <button type="button" className="b" disabled={!vale} onClick={guarda}>Firmar</button>{err && <p className="msg" role="alert">No se ha podido guardar la firma. Inténtelo de nuevo.</p>}</div>;
}
