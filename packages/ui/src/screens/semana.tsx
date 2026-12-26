"use client";
import Cabecera from "../components/Cabecera";
import { useEffect, useState } from "react";
import { activosDe, cuentaDia, REVIEW_MODES, type Rev, habitIds, questionIds, notaOf, C, addDays, aCats, copyGoals, rutinarios, fromIso, isoDate, mondayOf, weekNota, weekRank, type WGoal, type Week } from "@midia/core";
import { Volver } from "../components/Camino";
import Depositos from "../components/Depositos";
import Goals from "../components/Goals";
import Link from "next/link";
import PlanHoy from "../components/PlanHoy";
import { sinEmoji } from "../lib/texto";
import { useAncho } from "../lib/ancho";
import { useDays } from "../lib/useDays";
import { loadCol, patchDoc } from "../lib/store";

const meta = () => C.meta ?? 8;
const f = (n: number | null) => (n == null ? "–" : n.toLocaleString("es-ES", { maximumFractionDigits: 1 }));
const DN = ["L", "M", "X", "J", "V", "S", "D"];
/** Nota de la semana (depósitos que se llenan hasta la nota, con la meta y día a día), como en el diseño. */
export function Dias({ days, mon, today }: { days: Record<string, any>; mon: string; today: string }) {
  const rows = Array.from({ length: 7 }, (_, i) => { const d = addDays(mon, i), x = cuentaDia(days[d]) ? days[d] : undefined; return { d, i, x, n: x ? notaOf(x, habitIds, questionIds) : null }; }), ok = rows.filter((r) => r.n != null) as (typeof rows[number] & { n: number })[];
  const prevN = Array.from({ length: 7 }, (_, i) => days[addDays(mon, i - 7)]).filter(cuentaDia).map((x) => notaOf(x, habitIds, questionIds));
  const avg = ok.length ? Math.round((ok.reduce((a, r) => a + r.n, 0) / ok.length) * 10) / 10 : null, pavg = prevN.length ? prevN.reduce((a, n) => a + n, 0) / prevN.length : null;
  const lo = ok.length > 1 ? Math.min(...ok.map((r) => r.n)) : null, hi = Math.max(0, ...ok.map((r) => r.n));
  return <>
    <section className="sm-top"><span className="num3d">{f(avg)}</span>
      <div><p className="lb">{ok.length ? `Media de ${ok.length} ${ok.length === 1 ? "día" : "días"}` : "Sin días con datos"}</p>
        {avg != null && pavg != null && <span className={"chip " + (avg >= pavg ? "ok" : "warn")}>{f(Math.abs(Math.round((avg - pavg) * 10) / 10))} {avg >= pavg ? "más" : "menos"} que la anterior</span>}</div></section>
    <section className="panel sm-chart"><Depositos meta={meta()} label={`Nota por día. ${rows.map((r) => `${DN[r.i]}: ${f(r.n)}`).join(", ")}`} dias={rows.map((r) => ({ l: DN[r.i], n: r.n, t: f(r.n), hoy: r.d === today }))} /></section>
    {ok.length > 0 && <Plegado>
    <div className="group">{ok.map((r) => { const hb = habitIds.filter((k) => r.x?.habits?.[k]).length, t = r.x?.tasks ?? []; return <div key={r.d} className="li pad">
      <div style={{ flex: 1 }}><p className="ti">{fromIso(r.d).toLocaleDateString("es-ES", { weekday: "long", day: "numeric" }).replace(/^./, (c) => c.toUpperCase())}
        {r.n != null && r.n === lo && r.n !== hi && <span className="chip warn" style={{ marginLeft: 8 }}>Más bajo</span>}{r.n != null && r.n === hi && ok.length > 1 && <span className="chip ok" style={{ marginLeft: 8 }}>Mejor</span>}{r.d === today && <span className="chip" style={{ marginLeft: 8 }}>Hoy</span>}</p>
        <p className="lb">{hb} de {activosDe(r.x, habitIds).length} hábitos{t.length > 0 && `, ${t.filter((z: any) => z.done).length} de ${t.length} tareas`}</p></div>
      <b className="hl" style={{ fontSize: 24 }}>{f(r.n)}</b></div>; })}</div></Plegado>}
  </>;
}
/** En el móvil el detalle empieza cerrado. */
const Plegado = ({ children }: { children: React.ReactNode }) => <details className="mas" open={useAncho()}><summary>Ver día a día</summary>{children}</details>;

/** Objetivos de la semana, dentro de Progreso. */
export default function Semana() {
  const today = isoDate(new Date()), [mon, setMon] = useState(mondayOf(today));
  const [weeks, setWeeks] = useState<Record<string, Week>>({}), [ready, setReady] = useState(false), [err, setErr] = useState("");
  useEffect(() => { loadCol("weeks").then(setWeeks).catch(() => setErr("No se pudieron cargar las semanas.")).finally(() => setReady(true)); }, []);
  const { days, setDays } = useDays(), [exams, setExams] = useState<Record<string, any>>({}), [reto, setReto] = useState<string>();
  useEffect(() => { loadCol("exams").then(setExams).catch(() => {}); loadCol("commweek").then((c) => setReto(c[addDays(mondayOf(today), -7)]?.reto)).catch(() => {}); }, []);
  const w = weeks[mon] ?? {}, past = mon < mondayOf(today), locked = past;
  // Por campo: solo se escribe la ruta que cambia (los rutinarios, o los disruptivos).
  const save = (next: Week, path: string[], value: unknown) => { setWeeks((p) => ({ ...p, [mon]: next })); patchDoc("weeks", mon, path, value).then(() => setErr(""), () => setErr("No se pudo guardar.")); };
  const rut = rutinarios(w), setRut = (l: WGoal[]) => { const cats = aCats(l); save({ ...w, cats }, ["cats"], cats); };
  const prevMon = addDays(mon, -7), nota = weekNota(w), end = addDays(mon, 6);
  const sunday = new Date().getDay() === 0 && mon === mondayOf(today);
  if (!ready) return <main aria-busy="true"><p>Cargando…</p></main>;
  const copyPrev = () => { const p = weeks[prevMon]; if (!p) return; setRut(copyGoals(rut, rutinarios(p))); };
  const fmt = (i: string) => fromIso(i).toLocaleDateString("es-ES", { day: "numeric", month: "long" });
  return <main>
    <Cabecera><Volver href="/progreso" a="Progreso" /><div className="dh-t"><h1 className="hl">Objetivos</h1><p className="lb">{fromIso(mon).getDate()} – {fmt(end)}</p></div>
      <button className="ib" onClick={() => setMon(prevMon)} aria-label="Semana anterior"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m15 5-7 7 7 7" /></svg></button>
      <button className="ib" onClick={() => setMon(addDays(mon, 7))} aria-label="Semana siguiente"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 5 7 7-7 7" /></svg></button></Cabecera>
    <h2 className={nota == null ? "sr" : "ti cl-h"} style={{ flexWrap: "wrap" }}>Nota de la semana {nota != null && <span className="chip pri">{f(nota)} · {sinEmoji(weekRank(nota))}</span>}</h2>
    {sunday && <p className="msg">Es domingo: buen momento para preparar los objetivos de la semana siguiente. <Link href="/calendario?p=revision" className="link">Hacer la revisión semanal</Link> · <button className="link" onClick={() => setMon(addDays(mon, 7))}>Preparar la semana del {fmt(addDays(mon, 7))}</button></p>}
    {locked && <p className="lock">Semana pasada: solo lectura</p>}
    <div className="dos"><div><section className="card"><h2>Objetivos rutinarios</h2>
      <p className="sub">Lo que conviene mantener cada semana.</p>
      <Goals title="rutinarios" list={rut} locked={locked} onChange={setRut} />
      {!locked && rutinarios(weeks[prevMon]).length > 0 && <button type="button" className="b b-text cr-b" onClick={copyPrev}>Copiar de la semana anterior</button>}</section>
    <section className="card"><h2>Objetivos disruptivos</h2>
      <p className="sub">Hasta cinco metas de crecimiento, fuera de la rutina habitual.</p>
      <Goals title="disruptivos" list={w.big ?? []} locked={locked} onChange={(g) => save({ ...w, big: g.slice(0, 5) }, ["big"], g.slice(0, 5))} /></section>
    </div><div>{REVIEW_MODES.map(([k, l]) => (w.rev as Rev | undefined)?.[k]?.length ? <section key={k} className="card"><h2>De la revisión · {l}</h2>
      <Goals title={l} list={(w.rev as Rev)[k]!} locked={locked} onChange={(g) => save({ ...w, rev: { ...(w.rev as Rev), [k]: g } }, ["rev"], { ...(w.rev as Rev), [k]: g })} /></section> : null)}
    {mon === mondayOf(today) && <PlanHoy days={days} setDays={setDays} weeks={weeks} reto={reto} exams={exams} />}</div></div>
    <p className="status" role="status">{err}</p>
  </main>;
}
