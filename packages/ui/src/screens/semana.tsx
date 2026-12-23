"use client";
import { useEffect, useState } from "react";
import { REVIEW_MODES, type Rev, C, addDays, aCats, copyGoals, rutinarios, fromIso, isoDate, mondayOf, weekNota, weekRank, type WGoal, type Week } from "@midia/core";
import { Volver } from "../components/Camino";
import Goals from "../components/Goals";
import Link from "next/link";
import PlanHoy from "../components/PlanHoy";
import EstudioSemana from "../components/EstudioSemana";
import { sinEmoji } from "../lib/texto";
import { useDays } from "../lib/useDays";
import { loadCol, patchDoc } from "../lib/store";

const f = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 1 });

/** Objetivos de una semana y lo que ayuda a cumplirlos. Se abre desde Progreso, donde está la gráfica. */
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
    <header className="dh"><Volver href="/progreso" a="Progreso" /><div className="dh-t"><h1 className="hl">Objetivos</h1><p className="lb">Semana del {fromIso(mon).getDate()} al {fmt(end)}</p></div>
      <button className="ib" onClick={() => setMon(prevMon)} aria-label="Semana anterior"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m15 5-7 7 7 7" /></svg></button>
      <button className="ib" onClick={() => setMon(addDays(mon, 7))} aria-label="Semana siguiente"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 5 7 7-7 7" /></svg></button></header>
    {nota != null && <p><span className="chip pri">{f(nota)} · {sinEmoji(weekRank(nota))}</span></p>}
    {sunday && <p className="msg">Es domingo: buen momento para preparar los objetivos de la semana siguiente. <Link href="/calendario?p=revision" className="link">Hacer la revisión semanal</Link> · <button className="link" onClick={() => setMon(addDays(mon, 7))}>Preparar la semana del {fmt(addDays(mon, 7))}</button></p>}
    {locked && <p className="lock">Semana pasada: solo lectura</p>}
    <section className="card"><h2>Objetivos rutinarios</h2>
      <p className="sub">Lo que conviene mantener cada semana.</p>
      <Goals title="rutinarios" list={rut} locked={locked} onChange={setRut} />
      {!locked && rutinarios(weeks[prevMon]).length > 0 && <button type="button" className="b b-text" onClick={copyPrev}>Copiar de la semana anterior</button>}</section>
    <section className="card"><h2>Objetivos disruptivos</h2>
      <p className="sub">Hasta cinco metas de crecimiento, fuera de la rutina habitual.</p>
      <Goals title="disruptivos" list={w.big ?? []} locked={locked} onChange={(g) => save({ ...w, big: g.slice(0, 5) }, ["big"], g.slice(0, 5))} /></section>
    {REVIEW_MODES.map(([k, l]) => (w.rev as Rev | undefined)?.[k]?.length ? <section key={k} className="card"><h2>De la revisión · {l}</h2>
      <Goals title={l} list={(w.rev as Rev)[k]!} locked={locked} onChange={(g) => save({ ...w, rev: { ...(w.rev as Rev), [k]: g } }, ["rev"], { ...(w.rev as Rev), [k]: g })} /></section> : null)}
    {mon === mondayOf(today) && <PlanHoy days={days} setDays={setDays} weeks={weeks} reto={reto} exams={exams} />}
    {C.features?.examenes !== false && <EstudioSemana exams={exams} />}
    <p className="status" role="status">{err}</p>
  </main>;
}
