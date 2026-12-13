"use client";
import { useState } from "react";
import Link from "next/link";
import { PERSONAL as C, addDays, fromIso, isoDate, notaOf } from "@midia/core";
import { useDays } from "../../lib/useDays";
const H = C.habits.map(([k]) => k), Q = C.questions.map(([k]) => k);
export default function Calendario() {
  const { days, ready } = useDays(); const today = isoDate(new Date());
  const [m, setM] = useState(today.slice(0, 7));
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
    <section className="card"><div className="heat" role="grid" aria-label="Notas del mes">
      {["L", "M", "X", "J", "V", "S", "D"].map((d) => <b key={d}>{d}</b>)}
      {cells.map((iso, i) => { if (!iso) return <i key={i} />; const d = days[iso], nt = d ? notaOf(d, H, Q) : null;
        const bg = nt == null ? "transparent" : `color-mix(in srgb, var(--accent) ${Math.round(15 + nt * 8.5)}%, var(--panel))`;
        return <Link key={iso} href={`/?d=${iso}`} style={{ background: bg, outline: iso === today ? "2px solid var(--accent)" : undefined }} aria-label={`${iso}${nt == null ? ", sin datos" : `, nota ${nt}`}`}>{+iso.slice(8)}</Link>; })}
    </div></section></main>;
}
