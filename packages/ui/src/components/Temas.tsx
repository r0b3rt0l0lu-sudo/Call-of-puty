"use client";
import { duracion, fromIso, temasDe, ud, type Exam, type Session, type Tema } from "@midia/core";
import { useState } from "react";
import { VALORA } from "../lib/texto";

/** Horas y última valoración de cada tema, por asignatura; primero, los que peor van. */
export default function Temas({ sessions, exams }: { sessions: Record<string, { list?: Session[] }>; exams: Record<string, Exam> }) {
  const [todo, setTodo] = useState(false), l = temasDe(sessions, exams); if (!l.length) return null;
  const ver = todo ? l : l.slice(0, 8), g = new Map<string, Tema[]>(); for (const t of ver) g.set(t.asig, [...(g.get(t.asig) ?? []), t]);
  const total = (a: string) => l.filter((t) => t.asig === a).reduce((s, t) => s + t.min, 0);
  return <section className="card" aria-labelledby="tm-t"><h2 id="tm-t">{ud("Cómo lleva cada tema", "Cómo llevas cada tema")}</h2><p className="sub">Primero, los que peor van.</p>
    {[...g].map(([a, ts]) => <div key={a}><h3>{a || "Sin asignatura"} <small>{duracion(total(a))}</small></h3><ul className="apt">{ts.map((t) => <li key={t.tema}><span><b>{t.tema}</b><small>{duracion(t.min)}{t.ult && `, última vez el ${fromIso(t.ult).toLocaleDateString("es-ES", { day: "numeric", month: "short" })}`}</small>{t.nota && <small>{t.nota}</small>}</span>
      <span className="lb">{t.color ? <><i className="tm-c" style={{ background: VALORA[t.color][1] }} aria-hidden /> {VALORA[t.color][0]}</> : "Sin valorar"}</span></li>)}</ul></div>)}
    {l.length > 8 && <button type="button" className="b b-text" aria-expanded={todo} onClick={() => setTodo(!todo)}>{todo ? "Ver menos" : `Ver los ${l.length} temas`}</button>}</section>;
}
