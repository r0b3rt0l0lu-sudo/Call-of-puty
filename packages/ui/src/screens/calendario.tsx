"use client";
import { Suspense, useEffect, useState } from "react";
import { loadCol, loadDays } from "../lib/store";
import DatosEstudio from "../components/DatosEstudio";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { enLight, habitIds, questionIds, C, fromIso, iconFor, isoDate, notaOf } from "@midia/core";
import DetalleDia from "../components/DetalleDia";
import Cristal from "../components/Cristal";
import Mes, { CalNav } from "../components/Mes";
import Objeto3D from "../components/Objeto3D";
import HabitGrid from "../components/HabitGrid";
import HorasCal from "../components/HorasCal";
import Partes from "../components/Partes";
import { Volver } from "../components/Camino";
import Revision, { REVS, revs } from "../components/Revision";
import Sesiones from "../components/Sesiones";
import { useDays } from "../lib/useDays";
const H = habitIds, Q = questionIds;
/** Subpáginas de Calendario: [clave, objeto, texto]. Van en ?p= y, dentro de la revisión, cada una de las tres en ?r=. */
const PARTES = [["mes", "calendario", "Mes"], ["estudio", "reloj", "Tiempo"], ["revision", "lapiz", "Revisión"]] as const, ORDEN = [...PARTES.map(([k]) => k as string), ...REVS];
const CARGA = <main aria-busy="true"><p>Cargando…</p></main>;
export default function Calendario() { return <Suspense fallback={CARGA}><Pantalla /></Suspense>; }
function Pantalla() {
  const q = useSearchParams(), est = C.features?.examenes !== false, hrs = C.features?.horas !== false, vis = PARTES.filter(([k]) => k !== "estudio" || est || hrs), p = vis.find(([k]) => k === q.get("p"))?.[0] ?? "mes", r = (p === "revision" && revs().find((k) => k === q.get("r"))) || "", i = ORDEN.indexOf(r || p);
  const [ult, setUlt] = useState({ i, ir: 0 }); if (ult.i !== i) setUlt({ i, ir: Math.sign(i - ult.i) }); // hacia qué lado entra la subpágina
  const { days, ready, setDays } = useDays(); const today = isoDate(new Date());
  const [m, setM] = useState(today.slice(0, 7)), [pick, setPick] = useState<string | null>(null);
  const [exams, setExams] = useState<Record<string, any>>({}), [ses, setSes] = useState<Record<string, { list?: { done?: boolean }[] }>>({});
  useEffect(() => { loadCol("exams").then(setExams).catch(() => {}); loadCol("sessions").then(setSes).catch(() => {}); }, []);
  if (!ready) return CARGA;
  const vals = Object.keys(days).filter((i) => i.startsWith(m)).map((i) => notaOf(days[i], H, Q));
  const avg = vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : null;
  const sd = pick ? days[pick] : undefined, sx = Object.values(exams).find((e: any) => e.date === pick) as any, sl = (pick && ses[pick]?.list) || [];
  // Puntos del mes: los dos hábitos de más peso de cada persona y, si los usa, los exámenes.
  const top = [...C.habits].sort((a, b) => (C.weights[b[0]] ?? 1) - (C.weights[a[0]] ?? 1)).slice(0, 2), examen = (iso: string) => est && Object.values(exams).some((e: any) => e.date === iso);
  const vuelta = enLight() && <Volver href="/progreso" a="Progreso" />;
  return <main>
    {!vuelta && <Partes label="Partes del calendario" partes={vis.map(([k, o, l]) => [k, o, l, k === p ? 1 : 0, k === "mes" ? "/calendario" : "/calendario?p=" + k] as const)} cur={p} />}
    <div className="parte">{p === "revision" ? <Revision r={r} ir={ult.ir} days={days} exams={exams} /> : <div key={p} style={{ ["--ir" as string]: ult.ir }}>
    {p === "mes" ? <><CalNav m={m} setM={setM} h="h1" vuelta={vuelta}><p className="lb">{avg == null ? "Sin días registrados" : `Media ${avg.toLocaleString("es-ES")}/10 · ${vals.length} ${vals.length === 1 ? "día" : "días"}`}</p></CalNav>
    <section className="panel cl-p"><Mes m={m} today={today} sel={pick} onPick={setPick} marca={(iso) => <>{top.map(([k], n) => days[iso]?.habits?.[k] && <u key={k} className={n ? "gym" : undefined} />)}{examen(iso) && <u className="plan" />}</>}>
      <p className="lb cl-l">{top.map(([k, l], n) => <span key={k}><u className={n ? "gym" : undefined} /> {l}</span>)}{est && <span><u className="plan" /> Exámenes</span>}</p></Mes></section>
    {pick && <Cristal label="Detalle del día" onClose={() => setPick(null)}>
      <div className="cl-h"><h2 className="hl">{fromIso(pick).toLocaleDateString("es-ES", { weekday: "long", day: "numeric" }).replace(/^./, (c) => c.toUpperCase())}</h2>{sd && <span className="chip pri">{pick === today ? "En curso · " : ""}{notaOf(sd, H, Q).toLocaleString("es-ES")}</span>}</div>
      <ul className="cl-o">{C.habits.map(([k, l]) => <li key={k} aria-label={`${l}: ${sd?.habits?.[k] ? "hecho" : "sin hacer"}`}><Objeto3D kind={iconFor(k, l, C.habitIcons)} level={sd?.habits?.[k] ? 1 : 0} size={60} /><span className="lb">{l}</span></li>)}</ul>
      {sd && <DetalleDia d={sd} />}
      {sx && <p>Examen: {sx.name ?? sx.title ?? "examen"}</p>}
      {sl.length > 0 && <p>Sesiones de estudio: {sl.filter((x) => x.done).length} de {sl.length} hechas</p>}
      <Link className="b b-fill" href={`/?d=${pick}`}>Abrir el día</Link></Cristal>}
    <HabitGrid days={days} end={today} />
    </> : <><header className="dh">{vuelta}<h1 className="hl">Tiempo</h1></header>{hrs && <HorasCal days={days} setDays={setDays} month={today.slice(0, 7)} />}<DatosEstudio days={days} exams={est ? exams : {}} />{est && <Sesiones alCambiar={() => void loadDays().then((d) => setDays(() => d)).catch(() => {})} />}</>}</div>}</div></main>;
}
