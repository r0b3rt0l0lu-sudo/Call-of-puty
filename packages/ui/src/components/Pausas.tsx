"use client";
import { useState } from "react";
import Ir from "./Ir";
import { C, fromIso, pausasDesde, ud, type Days, type EnPausa, type Pausa } from "@midia/core";
import { ponPausa, quitaPausa } from "../lib/pausa";

const fmt = (i: string) => fromIso(i).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
const nombres = (que: EnPausa) => (que === true ? "Todo" : que.map((k) => C.habits.find(([x]) => x === k)?.[1]).filter(Boolean).join(", ") || "Hábitos retirados");
export type Tramo = { a?: string; b?: string };
/** Al tocar un día: el primero, después el último y, con los dos puestos, se empieza de nuevo. */
export const siguienteTramo = (t: Tramo, iso: string): Tramo => (!t.a || t.b || iso < t.a ? { a: iso } : { a: t.a, b: iso });

/** Debajo del mes: poner días en pausa y ver o quitar las que hay. El tramo se elige tocando los días del calendario. */
export default function Pausas({ days, setDays, today, tramo, setTramo }: { days: Days; setDays: (d: Days) => void; today: string; tramo: Tramo | null; setTramo: (t: Tramo | null) => void }) {
  const [algunos, setAlgunos] = useState<string[] | null>(null), [busy, setBusy] = useState(false), [err, setErr] = useState(false), l = pausasDesde(days, today);
  const hace = async (f: () => Promise<Days>) => { setBusy(true); setErr(false); try { setDays(await f()); setTramo(null); setAlgunos(null); } catch { setErr(true); } setBusy(false); };
  const aviso = err && <p className="msg" role="alert">No se ha podido guardar. {ud("Inténtelo de nuevo.", "Inténtalo de nuevo.")}</p>;
  if (tramo) { const { a, b } = tramo, que: EnPausa = !algunos || algunos.length === C.habits.length ? true : algunos;
    return <section className="panel sec pz-f" aria-labelledby="pz-t"><h2 className="ti" id="pz-t">Días en pausa</h2>
      <p className="bd" role="status">{!a ? ud("Toque en el calendario el primer día.", "Toca en el calendario el primer día.") : !b ? `${fmt(a).replace(/^./, (x) => x.toUpperCase())}. ${ud("Toque el último día, o guarde solo este.", "Toca el último día, o guarda solo este.")}` : `Del ${fmt(a)} al ${fmt(b)}`}</p>
      <div className="add" role="group" aria-label="Qué se pone en pausa"><button type="button" aria-pressed={!algunos} onClick={() => setAlgunos(null)}>Todo</button><button type="button" aria-pressed={!!algunos} onClick={() => setAlgunos(algunos ?? [])}>Solo algunos hábitos</button></div>
      {algunos ? <><div className="add" role="group" aria-label="Hábitos en pausa">{C.habits.map(([k, t]) => { const on = algunos.includes(k); return <button key={k} type="button" aria-pressed={on} onClick={() => setAlgunos(on ? algunos.filter((x) => x !== k) : [...algunos, k])}>{t}</button>; })}</div>
        <p className="lb">Esos hábitos no bajarán la nota ni perderán la racha. Los demás siguen igual. Los objetivos se pausan en <Ir va={1} className="link" href="/semana">Objetivos de la semana</Ir>.</p></>
        : <p className="lb">Las rachas se conservan, esos días no entran en las medias y no se envían avisos.</p>}
      {aviso}<div className="gu-b"><button type="button" className="b b-fill" disabled={!a || busy || (!!algunos && !algunos.length)} aria-busy={busy} onClick={() => hace(() => ponPausa(days, a!, b ?? a!, que))}>Poner en pausa</button><button type="button" className="b b-text" onClick={() => { setTramo(null); setAlgunos(null); setErr(false); }}>Cancelar</button></div></section>; }
  const cual = (p: Pausa) => (p.desde === p.hasta ? fmt(p.desde) : `Del ${fmt(p.desde)} al ${fmt(p.hasta)}`).replace(/^./, (x) => x.toUpperCase());
  return <section className="pz-l" aria-label="Días en pausa">{l.length > 0 && <div className="group">{l.map((p) => <div key={p.desde} className="li pad"><div style={{ flex: 1 }}><p className="ti">{p.que === true ? "En pausa" : `En pausa: ${nombres(p.que)}`}</p><p className="lb">{cual(p)}</p></div>
      <button type="button" className="b b-text" disabled={busy} aria-label={`Quitar la pausa: ${cual(p)}`} onClick={() => hace(() => quitaPausa(days, p, today))}>Quitar</button></div>)}</div>}
    {aviso}<button type="button" className="b cristal" onClick={() => setTramo({})}>Poner días en pausa</button></section>;
}
