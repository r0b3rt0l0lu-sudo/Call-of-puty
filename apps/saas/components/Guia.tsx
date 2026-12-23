"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { C, DIAS_LIGHT, cleanConfig, diaLight, guiaLight, isoDate, recomienda, ud, vencido, type Days } from "@midia/core";
import { irA } from "@midia/ui/components/Camino";
import { saveConfig, session } from "../lib/account";
import { vistas } from "../lib/vistas";
import PasoTotal from "./PasoTotal";

/** Guía de los tres primeros días: un solo paso a la vez, y cada día trae los suyos. */
export default function Guia({ days }: { days: Days }) {
  const hoy = isoDate(new Date()), [auto] = useState(() => recomienda(C, hoy)), [pasa, setPasa] = useState(auto), [vis, setVis] = useState<string[]>([]);
  useEffect(() => setVis(vistas()), []);
  const cierra = () => { setPasa(false); if (recomienda(C, hoy)) void (async () => { const s = await session(); if (s) await saveConfig(s.id, cleanConfig({ ...C, setup: { ...C.setup, aviso: hoy } })); })().catch(() => {}); };
  const D = diaLight(C, hoy), pasos = guiaLight(C, days, vis).filter((p) => p.dia <= D), p = pasos.find((x) => !x.ok), fin = D === DIAS_LIGHT;
  return <section className="panel gu" aria-labelledby="gu-t">
    <div className="gu-d"><span className="lb">{vencido(C, hoy) ? "Primeros días" : `Día ${D} de ${DIAS_LIGHT}`}</span>{pasos.map((x) => <i key={x.id} className={x.ok ? "on" : undefined} aria-hidden />)}<span className="sr">{pasos.filter((x) => x.ok).length} de {pasos.length} pasos hechos</span></div>
    <div><h2 className="ti" id="gu-t">{p ? ud(...p.t) : fin ? ud("Ya conoce lo esencial", "Ya conoces lo esencial") : "Listo por hoy"}</h2><p className="lb">{p ? p.d : fin ? "La versión total está preparada para cuando se quiera." : "Mañana se descubre otra parte."}</p></div>
    <div className="gu-b">{p?.href && (p.href.startsWith("/?") ? <a className="b b-tonal" href={p.href} onClick={(e) => irA(e, p.href!)}>{p.b}</a> : <Link className="b b-tonal" href={p.href}>{p.b}</Link>)}
      {!p && fin ? <button type="button" className="b b-tonal" onClick={() => setPasa(true)}>Pasar a la versión total</button> : <Link className="b b-text" href="/tutoriales">Ver la guía completa</Link>}</div>
    {pasa && <PasoTotal auto={auto} onClose={cierra} />}
  </section>;
}
