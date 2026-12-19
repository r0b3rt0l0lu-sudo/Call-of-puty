"use client";
import { useEffect, useState } from "react";
import { catIds, habitIds, questionIds, notaOf, C, addDays, catNota, copyGoals, fromIso, isoDate, mondayOf, weekNota, weekRank, type WGoal, type Week } from "@midia/core";
import PlanHoy from "../components/PlanHoy";
import EstudioSemana from "../components/EstudioSemana";
import { useDays } from "../lib/useDays";
import { loadCol, patchDoc } from "../lib/store";

const CATS = catIds, META = 8;
const DN = ["L", "M", "X", "J", "V", "S", "D"];
/** Barras de la nota diaria con línea de meta, y la lista día a día con el más flojo y el mejor. */
function Dias({ days, mon }: { days: Record<string, any>; mon: string }) {
  const rows = Array.from({ length: 7 }, (_, i) => { const d = addDays(mon, i), x = days[d]; return { d, i, n: x ? notaOf(x, habitIds, questionIds) : null }; }), ok = rows.filter((r) => r.n != null) as { d: string; i: number; n: number }[];
  if (!ok.length) return null;
  const avg = ok.reduce((a, r) => a + r.n, 0) / ok.length, lo = ok.length > 1 ? Math.min(...ok.map((r) => r.n)) : null, hi = Math.max(...ok.map((r) => r.n)), H = 140;
  return <section className="card"><h2>Media de la semana</h2>
    <div className="score"><div className="num">{f(avg)}<small>/10</small></div><div style={{ paddingLeft: 12 }}><strong>{ok.length} {ok.length === 1 ? "día" : "días"} con datos</strong><em>Meta diaria: {f(META)}</em></div></div>
    <svg viewBox={`0 0 280 ${H + 24}`} role="img" aria-label={`Nota por día. ${rows.map((r) => `${DN[r.i]}: ${f(r.n)}`).join(", ")}`} style={{ width: "100%", maxWidth: 420 }}>
      <defs><linearGradient id="wbar" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7BEFFF" /><stop offset="1" stopColor="#007EA7" /></linearGradient></defs>
      <line x1="0" x2="280" y1={H - H * META / 10} y2={H - H * META / 10} stroke="currentColor" strokeDasharray="4 4" opacity=".5" />
      {rows.map((r) => { const h = r.n == null ? 0 : Math.max(4, H * r.n / 10), x = r.i * 40 + 8; return <g key={r.d}>
        <rect x={x} y={H - h} width="24" height={h} rx="8" fill="url(#wbar)" /><rect x={x + 3} y={H - h + 2} width="5" height={Math.max(0, h - 6)} rx="2.5" fill="#fff" opacity=".35" />
        <text x={x + 12} y={H + 16} textAnchor="middle" fontSize="12" fill="currentColor">{DN[r.i]}</text></g>; })}
    </svg>
    <ul className="dd">{rows.map((r) => <li key={r.d}><span>{fromIso(r.d).toLocaleDateString("es-ES", { weekday: "long", day: "numeric" })}</span><b>{f(r.n)}</b>
      {r.n != null && r.n === lo && r.n !== hi && <em className="pill">Más flojo</em>}{r.n != null && r.n === hi && ok.length > 1 && <em className="pill">Mejor</em>}</li>)}</ul>
    <style>{`.dd{list-style:none;padding:0;margin:8px 0 0}.dd li{display:flex;gap:8px;align-items:center;min-height:44px;border-top:1px solid color-mix(in srgb,currentColor 12%,transparent)}.dd span{flex:1;text-transform:capitalize}`}</style></section>;
}
const f = (n: number | null) => (n == null ? "–" : n.toLocaleString("es-ES", { maximumFractionDigits: 1 }));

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
  const prevMon = addDays(mon, -7), nota = weekNota(w, CATS), end = addDays(mon, 6);
  const sunday = new Date().getDay() === 0 && mon === mondayOf(today);
  if (!ready) return <main><p>Cargando…</p></main>;
  const copyPrev = () => { const p = weeks[prevMon]; if (!p) return; const cats = Object.fromEntries(CATS.map((c) => [c, copyGoals(w.cats?.[c], p.cats?.[c])])); save({ ...w, cats }, ["cats"], cats); };
  const fmt = (i: string) => fromIso(i).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  return <main>
    <div className="daybar"><button className="navbtn" onClick={() => setMon(prevMon)} aria-label="Semana anterior">‹</button>
      <div className="date"><h1 style={{ fontSize: 26 }}>Semana</h1><p>Del {fmt(mon)} al {fmt(end)}</p></div>
      <button className="navbtn" onClick={() => setMon(addDays(mon, 7))} aria-label="Semana siguiente">›</button></div>
    <div className="score tilt" aria-live="polite"><div className="num">{f(nota)}<small>/10</small></div><div><strong>{nota == null ? "Sin objetivos aún" : weekRank(nota)}</strong>
      <em>Media de las categorías con objetivos</em></div></div>
    <Dias days={days as any} mon={mon} />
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
