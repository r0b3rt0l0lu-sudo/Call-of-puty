"use client";
import { langIcon } from "@midia/core";
import { useEffect, useState } from "react";
import { loadCol } from "../lib/store";
import DatosEstudio from "../components/DatosEstudio";
import Link from "next/link";
import { habitIds, questionIds, C, addDays, fromIso, heatLevel, isoDate, notaOf } from "@midia/core";
import HabitGrid from "../components/HabitGrid";
import HorasCal from "../components/HorasCal";
import Sesiones from "../components/Sesiones";
import { useDays } from "../lib/useDays";
const H = habitIds, Q = questionIds;
export default function Calendario() {
  const { days, ready, setDays } = useDays(); const today = isoDate(new Date());
  const [m, setM] = useState(today.slice(0, 7)), [pick, setPick] = useState<string | null>(null);
  const [exams, setExams] = useState<Record<string, any>>({}), [ses, setSes] = useState<Record<string, { list?: { done?: boolean }[] }>>({});
  useEffect(() => { loadCol("exams").then(setExams).catch(() => {}); loadCol("sessions").then(setSes).catch(() => {}); }, []);
  if (!ready) return <main><p>Cargando…</p></main>;
  const first = fromIso(m + "-01"), off = (first.getDay() + 6) % 7, n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells = [...Array(off).fill(null), ...Array.from({ length: n }, (_, i) => `${m}-${String(i + 1).padStart(2, "0")}`)];
  const shift = (k: number) => setM(isoDate(new Date(first.getFullYear(), first.getMonth() + k, 1)).slice(0, 7));
  const vals = cells.filter(Boolean).map((i) => days[i!]).filter(Boolean).map((d) => notaOf(d, H, Q));
  const avg = vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : null;
  const sel = pick ?? today, sd = days[sel], sn = sd ? notaOf(sd, H, Q) : null, sx = Object.values(exams).find((e: any) => e.date === sel) as any, sl = ses[sel]?.list ?? [];
  const nm = (iso: string) => { const d = days[iso]; return { est: (d?.hours?.et ?? 0) > 0 || (ses[iso]?.list?.length ?? 0) > 0, gym: !!d?.habits?.ejercicio || !!d?.habits?.entreno, plan: Object.values(exams).some((e: any) => e.date === iso) }; };
  const ar = (d: string) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
  return <main>
    <header className="dh"><div className="dh-t"><h1 className="hl">{first.toLocaleDateString("es-ES", { month: "long", year: "numeric" }).replace(/^./, (c) => c.toUpperCase())}</h1>
      <p className="lb">{avg == null ? "Sin días registrados" : `Media ${avg.toLocaleString("es-ES")}/10 · ${vals.length} días`}</p></div>
      <button className="ib" onClick={() => shift(-1)} aria-label="Mes anterior">{ar("m15 5-7 7 7 7")}</button><button className="ib" onClick={() => shift(1)} aria-label="Mes siguiente">{ar("m9 5 7 7-7 7")}</button></header>
    <HabitGrid days={days} end={today} />
    <p><Link className="b b-tonal" href="/revision">Hacer la revisión semanal</Link></p>
    <section className="panel cl" role="group" aria-label="Calendario del mes">
      {["L", "M", "X", "J", "V", "S", "D"].map((d) => <b key={d} className="lb" style={{ textAlign: "center" }}>{d}</b>)}
      {cells.map((iso, i) => { if (!iso) return <i key={i} />; const x = nm(iso), isT = iso === today, isS = iso === sel;
        return <button key={iso} type="button" className={"cl-d" + (isT ? " t" : "") + (isS ? " s" : "")} aria-label={fromIso(iso).toLocaleDateString("es-ES", { day: "numeric", month: "long" })} aria-pressed={isS} onClick={() => setPick(iso)}><span>{+iso.slice(8)}</span>
          <em>{x.est && <u style={{ background: "#007EA7" }} />}{x.gym && <u style={{ background: "#16B26A" }} />}{x.plan && <u style={{ background: "#F5A524", borderRadius: 1, transform: "rotate(45deg)" }} />}</em></button>; })}
      <p className="lb cl-l"><span><u style={{ background: "#007EA7" }} /> Estudio</span><span><u style={{ background: "#16B26A" }} /> Entreno</span><span><u style={{ background: "#F5A524", borderRadius: 1, transform: "rotate(45deg)" }} /> Planes</span></p>
    </section>
    <div className="cl-h"><h2 className="ti">{fromIso(sel).toLocaleDateString("es-ES", { weekday: "long", day: "numeric" }).replace(/^./, (c) => c.toUpperCase())}</h2>{sn != null && <span className="chip pri">{sel === today ? "En curso · " : ""}{sn.toLocaleString("es-ES")}</span>}</div>
    <div className="group">
      {sx && <div className="li pad"><div style={{ flex: 1 }}><p className="ti">Examen: {sx.name ?? sx.title ?? "examen"}</p><p className="lb">{sx.date}</p></div><span className="chip warn">Examen</span></div>}
      {sl.map((x: any, i: number) => <div key={i} className="li pad"><div style={{ flex: 1 }}><p className="ti">Sesión de estudio {i + 1}</p></div><span className={"chip " + (x.done ? "ok" : "")}>{x.done ? "Hecha" : "Pendiente"}</span></div>)}
      <Link className="li pad" href={`/?d=${sel}`} style={{ color: "var(--link)", textDecoration: "none", fontWeight: 600 }}>Abrir el día →</Link></div>
    <HorasCal days={days} setDays={setDays} month={m} /><DatosEstudio days={days} exams={exams} /><Sesiones /></main>;
}
