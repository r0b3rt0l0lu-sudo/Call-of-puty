"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ud } from "@midia/core";
import Cristal from "@midia/ui/components/Cristal";
import Objeto3D from "@midia/ui/components/Objeto3D";
import TUTORIALES from "../../lib/tutoriales.json";

type Tuto = (typeof TUTORIALES)[number];
// shortcut: lo visto se recuerda solo en este dispositivo; pasarlo a la cuenta si alguien lo echa en falta.
const K = "tutoriales", lee = (): string[] => { try { const v = JSON.parse(localStorage.getItem(K) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
const dura = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Un vídeo breve por sección. Se graban con e2e/tutoriales, que también escribe lib/tutoriales.json. */
export default function Tutoriales() {
  const [vistos, setVistos] = useState<string[]>([]), [ver, setVer] = useState<Tuto | null>(null), [mal, setMal] = useState(false), video = useRef<HTMLVideoElement>(null);
  useEffect(() => setVistos(lee()), []);
  const abre = (t: Tuto) => { setMal(false); setVer(t); };
  const visto = (id: string) => { const l = [...new Set([...lee(), id])]; setVistos(l); try { localStorage.setItem(K, JSON.stringify(l)); } catch { /* disco lleno: solo se pierde la marca */ } };
  const sig = ver && TUTORIALES[TUTORIALES.indexOf(ver) + 1];
  return <main><header className="dh"><Link className="ib" href="/mas" aria-label="Volver a Más"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M19 12H5M11 6l-6 6 6 6" /></svg></Link><h1 className="hl" style={{ flex: 1 }}>Tutoriales</h1></header>
    <p className="bd cr-i">{ud("Un vídeo de menos de un minuto por sección. Toque el que necesite.", "Un vídeo de menos de un minuto por sección. Toca el que necesites.")}</p>
    <ul className="hgrid cr-o tu">{TUTORIALES.map((t) => { const on = vistos.includes(t.id); return <li key={t.id} className={"hcell" + (on ? " on" : "")}>
      <button type="button" className="hobj" aria-haspopup="dialog" onClick={() => abre(t)}><Objeto3D kind={t.o} level={on ? 1 : 0.22} size={92} inv={on} /><span><b>{t.t}</b><small>{dura(t.seg)}{on ? ", visto" : ""}</small></span></button></li>; })}</ul>
    {ver && <Cristal label={ver.t} onClose={() => setVer(null)}>
      <h2 className="hl">{ver.t}</h2>
      <video key={ver.id} ref={video} className="tu-v" src={`/tutoriales/${ver.id}.mp4`} poster={`/tutoriales/${ver.id}.jpg`} controls autoPlay playsInline preload="metadata" aria-label={`Vídeo: ${ver.t}`} onEnded={() => visto(ver.id)} onError={() => setMal(true)} />
      {mal && <p className="msg" role="alert">No se ha podido cargar el vídeo. {ud("Compruebe la conexión; debajo tiene el texto completo.", "Comprueba la conexión; debajo tienes el texto completo.")}</p>}
      <Link className="b b-fill" href={ver.ruta}>Abrir esta sección</Link>
      {sig && <button type="button" className="b b-tonal" onClick={() => { abre(sig); video.current?.closest("div")?.scrollTo(0, 0); }}>Siguiente: {sig.t}</button>}
      <details open={mal || undefined}><summary>Leer el texto</summary>{ver.texto.map((l) => <p key={l} className="bd">{l}</p>)}</details>
    </Cristal>}
  </main>;
}
