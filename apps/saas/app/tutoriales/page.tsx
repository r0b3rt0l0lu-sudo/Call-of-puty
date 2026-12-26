"use client";
import Cabecera from "@midia/ui/components/Cabecera";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Volver } from "@midia/ui/components/Camino";
import { C, DIAS_LIGHT, diaLight, enLight, guiaLight, isoDate, ud } from "@midia/core";
import Cristal from "@midia/ui/components/Cristal";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { flecha } from "@midia/ui/components/Mes";
import { useDays } from "@midia/ui/lib/useDays";
import PasoTotal from "../../components/PasoTotal";
import { BLOQUEO, conBloqueo } from "@midia/ui/lib/barra";
import { vistas } from "../../lib/vistas";
import TUTORIALES from "../../lib/tutoriales.json";

type Tuto = (typeof TUTORIALES)[number];
// shortcut: lo visto se recuerda solo en este dispositivo; pasarlo a la cuenta si alguien lo echa en falta.
const K = "tutoriales", lee = (): string[] => { try { const v = JSON.parse(localStorage.getItem(K) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
const dura = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Los tres primeros días, con todos sus pasos, y la puerta a la versión total. */
function Primeros() {
  const { days } = useDays(), [pasa, setPasa] = useState(false), [vis, setVis] = useState<string[]>([]), D = diaLight(C, isoDate(new Date())), pasos = guiaLight(C, days, vis);
  useEffect(() => setVis(vistas()), []);
  return <>{Array.from({ length: DIAS_LIGHT }, (_, i) => i + 1).map((n) => <section key={n} aria-labelledby={"dl-" + n}><h2 className="ti ya-r" id={"dl-" + n}>Día {n}{n === D && <span className="lb"> Hoy</span>}</h2>
    <div className="group">{pasos.filter((p) => p.dia === n).map((p) => <Link key={p.id} className="ar" href={p.href ?? "/"}><span className="ar-t"><b>{ud(...p.t)}</b><span className="lb">{p.ok ? "Hecho" : p.d}</span></span>{flecha(p.ok ? "M5 12.5l4.5 4.5L19 7.5" : "m9 5 7 7-7 7")}</Link>)}</div></section>)}
    <section className="panel sec"><h2 className="ti">Versión total</h2><p className="lb" style={{ margin: "4px 0 12px" }}>{ud("Si siente que ya está preparado, puede pasar sin esperar a los tres días.", "Si sientes que ya estás preparado, puedes pasar sin esperar a los tres días.")}</p><button type="button" className="b b-tonal" onClick={() => setPasa(true)}>Pasar a la versión total</button></section>
    {pasa && <PasoTotal onClose={() => setPasa(false)} />}<h2 className="ti ya-r">Vídeos</h2></>;
}
/** Un vídeo breve por sección. Se graban con e2e/tutoriales, que también escribe lib/tutoriales.json. */
export default function Tutoriales() {
  const [vistos, setVistos] = useState<string[]>([]), [ver, setVer] = useState<Tuto | null>(null), [mal, setMal] = useState(false), video = useRef<HTMLVideoElement>(null);
  const lista = TUTORIALES.filter((t) => conBloqueo() || t.ruta !== BLOQUEO); // Bloqueo solo está en la app de Android, pasados los primeros días
  useEffect(() => setVistos(lee()), []);
  const abre = (t: Tuto) => { setMal(false); setVer(t); };
  const visto = (id: string) => { const l = [...new Set([...lee(), id])]; setVistos(l); try { localStorage.setItem(K, JSON.stringify(l)); } catch { /* disco lleno: solo se pierde la marca */ } };
  const ruta = ver && (conBloqueo() && ver.ruta !== BLOQUEO ? "android/" : "") + ver.id; // en Android la barra es otra y cada vídeo tiene su versión
  const sig = ver && lista[lista.indexOf(ver) + 1];
  return <main><Cabecera><Volver href="/mas" a="Más" /><h1 className="hl" style={{ flex: 1 }}>Tutoriales</h1></Cabecera>
    {enLight() && <Primeros />}
    <p className="bd cr-i">{enLight() && "Muestran la versión total. "}{ud("Un vídeo de menos de un minuto por sección. Toque el que necesite.", "Un vídeo de menos de un minuto por sección. Toca el que necesites.")}</p>
    <ul className="hgrid cr-o tu">{lista.map((t) => { const on = vistos.includes(t.id); return <li key={t.id} className={"hcell" + (on ? " on" : "")}>
      <button type="button" className="hobj" aria-haspopup="dialog" onClick={() => abre(t)}><Objeto3D kind={t.o} level={on ? 1 : 0.22} size={92} inv={on} /><span><b>{t.t}</b><small>{dura(t.seg)}{on ? ", visto" : ""}</small></span></button></li>; })}</ul>
    {ver && <Cristal label={ver.t} onClose={() => setVer(null)}>
      <h2 className="hl">{ver.t}</h2>
      <video key={ver.id} ref={video} className="tu-v" src={`/tutoriales/${ruta}.mp4`} poster={`/tutoriales/${ruta}.jpg`} controls autoPlay playsInline preload="metadata" aria-label={`Vídeo: ${ver.t}`} onEnded={() => visto(ver.id)} onError={() => setMal(true)} />
      {mal && <p className="msg" role="alert">No se ha podido cargar el vídeo. {ud("Compruebe la conexión; debajo tiene el texto completo.", "Comprueba la conexión; debajo tienes el texto completo.")}</p>}
      <Link className="b b-fill" href={ver.ruta}>Abrir esta sección</Link>
      {sig && <button type="button" className="b b-tonal" onClick={() => { abre(sig); video.current?.closest("div")?.scrollTo(0, 0); }}>Siguiente: {sig.t}</button>}
      <details open={mal || undefined}><summary>Leer el texto</summary>{ver.texto.map((l) => <p key={l} className="bd">{l}</p>)}</details>
    </Cristal>}
  </main>;
}
