"use client";
import { useEffect, useMemo, useState } from "react";
import { catIds, habitIds, questionIds, notaOf, C, addDays, catNota, copyGoals, patronFlojo, fromIso, isoDate, mondayOf, weekNota, weekRank, type WGoal, type Week } from "@midia/core";
import PlanHoy from "../components/PlanHoy";
import EstudioSemana from "../components/EstudioSemana";
import { useDays } from "../lib/useDays";
import { loadCol, patchDoc } from "../lib/store";

const CATS = catIds, META = 8;
const f = (n: number | null) => (n == null ? "–" : n.toLocaleString("es-ES", { maximumFractionDigits: 1 }));
const DN = ["L", "M", "X", "J", "V", "S", "D"];
const DIAS_PL = ["domingos", "lunes", "martes", "miércoles", "jueves", "viernes", "sábados"];
const labelOf = (id: string) => C.habits.find(([k]) => k === id)?.[1] ?? id;
/** Nota de la semana (barras 3D con meta y día a día), como en el diseño. */
function Dias({ days, mon, today }: { days: Record<string, any>; mon: string; today: string }) {
  const rows = Array.from({ length: 7 }, (_, i) => { const d = addDays(mon, i), x = days[d]; return { d, i, x, n: x ? notaOf(x, habitIds, questionIds) : null }; }), ok = rows.filter((r) => r.n != null) as (typeof rows[number] & { n: number })[];
  const prevN = Array.from({ length: 7 }, (_, i) => days[addDays(mon, i - 7)]).filter(Boolean).map((x) => notaOf(x, habitIds, questionIds));
  const avg = ok.length ? Math.round((ok.reduce((a, r) => a + r.n, 0) / ok.length) * 10) / 10 : null, pavg = prevN.length ? prevN.reduce((a, n) => a + n, 0) / prevN.length : null;
  const lo = ok.length > 1 ? Math.min(...ok.map((r) => r.n)) : null, hi = Math.max(0, ...ok.map((r) => r.n)), H = 150, TOP = 24, BW = 28, dx = 6;
  return <>
    <section className="sm-top"><div className="sm-n"><span className="num3d" style={{ fontSize: 88 }}>{f(avg)}</span></div>
      <div><p className="lb">{ok.length ? `Media de ${ok.length} ${ok.length === 1 ? "día" : "días"}` : "Sin días con datos"}</p>
        {avg != null && pavg != null && <span className={"chip " + (avg >= pavg ? "ok" : "warn")}>{avg >= pavg ? "↑" : "↓"} {f(Math.abs(Math.round((avg - pavg) * 10) / 10))} respecto a la anterior</span>}</div></section>
    <section className="panel sm-chart"><svg viewBox={`0 0 320 ${H + TOP + 26}`} role="img" aria-label={`Nota por día. ${rows.map((r) => `${DN[r.i]}: ${f(r.n)}`).join(", ")}`} style={{ width: "100%" }}>
      <defs><linearGradient id="wf" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#00A3D9" /><stop offset="1" stopColor="#006F99" /></linearGradient><linearGradient id="wl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#9EEBFF" /><stop offset="1" stopColor="#3FD6FF" /></linearGradient></defs>
      <line x1="0" x2="320" y1={TOP + H - H * META / 10} y2={TOP + H - H * META / 10} stroke="currentColor" strokeDasharray="3 4" opacity=".45" /><text x="318" y={TOP + H - H * META / 10 - 5} textAnchor="end" fontSize="11" fill="currentColor" opacity=".8">Meta {f(META)}</text>
      {rows.map((r) => { const x = 14 + r.i * 43, today_ = r.d === today, h = r.n == null ? 0 : Math.max(6, H * r.n / 10), y = TOP + H - h; const light = today_; return <g key={r.d}>
        {r.n == null ? <rect x={x} y={TOP + H - 34} width={BW} height="34" rx="6" fill="none" stroke="currentColor" strokeDasharray="3 3" opacity=".5" /> : <>
          <polygon points={`${x + BW},${y} ${x + BW + dx},${y - 4} ${x + BW + dx},${TOP + H - 4} ${x + BW},${TOP + H}`} fill={light ? "#3FD6FF" : "#003E5C"} />
          <polygon points={`${x},${y} ${x + dx},${y - 4} ${x + BW + dx},${y - 4} ${x + BW},${y}`} fill="url(#wl)" />
          <rect x={x} y={y} width={BW} height={h} fill={light ? "url(#wl)" : "url(#wf)"} />
          <text x={x + BW / 2 + 2} y={y - 9} textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">{f(r.n)}</text></>}
        <text x={x + BW / 2 + 2} y={TOP + H + 18} textAnchor="middle" fontSize="12" fill="currentColor">{DN[r.i]}</text></g>; })}
    </svg></section>
    <h2 className="ti" style={{ margin: "18px 4px 8px" }}>Día a día</h2>
    <div className="group">{rows.map((r) => { const hb = habitIds.filter((k) => r.x?.habits?.[k]).length, t = r.x?.tasks ?? []; return <div key={r.d} className="li pad sm-r">
      <div style={{ flex: 1 }}><p className="ti" style={{ font: "600 15px/20px var(--font-rf),Roboto,sans-serif" }}>{fromIso(r.d).toLocaleDateString("es-ES", { weekday: "long", day: "numeric" }).replace(/^./, (c) => c.toUpperCase())}
        {r.n != null && r.n === lo && r.n !== hi && <span className="chip warn" style={{ marginLeft: 8 }}>Más flojo</span>}{r.n != null && r.n === hi && ok.length > 1 && <span className="chip ok" style={{ marginLeft: 8 }}>Mejor</span>}{r.d === today && <span className="chip" style={{ marginLeft: 8 }}>Hoy</span>}</p>
        <p className="lb">{r.x ? `Hábitos ${hb}/${habitIds.length} · Tareas ${t.filter((z: any) => z.done).length}/${t.length}` : "Sin datos"}</p></div>
      <b className="hl" style={{ fontSize: 24 }}>{f(r.n)}</b></div>; })}</div>
  </>;
}

function Goals({ title, list, locked, onChange }: { title: string; list: WGoal[]; locked: boolean; onChange: (l: WGoal[]) => void }) {
  const [t, setT] = useState("");
  return <div>
    <ul>{list.map((g, i) => <li key={i}><label className="row"><input type="checkbox" checked={!!g.done} disabled={locked} onChange={(e) => onChange(list.map((x, j) => (j === i ? { ...x, done: e.target.checked } : x)))} />
      <span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="label">{g.text}</span>
      {!locked && <button type="button" className="del" aria-label={`Borrar ${g.text}`} onClick={(e) => { e.preventDefault(); onChange(list.filter((_, j) => j !== i)); }}>×</button>}</label></li>)}</ul>
    {!locked && <form className="add" onSubmit={(e) => { e.preventDefault(); const v = t.trim(); if (v) { onChange([...list, { text: v.slice(0, 140), done: false }]); setT(""); } }}>
      <input value={t} onChange={(e) => setT(e.target.value)} maxLength={140} placeholder="Añadir objetivo" aria-label={`Nuevo objetivo: ${title}`} /><button type="submit">Añadir</button></form>}
  </div>;
}

export default function Semana() {
  const today = isoDate(new Date()), [mon, setMon] = useState(mondayOf(today));
  const [weeks, setWeeks] = useState<Record<string, Week>>({}), [ready, setReady] = useState(false), [err, setErr] = useState("");
  useEffect(() => { loadCol("weeks").then(setWeeks).catch(() => setErr("No se pudieron cargar las semanas.")).finally(() => setReady(true)); }, []);
  const { days, setDays } = useDays(), [exams, setExams] = useState<Record<string, any>>({}), [reto, setReto] = useState<string>();
  useEffect(() => { loadCol("exams").then(setExams).catch(() => {}); loadCol("commweek").then((c) => setReto(c[addDays(mondayOf(today), -7)]?.reto)).catch(() => {}); }, []);
  const w = weeks[mon] ?? {}, past = mon < mondayOf(today), locked = past;
  // Por campo: solo se escribe la ruta que cambia (una categoría, o los disruptivos).
  const save = (next: Week, path: string[], value: unknown) => { setWeeks((p) => ({ ...p, [mon]: next })); patchDoc("weeks", mon, path, value).then(() => setErr(""), () => setErr("No se pudo guardar.")); };
  const setCat = (c: string, l: WGoal[]) => save({ ...w, cats: { ...w.cats, [c]: l } }, ["cats", c], l);
  const pat = useMemo(() => patronFlojo(days as any, today, habitIds), [days, today]);
  const prevMon = addDays(mon, -7), nota = weekNota(w, CATS), end = addDays(mon, 6);
  const sunday = new Date().getDay() === 0 && mon === mondayOf(today);
  if (!ready) return <main><p>Cargando…</p></main>;
  const copyPrev = () => { const p = weeks[prevMon]; if (!p) return; const cats = Object.fromEntries(CATS.map((c) => [c, copyGoals(w.cats?.[c], p.cats?.[c])])); save({ ...w, cats }, ["cats"], cats); };
  const fmt = (i: string) => fromIso(i).toLocaleDateString("es-ES", { day: "numeric", month: "long" });
  return <main>
    <header className="dh"><div className="dh-t"><h1 className="hl">Semana</h1><p className="lb">{fromIso(mon).getDate()} – {fmt(end)}</p></div>
      <button className="ib" onClick={() => setMon(prevMon)} aria-label="Semana anterior"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m15 5-7 7 7 7" /></svg></button>
      <button className="ib" onClick={() => setMon(addDays(mon, 7))} aria-label="Semana siguiente"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 5 7 7-7 7" /></svg></button></header>
    {pat && <section className="panel sec" aria-label="Patrón detectado"><p className="lb">Patrón de las últimas 8 semanas</p><p className="ti">Los {DIAS_PL[pat.dow]} te cuesta «{labelOf(pat.id)}»: {pat.miss} de {pat.total} veces no.</p><p className="lb">Prueba a ponerlo el día antes o a bajar la meta ese día. Mejor un hábito pequeño que cumples que uno entero que se cae.</p></section>}
    <Dias days={days as any} mon={mon} today={today} />
    <h2 className="ti" style={{ margin: "22px 4px 8px" }}>Objetivos de la semana {nota != null && <span className="chip pri" style={{ marginLeft: 6 }}>{f(nota)} · {weekRank(nota)}</span>}</h2>
    {sunday && <p className="msg">Es domingo: prepara los objetivos de la semana siguiente. <button className="link" onClick={() => setMon(addDays(mon, 7))}>Preparar la semana del {fmt(addDays(mon, 7))}</button></p>}
    {locked && <p className="lock">🔒 Semana pasada: solo lectura</p>}
    {!locked && weeks[prevMon] && <p><button className="btn" onClick={copyPrev}>📋 Copiar de la semana anterior</button></p>}
    {C.weekCats.map(([k, l]) => <section key={k} className="card"><h2>{l} <span className="pill">{f(catNota(w.cats?.[k]))}</span></h2>
      <Goals title={l} list={w.cats?.[k] ?? []} locked={locked} onChange={(g) => setCat(k, g)} /></section>)}
    <section className="card"><h2>⚡ Objetivos disruptivos <span className="pill">{(w.big ?? []).length}/5</span></h2>
      <p className="sub">Hasta 5 metas grandes que rompen tu rutina esta semana.</p>
      <Goals title="disruptivos" list={w.big ?? []} locked={locked} onChange={(g) => save({ ...w, big: g.slice(0, 5) }, ["big"], g.slice(0, 5))} /></section>
    {mon === mondayOf(today) && <PlanHoy days={days} setDays={setDays} weeks={weeks} reto={reto} exams={exams} />}
    <EstudioSemana exams={exams} />
    <p className="status" role="status">{err}</p>
  </main>;
}
