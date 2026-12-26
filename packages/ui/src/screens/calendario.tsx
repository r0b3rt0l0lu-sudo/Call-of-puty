"use client";
import Cabecera from "../components/Cabecera";
import { Suspense, useEffect, useState } from "react";
import { loadCol, loadDays } from "../lib/store";
import DatosEstudio from "../components/DatosEstudio";
import EstudioSemana from "../components/EstudioSemana";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { addDays, cuentaDia, pausado, pausaDe, habitIds, questionIds, C, fromIso, iconFor, isoDate, notaOf, type Session } from "@midia/core";
import DetalleDia from "../components/DetalleDia";
import Cristal from "../components/Cristal";
import Mes, { CalNav } from "../components/Mes";
import Objeto3D from "../components/Objeto3D";
import HabitGrid from "../components/HabitGrid";
import Pausas, { siguienteTramo, type Tramo } from "../components/Pausas";
import HorasCal from "../components/HorasCal";
import { Volver } from "../components/Camino";
import Revision, { REVS, revs } from "../components/Revision";
import Sesiones from "../components/Sesiones";
import Temas from "../components/Temas";
import { useDays } from "../lib/useDays";
const H = habitIds, Q = questionIds;
/** Tres pantallas de Progreso con la misma dirección: el mes, el tiempo y la revisión. Van en ?p= y, dentro de la revisión, cada una de las tres en ?r=. */
const PARTES = ["mes", "estudio", "revision"] as const, ORDEN: string[] = [...PARTES, ...REVS];
const CARGA = <main aria-busy="true"><p>Cargando…</p></main>;
export default function Calendario() { return <Suspense fallback={CARGA}><Pantalla /></Suspense>; }
function Pantalla() {
  const q = useSearchParams(), est = C.features?.examenes !== false, hrs = C.features?.horas !== false, vis = PARTES.filter((k) => k !== "estudio" || est || hrs), p = vis.find((k) => k === q.get("p")) ?? "mes", r = (p === "revision" && revs().find((k) => k === q.get("r"))) || "", i = ORDEN.indexOf(r || p);
  const [ult, setUlt] = useState({ i, ir: 0 }); if (ult.i !== i) setUlt({ i, ir: Math.sign(i - ult.i) }); // hacia qué lado entra la subpágina
  const { days, ready, setDays } = useDays(); const today = isoDate(new Date());
  const [m, setM] = useState(today.slice(0, 7)), [pick, setPick] = useState<string | null>(null), [tramo, setTramo] = useState<Tramo | null>(null);
  const [exams, setExams] = useState<Record<string, any>>({}), [ses, setSes] = useState<Record<string, { list?: Session[] }>>({});
  useEffect(() => { loadCol("exams").then(setExams).catch(() => {}); loadCol("sessions").then(setSes).catch(() => {}); }, []);
  if (!ready) return CARGA;
  const vals = Object.keys(days).filter((i) => i.startsWith(m) && cuentaDia(days[i])).map((i) => notaOf(days[i], H, Q));
  const avg = vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : null;
  const sd = pick ? days[pick] : undefined, sx = Object.values(exams).find((e: any) => e.date === pick) as any, sl = (pick && ses[pick]?.list) || [];
  // Puntos del mes: los dos hábitos de más peso de cada persona y, si los usa, los exámenes.
  const top = [...C.habits].sort((a, b) => (C.weights[b[0]] ?? 1) - (C.weights[a[0]] ?? 1)).slice(0, 2), examen = (iso: string) => est && Object.values(exams).some((e: any) => e.date === iso);
  // Los días en pausa se unen en una franja; mientras se eligen, también el tramo nuevo
  const dentro = (iso: string) => (tramo ? !!tramo.a && iso >= tramo.a && iso <= (tramo.b ?? tramo.a) : !!pausaDe(days, iso)), franja = (iso: string): [string, string] | undefined => (dentro(iso) ? ["pz" + (dentro(addDays(iso, -1)) ? "" : " pz-a") + (dentro(addDays(iso, 1)) ? "" : " pz-b"), tramo ? "elegido" : days[iso]?.pausa === true ? "en pausa" : "con hábitos en pausa"] : undefined);
  const vuelta = <Volver href="/progreso" a="Progreso" />;
  return <main>
    <div className="parte">{p === "revision" ? <Revision r={r} ir={ult.ir} days={days} exams={exams} /> : <div key={p} style={{ ["--ir" as string]: ult.ir }}>
    {p === "mes" ? <><CalNav m={m} setM={setM} h="h1" vuelta={vuelta}><p className="lb">{avg == null ? "Sin días registrados" : `Media ${avg.toLocaleString("es-ES")}/10 · ${vals.length} ${vals.length === 1 ? "día" : "días"}`}</p></CalNav>
    <div className="dos"><div><section className="panel cl-p"><Mes m={m} today={today} sel={pick} onPick={(iso) => (tramo ? setTramo(siguienteTramo(tramo, iso)) : setPick(iso))} clase={franja} desde={tramo ? today : undefined} marca={(iso) => <>{top.map(([k], n) => days[iso]?.habits?.[k] && <u key={k} className={n ? "gym" : undefined} />)}{examen(iso) && <u className="plan" />}</>}>
      <p className="lb cl-l">{top.map(([k, l], n) => <span key={k}><u className={n ? "gym" : undefined} /> {l}</span>)}{est && <span><u className="plan" /> Exámenes</span>}</p></Mes></section>
    <Pausas days={days} setDays={(d) => setDays(() => d)} today={today} tramo={tramo} setTramo={setTramo} />
    {pick && <Cristal label="Detalle del día" onClose={() => setPick(null)}>
      <div className="cl-h"><h2 className="hl">{fromIso(pick).toLocaleDateString("es-ES", { weekday: "long", day: "numeric" }).replace(/^./, (c) => c.toUpperCase())}</h2>{sd && <span className="chip pri">{sd.pausa === true ? "En pausa" : <>{pick === today ? "En curso · " : ""}{notaOf(sd, H, Q).toLocaleString("es-ES")}</>}</span>}</div>
      <ul className="cl-o">{C.habits.map(([k, l]) => <li key={k} aria-label={`${l}: ${sd?.habits?.[k] ? "hecho" : pausado(sd, k) ? "en pausa" : "sin hacer"}`}><Objeto3D kind={iconFor(k, l, C.habitIcons)} level={sd?.habits?.[k] ? 1 : 0} size={60} /><span className="lb">{l}{!sd?.habits?.[k] && pausado(sd, k) && " (en pausa)"}</span></li>)}</ul>
      {sd && <DetalleDia d={sd} />}
      {sx && <p>Examen: {sx.name ?? sx.title ?? "examen"}</p>}
      {sl.length > 0 && <p>Sesiones de estudio: {sl.filter((x) => x.done).length} de {sl.length} hechas</p>}
      <Link className="b b-fill" href={`/?d=${pick}`}>Abrir el día</Link></Cristal>}
    </div><div><HabitGrid days={days} end={today} /></div></div>
    </> : <><Cabecera>{vuelta}<h1 className="hl">Tiempo</h1></Cabecera><div className="dos"><div>{hrs && <HorasCal days={days} setDays={setDays} month={today.slice(0, 7)} />}<DatosEstudio days={days} exams={est ? exams : {}} /></div>{est && <div><Sesiones alCambiar={() => void loadDays().then((d) => setDays(() => d)).catch(() => {})} alGuardar={() => void Promise.all([loadCol("exams"), loadCol("sessions")]).then(([e, s]) => { setExams(e); setSes(s); }).catch(() => {})} /><Temas sessions={ses} exams={exams} /><EstudioSemana exams={exams} /></div>}</div></>}</div>}</div></main>;
}
