"use client";
import Link from "next/link";
import { C, iconFor, addDays, bestStreak, currentStreak, isoDate, mondayOf, MILESTONES, savesUsed, SAVES_MAX } from "@midia/core";
import Objeto3D from "../components/Objeto3D";
import { useDays } from "../lib/useDays";
const DN = ["L", "M", "X", "J", "V", "S", "D"];
export default function Rachas() {
  const { days, ready } = useDays(), today = isoDate(new Date()), s = savesUsed(days, today);
  if (!ready) return <main aria-busy="true"><p>Cargando…</p></main>;
  const rows = C.habits.map(([k, l]) => { const c = currentStreak(days, k, today), b = bestStreak(days, k, today), next = MILESTONES.find((m) => m > c) ?? 0; return { k, l, c, b, next }; }), top = [...rows].sort((a, b) => b.c - a.c)[0];
  if (!top) return <main><header className="dh"><Link className="ib" href="/mas" aria-label="Volver"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M19 12H5M11 6l-6 6 6 6" /></svg></Link><h1 className="hl">Rachas</h1></header><p className="empty">Aún no tienes hábitos.</p></main>;
  const mon = mondayOf(today), pct = top.next ? Math.min(100, Math.round((top.c / top.next) * 100)) : 100;
  return <main>
    <header className="dh"><Link className="ib" href="/mas" aria-label="Volver a Más"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M19 12H5M11 6l-6 6 6 6" /></svg></Link><h1 className="hl" style={{ flex: 1 }}>Rachas</h1></header>
    <section className="rc-hero"><Objeto3D kind={iconFor(top.k, top.l, C.habitIcons)} level={top.next ? top.c / top.next : 1} size={150} inv />
      <div><p style={{ margin: 0 }}><span className="num3d" style={{ fontSize: 116 }}>{top.c}</span> <span className="hl" style={{ fontSize: 20 }}>{top.c === 1 ? "día" : "días"}</span></p>
        <p className="ti">{top.l}, sin fallar</p><p className="lb">Mejor racha: {top.b} {top.b === 1 ? "día" : "días"}</p></div></section>
    <section className="panel-lo"><p className="ti" style={{ display: "flex", justifyContent: "space-between" }}><span>{top.next ? `Próxima meta: ${top.next} días` : "Todas las metas cumplidas"}</span>{top.next > 0 && <span className="lb">faltan {top.next - top.c}</span>}</p>
      <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progreso hacia la próxima meta" style={{ margin: "10px 0 14px" }}><i style={{ width: pct + "%" }} /></div>
      <div className="rc-w">{DN.map((n, i) => { const iso = addDays(mon, i), ok = !!days[iso]?.habits?.[top.k], fut = iso > today; return <div key={n}><p className="lb">{n}</p><span role="img" className={"rc-c" + (ok ? " ok" : "") + (iso === today && !ok ? " now" : "")} aria-label={`${n}: ${ok ? "hecho" : fut ? "pendiente" : "no hecho"}`}>{ok && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>}</span></div>; })}</div></section>
    <h2 className="ti">Por hábito</h2>
    <div className="group">{rows.map((r) => <div key={r.k} className="li pad"><Objeto3D kind={iconFor(r.k, r.l, C.habitIcons)} level={r.next ? r.c / r.next : 1} size={44} />
      <div style={{ flex: 1 }}><p className="ti">{r.l}</p><p className="lb">{r.c} {r.c === 1 ? "día" : "días"} · mejor {r.b}</p></div>
      <div style={{ textAlign: "right" }}><p className="lb">{r.next ? "meta" : ""}</p><p className="ti">{r.next || "Lograda"}</p></div></div>)}</div>
    <p className="lb">Salvavidas usados en 30 días: {s.used}/{SAVES_MAX}</p>
  </main>;
}
