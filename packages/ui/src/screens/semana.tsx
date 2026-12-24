"use client";
import { useEffect, useMemo, useState } from "react";
import { enLight, ud, REVIEW_MODES, type Rev, habitIds, questionIds, notaOf, C, addDays, aCats, copyGoals, rutinarios, patronFlojo, fromIso, isoDate, mondayOf, weekNota, weekRank, type WGoal, type Week } from "@midia/core";
import { Volver } from "../components/Camino";
import Goals from "../components/Goals";
import Link from "next/link";
import PlanHoy from "../components/PlanHoy";
import EstudioSemana from "../components/EstudioSemana";
import { sinEmoji } from "../lib/texto";
import { useDays } from "../lib/useDays";
import { loadCol, patchDoc } from "../lib/store";

const meta = () => C.meta ?? 8;
const f = (n: number | null) => (n == null ? "–" : n.toLocaleString("es-ES", { maximumFractionDigits: 1 }));
const DN = ["L", "M", "X", "J", "V", "S", "D"];
const DIAS_PL = ["domingos", "lunes", "martes", "miércoles", "jueves", "viernes", "sábados"];
const labelOf = (id: string) => C.habits.find(([k]) => k === id)?.[1] ?? id;
/** Nota de la semana (depósitos que se llenan hasta la nota, con la meta y día a día), como en el diseño. */
export function Dias({ days, mon, today }: { days: Record<string, any>; mon: string; today: string }) {
  const rows = Array.from({ length: 7 }, (_, i) => { const d = addDays(mon, i), x = days[d]; return { d, i, x, n: x ? notaOf(x, habitIds, questionIds) : null }; }), ok = rows.filter((r) => r.n != null) as (typeof rows[number] & { n: number })[];
  const prevN = Array.from({ length: 7 }, (_, i) => days[addDays(mon, i - 7)]).filter(Boolean).map((x) => notaOf(x, habitIds, questionIds));
  const avg = ok.length ? Math.round((ok.reduce((a, r) => a + r.n, 0) / ok.length) * 10) / 10 : null, pavg = prevN.length ? prevN.reduce((a, n) => a + n, 0) / prevN.length : null;
  const lo = ok.length > 1 ? Math.min(...ok.map((r) => r.n)) : null, hi = Math.max(0, ...ok.map((r) => r.n)), H = 170, TOP = 8, BW = 36;
  return <>
    <section className="sm-top"><span className="num3d">{f(avg)}</span>
      <div><p className="lb">{ok.length ? `Media de ${ok.length} ${ok.length === 1 ? "día" : "días"}` : "Sin días con datos"}</p>
        {avg != null && pavg != null && <span className={"chip " + (avg >= pavg ? "ok" : "warn")}>{f(Math.abs(Math.round((avg - pavg) * 10) / 10))} {avg >= pavg ? "más" : "menos"} que la anterior</span>}</div></section>
    <section className="panel sm-chart"><svg viewBox={`0 0 320 ${H + TOP + 26}`} role="img" aria-label={`Nota por día. ${rows.map((r) => `${DN[r.i]}: ${f(r.n)}`).join(", ")}`} style={{ width: "100%" }}>
      <clipPath id="tq">{rows.map((r) => <rect key={r.i} x={5 + r.i * 45.6} y={TOP} width={BW} height={H} rx={BW / 2} />)}</clipPath>
      <g clipPath="url(#tq)">{rows.map((r) => { const x = 5 + r.i * 45.6, h = H * (r.n ?? 0) / 10; return <g key={r.d}><rect x={x} y={TOP} width={BW} height={H} fill="var(--s-high)" />
        {r.n != null && <rect x={x} y={TOP + H - h} width={BW} height={h} fill={r.d === today ? "var(--on)" : "var(--pri)"} />}</g>; })}</g>
      <line x1="0" x2="320" y1={TOP + H - H * meta() / 10} y2={TOP + H - H * meta() / 10} stroke="var(--on)" strokeWidth="1.5" strokeDasharray="2 4" />
      {rows.map((r) => { const x = 5 + r.i * 45.6 + BW / 2, y = TOP + H - H * (r.n ?? 0) / 10; return <g key={r.d} textAnchor="middle" fontSize="13" fontWeight="700">
        {r.n != null && <text x={x} y={r.n >= 2 ? y + 24 : y - 7} fill={r.n >= 2 ? (r.d === today ? "var(--s-high)" : "var(--on-pri)") : "var(--on)"}>{f(r.n)}</text>}
        <text x={x} y={TOP + H + 20} fill={r.d === today ? "var(--on)" : "var(--on-var)"}>{DN[r.i]}</text></g>; })}
    </svg><p className="lb" style={{ textAlign: "center" }}>La línea marca la meta: {f(meta())}</p></section>
    {ok.length > 0 && <Plegado>
    <div className="group">{ok.map((r) => { const hb = habitIds.filter((k) => r.x?.habits?.[k]).length, t = r.x?.tasks ?? []; return <div key={r.d} className="li pad">
      <div style={{ flex: 1 }}><p className="ti">{fromIso(r.d).toLocaleDateString("es-ES", { weekday: "long", day: "numeric" }).replace(/^./, (c) => c.toUpperCase())}
        {r.n != null && r.n === lo && r.n !== hi && <span className="chip warn" style={{ marginLeft: 8 }}>Más bajo</span>}{r.n != null && r.n === hi && ok.length > 1 && <span className="chip ok" style={{ marginLeft: 8 }}>Mejor</span>}{r.d === today && <span className="chip" style={{ marginLeft: 8 }}>Hoy</span>}</p>
        <p className="lb">{hb} de {habitIds.length} hábitos{t.length > 0 && `, ${t.filter((z: any) => z.done).length} de ${t.length} tareas`}</p></div>
      <b className="hl" style={{ fontSize: 24 }}>{f(r.n)}</b></div>; })}</div></Plegado>}
  </>;
}
/** En la disposición sencilla el detalle empieza cerrado. */
const Plegado = ({ children }: { children: React.ReactNode }) => enLight() ? <details className="mas"><summary>Ver día a día</summary>{children}</details> : <><h2 className="ti">Día a día</h2>{children}</>;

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
  const pat = useMemo(() => patronFlojo(days as any, today, habitIds), [days, today]);
  const prevMon = addDays(mon, -7), nota = weekNota(w), end = addDays(mon, 6);
  const sunday = new Date().getDay() === 0 && mon === mondayOf(today);
  if (!ready) return <main aria-busy="true"><p>Cargando…</p></main>;
  const copyPrev = () => { const p = weeks[prevMon]; if (!p) return; setRut(copyGoals(rut, rutinarios(p))); };
  const fmt = (i: string) => fromIso(i).toLocaleDateString("es-ES", { day: "numeric", month: "long" });
  const L = enLight();
  return <main>
    <header className="dh">{L && <Volver href="/progreso" a="Progreso" />}<div className="dh-t"><h1 className="hl">{L ? "Objetivos de la semana" : "Semana"}</h1><p className="lb">{fromIso(mon).getDate()} – {fmt(end)}</p></div>
      <button className="ib" onClick={() => setMon(prevMon)} aria-label="Semana anterior"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m15 5-7 7 7 7" /></svg></button>
      <button className="ib" onClick={() => setMon(addDays(mon, 7))} aria-label="Semana siguiente"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 5 7 7-7 7" /></svg></button></header>
    {!L && pat && <section className="panel sec" aria-label="Patrón detectado"><p className="lb">Patrón de las últimas 8 semanas</p><p className="ti">Los {DIAS_PL[pat.dow]} suele fallar «{labelOf(pat.id)}»: {pat.miss} de {pat.total} veces sin hacer.</p><p className="lb">{ud("Pruebe a adelantarlo al día anterior o a reducir la meta ese día. Un hábito pequeño que se cumple vale más que uno exigente que se abandona.", "Prueba a ponerlo el día antes o a bajar la meta ese día. Mejor un hábito pequeño que cumples que uno entero que se cae.")}</p></section>}
    {!L && <Dias days={days as any} mon={mon} today={today} />}
    <h2 className={L && nota == null ? "sr" : "ti"}>{L ? "Nota de la semana" : "Objetivos de la semana"} {nota != null && <span className="chip pri" style={{ marginLeft: 6 }}>{f(nota)} · {sinEmoji(weekRank(nota))}</span>}</h2>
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
