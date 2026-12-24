"use client";
import Link from "next/link";
import { C, enLight, iconFor, addDays, bestStreak, currentStreak, cleanStreak, falls, habitIds, notaOf, pepiState, questionIds, tentName, isoDate, mondayOf, MILESTONES, savesUsed, SAVES_MAX } from "@midia/core";
import Indicadores from "../components/Indicadores";
import Objeto3D from "../components/Objeto3D";
import { sinEmoji } from "../lib/texto";
import { useDays } from "../lib/useDays";
const DN = ["L", "M", "X", "J", "V", "S", "D"];
/** En la disposición sencilla es la pantalla Rachas, dentro de Progreso. Rachas de los hábitos, nota media y lo que se evita. El detalle de cada día está en Calendario. */
export default function Progreso() {
  const { days, ready } = useDays(), today = isoDate(new Date()), s = savesUsed(days, today), L = enLight();
  if (!ready) return <main aria-busy="true"><p>Cargando…</p></main>;
  const rows = C.habits.map(([k, l]) => { const c = currentStreak(days, k, today), b = bestStreak(days, k, today), next = MILESTONES.find((m) => m > c) ?? 0; return { k, l, c, b, next }; }), top = [...rows].sort((a, b) => b.c - a.c)[0];
  if (!top) return <main><header className="dh"><Link className="ib" href={L ? "/progreso" : "/mas"} aria-label={L ? "Volver a Progreso" : "Volver a Más"}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M19 12H5M11 6l-6 6 6 6" /></svg></Link><h1 className="hl">{L ? "Rachas" : "Progreso"}</h1></header><p className="empty">Todavía no hay hábitos.</p></main>;
  const w = Array.from({ length: 7 }, (_, i) => days[addDays(today, -i)]).filter(Boolean).map((d) => notaOf(d, habitIds, questionIds)), dia = (n: number, t: string) => `${n} ${n === 1 ? "día" : "días"} ${t}`;
  const mon = mondayOf(today), pct = top.next ? Math.min(100, Math.round((top.c / top.next) * 100)) : 100;
  return <main>
    <header className="dh"><Link className="ib" href={L ? "/progreso" : "/mas"} aria-label={L ? "Volver a Progreso" : "Volver a Más"}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M19 12H5M11 6l-6 6 6 6" /></svg></Link><h1 className="hl" style={{ flex: 1 }}>{L ? "Rachas" : "Progreso"}</h1></header>
    <section className="rc-hero"><Objeto3D kind={iconFor(top.k, top.l, C.habitIcons)} level={top.next ? top.c / top.next : 1} size={150} />
      <div><p style={{ margin: 0 }}><span className="num3d" style={{ fontSize: 116 }}>{top.c}</span> <span className="hl" style={{ fontSize: 20 }}>{top.c === 1 ? "día" : "días"}</span></p>
        <p className="ti">{top.l}, sin fallar</p><p className="lb">Mejor racha: {top.b} {top.b === 1 ? "día" : "días"}</p></div></section>
    <section className="panel-lo"><p className="ti" style={{ display: "flex", justifyContent: "space-between" }}><span>{top.next ? `Próxima meta: ${top.next} días` : "Todas las metas cumplidas"}</span>{top.next > 0 && <span className="lb">faltan {top.next - top.c}</span>}</p>
      <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progreso hacia la próxima meta" style={{ margin: "10px 0 14px" }}><i style={{ width: pct + "%" }} /></div>
      <div className="rc-w">{DN.map((n, i) => { const iso = addDays(mon, i), ok = !!days[iso]?.habits?.[top.k], fut = iso > today; return <div key={n}><p className="lb">{n}</p><span role="img" className={"rc-c" + (ok ? " ok" : "") + (iso === today && !ok ? " now" : "")} aria-label={`${n}: ${ok ? "hecho" : fut ? "pendiente" : "no hecho"}`}>{ok && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>}</span></div>; })}</div></section>
    <h2 className="ti">Por hábito</h2>
    <div className="group">{rows.map((r) => <div key={r.k} className="li pad"><Objeto3D kind={iconFor(r.k, r.l, C.habitIcons)} level={r.next ? r.c / r.next : 1} size={44} />
      <div style={{ flex: 1 }}><p className="ti">{r.l}</p><p className="lb">{r.c} {r.c === 1 ? "día" : "días"} · mejor {r.b}</p></div>
      <div style={{ textAlign: "right" }}><p className="lb">{r.next ? "meta" : ""}</p><p className="ti">{r.next || "Lograda"}</p></div></div>)}</div>
    {s.used > 0 && <p className="lb">Salvavidas usados en 30 días: {s.used}/{SAVES_MAX}</p>}
    {!L && w.length > 0 && <section className="card"><h2>Últimos 7 días</h2><dl className="dat"><div><dt>Nota media</dt><dd>{(w.reduce((a, b) => a + b, 0) / w.length).toLocaleString("es-ES", { maximumFractionDigits: 1 })}</dd></div></dl></section>}
    {C.pepis.length > 0 && <section className="card"><h2>{tentName()}</h2><ul>{C.pepis.map(([k, , l]) => { const n = falls(days, today, k, 30); return <li key={k} className="fuga"><p className="ti">{sinEmoji(l)}<span>{dia(cleanStreak(days, today, k), "sin recaer")}</span></p>
      <div aria-label="Últimos 14 días" role="img" className="tira">{Array.from({ length: 14 }, (_, i) => <i key={i} className={pepiState(days[addDays(today, -13 + i)], k) ?? undefined} />)}</div>
      {n > 0 && <p className="sub">{n} {n === 1 ? "recaída" : "recaídas"} en 30 días, {falls(days, today, k, 7)} en los últimos 7</p>}</li>; })}</ul></section>}
    {L ? <Indicadores days={days} today={today} /> : <p><Link className="b b-tonal cr-s" href="/calendario">Consultar un día en Calendario</Link></p>}
  </main>;
}
