"use client";
import { useEffect, useState } from "react";
import { loadCol } from "../lib/store";
import DatosEstudio from "../components/DatosEstudio";
import Link from "next/link";
import { habitIds, questionIds, C, fromIso, iconFor, isoDate, notaOf } from "@midia/core";
import Cristal from "../components/Cristal";
import Mes, { CalNav } from "../components/Mes";
import Objeto3D from "../components/Objeto3D";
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
  if (!ready) return <main aria-busy="true"><p>Cargando…</p></main>;
  const vals = Object.keys(days).filter((i) => i.startsWith(m)).map((i) => notaOf(days[i], H, Q));
  const avg = vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : null;
  const sd = pick ? days[pick] : undefined, sx = Object.values(exams).find((e: any) => e.date === pick) as any, sl = (pick && ses[pick]?.list) || [];
  const nm = (iso: string) => { const d = days[iso]; return { est: (d?.hours?.et ?? 0) > 0 || (ses[iso]?.list?.length ?? 0) > 0, gym: !!d?.habits?.ejercicio || !!d?.habits?.entreno, plan: Object.values(exams).some((e: any) => e.date === iso) }; };
  return <main>
    <CalNav m={m} setM={setM} h="h1"><p className="lb">{avg == null ? "Sin días registrados" : `Media ${avg.toLocaleString("es-ES")}/10 · ${vals.length} ${vals.length === 1 ? "día" : "días"}`}</p></CalNav>
    <section className="panel cl-p"><Mes m={m} today={today} sel={pick} onPick={setPick} marca={(iso) => { const x = nm(iso); return <>{x.est && <u />}{x.gym && <u className="gym" />}{x.plan && <u className="plan" />}</>; }}>
      <p className="lb cl-l"><span><u /> Estudio</span><span><u className="gym" /> Entreno</span><span><u className="plan" /> Planes</span></p></Mes></section>
    {pick && <Cristal label="Detalle del día" onClose={() => setPick(null)}>
      <div className="cl-h"><h2 className="hl">{fromIso(pick).toLocaleDateString("es-ES", { weekday: "long", day: "numeric" }).replace(/^./, (c) => c.toUpperCase())}</h2>{sd && <span className="chip pri">{pick === today ? "En curso · " : ""}{notaOf(sd, H, Q).toLocaleString("es-ES")}</span>}</div>
      <ul className="cl-o">{C.habits.map(([k, l]) => <li key={k} aria-label={`${l}: ${sd?.habits?.[k] ? "hecho" : "sin hacer"}`}><Objeto3D kind={iconFor(k, l, C.habitIcons)} level={sd?.habits?.[k] ? 1 : 0} size={60} /><span className="lb">{l}</span></li>)}</ul>
      {sx && <p>Examen: {sx.name ?? sx.title ?? "examen"}</p>}
      {sl.length > 0 && <p>Sesiones de estudio: {sl.filter((x) => x.done).length} de {sl.length} hechas</p>}
      <Link className="b b-fill" href={`/?d=${pick}`}>Abrir el día</Link></Cristal>}
    <HabitGrid days={days} end={today} />
    <p><Link className="b b-tonal" href="/revision">Hacer la revisión semanal</Link></p>
    <HorasCal days={days} setDays={setDays} month={m} /><DatosEstudio days={days} exams={exams} /><Sesiones /></main>;
}
