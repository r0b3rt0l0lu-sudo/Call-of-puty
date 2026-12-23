"use client";
import { useEffect, useMemo, useState } from "react";
import { ud, habitIds, questionIds, notaOf, C, addDays, currentStreak, rutinarios, patronFlojo, fromIso, isoDate, mondayOf, type Rev, type Week } from "@midia/core";
import { Fila } from "../components/Camino";
import { flecha } from "../components/Mes";
import { useDays } from "../lib/useDays";
import { loadCol } from "../lib/store";

const meta = () => C.meta ?? 8;
const f = (n: number | null) => (n == null ? "–" : n.toLocaleString("es-ES", { maximumFractionDigits: 1 }));
const DN = ["L", "M", "X", "J", "V", "S", "D"];
const DIAS_PL = ["domingos", "lunes", "martes", "miércoles", "jueves", "viernes", "sábados"];
const labelOf = (id: string) => C.habits.find(([k]) => k === id)?.[1] ?? id;
/** Nota de la semana (depósitos que se llenan hasta la nota, con la meta y día a día), como en el diseño. */
function Dias({ days, mon, today }: { days: Record<string, any>; mon: string; today: string }) {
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
    {ok.length > 0 && <details className="mas"><summary>Ver día a día</summary>
    <div className="group">{ok.map((r) => { const hb = habitIds.filter((k) => r.x?.habits?.[k]).length, t = r.x?.tasks ?? []; return <div key={r.d} className="li pad">
      <div style={{ flex: 1 }}><p className="ti">{fromIso(r.d).toLocaleDateString("es-ES", { weekday: "long", day: "numeric" }).replace(/^./, (c) => c.toUpperCase())}
        {r.n != null && r.n === lo && r.n !== hi && <span className="chip warn" style={{ marginLeft: 8 }}>Más bajo</span>}{r.n != null && r.n === hi && ok.length > 1 && <span className="chip ok" style={{ marginLeft: 8 }}>Mejor</span>}{r.d === today && <span className="chip" style={{ marginLeft: 8 }}>Hoy</span>}</p>
        <p className="lb">{hb} de {habitIds.length} hábitos{t.length > 0 && `, ${t.filter((z: any) => z.done).length} de ${t.length} tareas`}</p></div>
      <b className="hl" style={{ fontSize: 24 }}>{f(r.n)}</b></div>; })}</div></details>}
  </>;
}

/** ¿Cómo voy? Arriba, la semana de un vistazo; debajo, una puerta a cada detalle: objetivos, calendario, rachas, revisión y tiempo. */
export default function Progreso() {
  const today = isoDate(new Date()), esta = mondayOf(today), [mon, setMon] = useState(esta), { days, ready } = useDays(), [weeks, setWeeks] = useState<Record<string, Week>>({});
  useEffect(() => { loadCol("weeks").then(setWeeks).catch(() => {}); }, []);
  const pat = useMemo(() => patronFlojo(days as any, today, habitIds), [days, today]);
  if (!ready) return <main aria-busy="true"><p>Cargando…</p></main>;
  const w = weeks[esta] ?? {}, obj = [...rutinarios(w), ...(w.big ?? []), ...Object.values((w.rev as Rev | undefined) ?? {}).flatMap((l) => l ?? [])], hechos = obj.filter((g) => g.done).length;
  const top = C.habits.map(([k, l]) => ({ l, n: currentStreak(days, k, today) })).sort((a, b) => b.n - a.n)[0], fmt = (i: string) => fromIso(i).toLocaleDateString("es-ES", { day: "numeric", month: "long" });
  const tiempo = C.features?.horas !== false || C.features?.examenes !== false, reg = Object.keys(days).length;
  return <main>
    <header className="dh"><div className="dh-t"><h1 className="hl">Progreso</h1><p className="lb">{mon === esta ? "Esta semana" : `Semana del ${fmt(mon)}`}</p></div>
      <button className="ib" onClick={() => setMon(addDays(mon, -7))} aria-label="Semana anterior">{flecha("m15 5-7 7 7 7")}</button>
      <button className="ib" onClick={() => setMon(addDays(mon, 7))} disabled={mon >= esta} aria-label="Semana siguiente">{flecha("m9 5 7 7-7 7")}</button></header>
    <Dias days={days as any} mon={mon} today={today} />
    {pat && <section className="panel sec" aria-label="Patrón detectado"><p className="lb">En las últimas 8 semanas</p><p className="ti">Los {DIAS_PL[pat.dow]} suele fallar «{labelOf(pat.id)}»: {pat.miss} de {pat.total} veces sin hacer.</p><p className="lb">{ud("Pruebe a adelantarlo al día anterior o a reducir la meta ese día.", "Prueba a ponerlo el día antes o a bajar la meta ese día.")}</p></section>}
    <h2 className="ti ya-r">Con más detalle</h2>
    <div className="group">
      <Fila href="/semana" o="puerta" lv={obj.length ? Math.max(.12, hechos / obj.length) : .12} t="Objetivos de la semana" d={obj.length ? `${hechos} de ${obj.length} ${obj.length === 1 ? "cumplido" : "cumplidos"}` : "Sin objetivos por ahora"} />
      <Fila href="/calendario" o="calendario" lv={Math.min(1, reg / 30)} t="Calendario" d="Lo registrado cada día" />
      <Fila href="/rachas" o="llama" lv={top ? Math.max(.12, Math.min(1, top.n / 7)) : .12} t="Rachas" d={top?.n ? `${top.l}, ${top.n} ${top.n === 1 ? "día" : "días seguidos"}` : "Días seguidos de cada hábito"} />
      <Fila href="/calendario?p=revision" o="lapiz" lv={w.review ? 1 : .12} t="Revisión semanal" d="Balance de la semana, con calma" />
      {tiempo && <Fila href="/calendario?p=estudio" o="reloj" lv={.5} t="Tiempo" d={C.features?.examenes !== false ? "Horas dedicadas y sesiones de estudio" : "Horas de estudio y trabajo"} />}
    </div>
  </main>;
}
