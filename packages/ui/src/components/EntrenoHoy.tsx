"use client";
import Link from "next/link";
import { C, SUAVES, actividad, addDays, detalleDe, entrenosDe, fromIso, hm, mondayOf, ud, type Day } from "@midia/core";
import AlCalendario from "./AlCalendario";
import Objeto3D from "./Objeto3D";

/** El entreno de un día: marcarlo, cambiarlo solo ese día y ver la semana. El plan se edita en Personalizar. */
export default function EntrenoHoy({ date, d, dis, hecho, marca, cambia }: { date: string; d: Day; dis: boolean; hecho: (id: string) => boolean; marca: (id: string) => void; cambia: (id: string | null) => void }) {
  const hoy = entrenosDe(C, date, d), plan = entrenosDe(C, date), otro = !!d.entreno, mon = mondayOf(date);
  const cap = (s: string) => s.replace(/^./, (x) => x.toUpperCase()), ops = [...(C.entrenos ?? []).map((e) => e.dep), ...SUAVES.map(([k]) => k)];
  return <><div className="hgrid" role="group" aria-label="Entreno del día">{hoy.map((x) => { const on = hecho(x.id), de = detalleDe(x); return <div key={x.id} className={"hcell" + (on ? " on" : "")}>
      <button type="button" className="hobj" disabled={dis} aria-pressed={on} aria-label={[x.t, de].filter(Boolean).join(", ")} onClick={() => marca(x.id)}><Objeto3D kind={x.o} level={on ? 1 : 0} size={hoy.length > 1 ? 124 : 168} inv={on} /><b>{x.t}</b>{de && <small>{de}</small>}</button>
      <span className={"sw" + (on ? " on" : "")} style={{ ["--p" as string]: on ? 1 : 0 }} aria-hidden><i /></span></div>; })}</div>
    {!dis && <section className="card"><details className="mas"><summary>{otro ? "Cambiado solo este día" : "Cambiar solo este día"}</summary>
      <p className="sub">{ud("Elija otra actividad. El plan de la semana sigue igual.", "Elige otra actividad. El plan de la semana sigue igual.")}</p>
      <div className="add" role="group" aria-label="Actividad de este día">{ops.map((id) => <button key={id} type="button" aria-pressed={hoy.some((x) => x.id === id)} onClick={() => cambia(plan.length === 1 && plan[0].id === id ? null : id)}>{actividad(id)!.t}</button>)}</div>
      {otro && <p><button type="button" className="b b-text" onClick={() => cambia(null)}>Volver a lo previsto</button></p>}</details></section>}
    <div className="hp-h et-s"><h2 className="ti">Plan de la semana</h2><Link className="b b-text" href="/personalizar?p=entrenos">Editar</Link></div>
    <ul className="group">{Array.from({ length: 7 }, (_, i) => addDays(mon, i)).map((iso) => { const l = entrenosDe(C, iso); return <li key={iso} className={"et-d" + (iso === date ? " on" : "")} aria-current={iso === date ? "date" : undefined}>
      <span>{cap(fromIso(iso).toLocaleDateString("es-ES", { weekday: "long" }))}</span><span>{l.map((x) => <span key={x.id} className={x.suave ? "lb" : undefined}>{x.suave ? x.t : [x.t, x.foco?.toLowerCase()].filter(Boolean).join(", ")}{x.de != null && <small>{hm(x.de)} a {hm(x.a!)}</small>}</span>)}</span></li>; })}</ul>
    {!!C.entrenos?.length && <p className="add"><AlCalendario /></p>}</>;
}
