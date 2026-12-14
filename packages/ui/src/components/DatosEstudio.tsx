"use client";
import { daysLeft, isoDate, studyStats, type Days } from "@midia/core";
const f1 = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 1 });
function Bars({ v, label, unit }: { v: number[]; label: string; unit: string }) {
  const m = Math.max(...v, 0.01); return <div role="img" aria-label={`${label}: máximo ${f1(m)} ${unit}`} style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 56, padding: "0 12px" }}>{v.map((x, i) => <i key={i} style={{ flex: 1, height: `${Math.max(2, (x / m) * 100)}%`, background: "var(--accent)", opacity: x ? 1 : 0.2, borderRadius: 2 }} />)}</div>;
}
/** 📊 Datos de estudio y próximos exámenes. */
export default function DatosEstudio({ days, exams }: { days: Days; exams: Record<string, any> }) {
  const today = isoDate(new Date()), s = studyStats(days, today), next = Object.values(exams).filter((e: any) => e.date >= today).sort((a: any, b: any) => a.date.localeCompare(b.date)).slice(0, 4), diff = s.week - s.prevWeek;
  return <section className="card" aria-labelledby="ds-t"><h2 id="ds-t">📊 Datos</h2>
    {next.length > 0 && <ul>{next.map((e: any, i) => <li key={i} style={{ padding: "2px 14px" }}>🎓 {e.subject} · {e.title} <small>({daysLeft(e.date, today)} d)</small></li>)}</ul>}
    <ul style={{ padding: "0 14px" }}><li>Esta semana: <b>{f1(s.week)} h</b> ({diff >= 0 ? "+" : "−"}{f1(Math.abs(diff))} h frente a la pasada en el mismo tramo)</li>
      <li>Media por día estudiado: {f1(s.avgDay)} h · racha: {s.streak} {s.streak === 1 ? "día" : "días"}</li>
      <li>Mejor día: {s.best ? `${new Date(s.best.d + "T12:00").toLocaleDateString("es-ES", { day: "numeric", month: "short" })} (${f1(s.best.v)} h)` : "–"} · total: {f1(s.total)} h</li>
      <li>Productividad global: {s.productivity == null ? "–" : Math.round(s.productivity * 100) + " %"}</li></ul>
    <h3>Estudio · 30 días</h3><Bars v={s.estudio30.map((x) => x.v)} label="Horas de estudio, 30 días" unit="h" />
    <h3>Idioma · 30 días</h3><Bars v={s.aleman30.map((x) => x.v)} label="Minutos de idioma, 30 días" unit="min" />
    <h3>Media por día de la semana</h3><Bars v={s.dow} label="Media por día de la semana (L a D)" unit="h" /><p className="sub" style={{ display: "flex", justifyContent: "space-around" }}>{"LMXJVSD".split("").map((d) => <span key={d}>{d}</span>)}</p></section>;
}
