"use client";
import { C, conCrono, duracion, fromIso, isoDate, recuperado, ud } from "@midia/core";
import { Icono } from "@midia/ui/components/Bloqueo";
import { Fila } from "@midia/ui/components/Camino";
import { BLOQUEO, conBloqueo } from "@midia/ui/lib/barra";
import { useDays } from "@midia/ui/lib/useDays";
import { useBloqueo } from "../lib/puente";

/** En el cronómetro: qué se cierra mientras corre, o cómo activarlo. */
export function EnSesion() {
  const e = useBloqueo(); if (!e || !conBloqueo() || e.reels.estudio === undefined) return null;
  const l = [e.reels, e.apps].flatMap((x) => (x.estudio ? x.on : [])), apps = [...new Map(l.map((a) => [a.id, a])).values()];
  return <section className="group bq-hoy" aria-label="Bloqueo"><Fila href={BLOQUEO} o="candado" lv={apps.length ? 1 : 0.12} t={apps.length ? (e.sesion ? "Cerradas hasta que termine" : "Se cerrarán al empezar") : "Cerrar apps al estudiar"} d={apps.length ? <span className="bq-is" aria-label={apps.map((a) => a.n).join(", ")}>{apps.slice(0, 6).map((a) => <Icono key={a.id} a={a} />)}{apps.length > 6 && `y ${apps.length - 6} más`}</span> : ud("Elija cuáles en Bloqueo", "Elige cuáles en Bloqueo")} /></section>;
}

/** Cada semana: el tiempo en las apps elegidas junto al de estudio, y cuánto ha bajado. El recuento es de este móvil. */
export function TiempoRecuperado() {
  const e = useBloqueo(), { days, ready } = useDays(); if (!e?.historia || !ready || !conBloqueo()) return null;
  const hoy = isoDate(new Date()), r = recuperado(e.historia, days, hoy), tope = Math.max(60, ...r.semanas.flatMap((s) => [s.uso, s.est])), m = Math.round(Math.abs(r.min ?? 0)), dia = (i: string) => fromIso(i).toLocaleDateString("es-ES", { day: "numeric", month: "long" }), est = conCrono(C.features) || r.semanas.some((s) => s.est > 0);
  const barra = (c: string, n: number, que: string) => <div className="rc-b"><i className={c} style={{ width: `${(n / tope) * 100}%` }} /><span><span className="sr">{que}: </span>{duracion(n)}</span></div>;
  return <section className="panel" aria-labelledby="rc-t"><h2 id="rc-t">Tiempo recuperado</h2>
    {r.min == null ? <p className="bd">Ritmia ya está contando. {ud("Podrá comparar", "Podrás comparar")} semanas desde el {dia(r.desde)}.</p>
      : <><p className="rc-n">{m ? duracion(m) : "Igual"}</p><p className="bd">{m ? (r.min > 0 ? "menos" : "más") + " en las apps elegidas " : "tiempo en las apps elegidas "}{r.entera ? "la semana pasada que la anterior." : "esta semana, hasta ayer, que en los mismos días de la pasada."}</p></>}
    <p className="rc-l"><span><i className="rc-u" />Apps elegidas</span>{est && <span><i className="rc-e" />Estudio y trabajo</span>}</p>
    <ul className="rc">{[...r.semanas].reverse().map((s, i) => <li key={s.mon}><span className="lb">{i === 0 ? "Esta semana" : `Del ${dia(s.mon)}`}</span>{barra("rc-u", s.uso, "Apps elegidas")}{est && barra("rc-e", s.est, "Estudio y trabajo")}</li>)}</ul></section>;
}
