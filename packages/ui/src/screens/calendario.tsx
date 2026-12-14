"use client";
import { langIcon } from "@midia/core";
import { useEffect, useState } from "react";
import { loadCol } from "../lib/store";
import DatosEstudio from "../components/DatosEstudio";
import Link from "next/link";
import { habitIds, questionIds, C, addDays, fromIso, heatLevel, isoDate, notaOf } from "@midia/core";
import HorasCal from "../components/HorasCal";
import Sesiones from "../components/Sesiones";
import { useDays } from "../lib/useDays";
const H = habitIds, Q = questionIds;
export default function Calendario() {
  const { days, ready, setDays } = useDays(); const today = isoDate(new Date());
  const [m, setM] = useState(today.slice(0, 7)), [view, setView] = useState<"notas" | "horas">("notas");
  const [exams, setExams] = useState<Record<string, any>>({}), [ses, setSes] = useState<Record<string, { list?: { done?: boolean }[] }>>({});
  useEffect(() => { loadCol("exams").then(setExams).catch(() => {}); loadCol("sessions").then(setSes).catch(() => {}); }, []);
  if (!ready) return <main><p>Cargando…</p></main>;
  const first = fromIso(m + "-01"), off = (first.getDay() + 6) % 7, n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells = [...Array(off).fill(null), ...Array.from({ length: n }, (_, i) => `${m}-${String(i + 1).padStart(2, "0")}`)];
  const shift = (k: number) => setM(isoDate(new Date(first.getFullYear(), first.getMonth() + k, 1)).slice(0, 7));
  const vals = cells.filter(Boolean).map((i) => days[i!]).filter(Boolean).map((d) => notaOf(d, H, Q));
  const avg = vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : null;
  return <main>
    <div className="daybar"><button className="navbtn" onClick={() => shift(-1)} aria-label="Mes anterior">‹</button>
      <div className="date"><h1 style={{ fontSize: 26 }}>{first.toLocaleDateString("es-ES", { month: "long", year: "numeric" })}</h1><p>{avg == null ? "Sin días registrados" : `Media: ${avg.toLocaleString("es-ES")}/10 · ${vals.length} días`}</p></div>
      <button className="navbtn" onClick={() => shift(1)} aria-label="Mes siguiente">›</button></div>
    <div className="add" role="group" aria-label="Qué colorear"><button type="button" aria-pressed={view === "notas"} onClick={() => setView("notas")}>Notas</button><button type="button" aria-pressed={view === "horas"} onClick={() => setView("horas")}>Horas de estudio</button></div>
    <section className="card"><div className="heat" role="grid" aria-label="Notas del mes">
      {["L", "M", "X", "J", "V", "S", "D"].map((d) => <b key={d}>{d}</b>)}
      {cells.map((iso, i) => { if (!iso) return <i key={i} />; const d = days[iso], nt = d ? notaOf(d, H, Q) : null, exam = Object.values(exams).find((e: any) => e.date === iso), sl = ses[iso]?.list ?? [];
        const hh = (d?.hours?.et ?? 0), bg = view === "horas" ? (hh > 0 ? `color-mix(in srgb, var(--accent) ${15 + heatLevel(hh) * 17}%, var(--panel))` : "transparent") : nt == null ? "transparent" : `color-mix(in srgb, var(--accent) ${Math.round(15 + nt * 8.5)}%, var(--panel))`;
        return <Link key={iso} href={`/?d=${iso}`} style={{ background: bg, outline: iso === today ? "2px solid var(--accent)" : exam ? "2px solid #D13B3B" : undefined, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: 1.1 }} aria-label={`${iso}${nt == null ? ", sin datos" : `, nota ${nt}`}${exam ? `, examen de ${exam.subject}` : ""}${view === "horas" && hh ? `, ${hh} horas de estudio` : ""}`}>{+iso.slice(8)}{view === "horas" && <>{hh > 0 && <small>📚{hh}</small>}{d?.hours?.at ? <small>{langIcon()}{Math.round(d.hours.at * 60)}</small> : null}{sl.length > 0 && <small>📝{sl.filter((x) => x.done).length}/{sl.length}</small>}</>}{exam && <small aria-hidden>🎓</small>}</Link>; })}
    </div></section>
    <HorasCal days={days} setDays={setDays} month={m} /><DatosEstudio days={days} exams={exams} /><Sesiones /></main>;
}
