"use client";
import { C, daysLeft, isoDate, studyStats, type Days } from "@midia/core";
const f1 = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 1 });
function Bars({ v, label, unit }: { v: number[]; label: string; unit: string }) {
  const m = Math.max(...v, 0.01); return <div role="img" aria-label={`${label}: máximo ${f1(m)} ${unit}`} style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 56 }}>{v.map((x, i) => <i key={i} style={{ flex: 1, height: `${Math.max(2, (x / m) * 100)}%`, background: "var(--pri)", opacity: x ? 1 : 0.2, borderRadius: 2 }} />)}</div>;
}
/** Datos de estudio y próximos exámenes. */
export default function DatosEstudio({ days, exams }: { days: Days; exams: Record<string, any> }) {
  const today = isoDate(new Date()), s = studyStats(days, today), next = Object.values(exams).filter((e: any) => e.date >= today).sort((a: any, b: any) => a.date.localeCompare(b.date)).slice(0, 4), diff = s.week - s.prevWeek, idi = C.features?.tutor !== false && s.aleman30.some((x) => x.v > 0);
  if (!next.length && !s.total && !idi) return null;
  return <section className="card" aria-labelledby="ds-t"><h2 id="ds-t">{s.total > 0 ? "Resumen del estudio" : "Próximos exámenes"}</h2>
    {next.length > 0 && <ul>{next.map((e: any, i) => <li key={i} style={{ padding: "2px 0" }}>{e.subject} · {e.title} <small>({daysLeft(e.date, today)} d)</small></li>)}</ul>}
    {s.total > 0 && <dl className="dat"><div><dt>Esta semana</dt><dd>{f1(s.week)} h</dd></div>
      <div><dt>Frente a la pasada, mismo tramo</dt><dd>{diff >= 0 ? "+" : "−"}{f1(Math.abs(diff))} h</dd></div>
      <div><dt>Media por día estudiado</dt><dd>{f1(s.avgDay)} h</dd></div>
      <div><dt>Días seguidos estudiando</dt><dd>{s.streak}</dd></div>
      {s.best && <div><dt>Mejor día, el {new Date(s.best.d + "T12:00").toLocaleDateString("es-ES", { day: "numeric", month: "short" })}</dt><dd>{f1(s.best.v)} h</dd></div>}
      {s.productivity != null && <div><dt>Horas productivas</dt><dd>{Math.round(s.productivity * 100)} %</dd></div>}
      <div><dt>Total</dt><dd>{f1(s.total)} h</dd></div></dl>}
    {s.total > 0 && <><h3>Estudio, últimos 30 días</h3><Bars v={s.estudio30.map((x) => x.v)} label="Horas de estudio, 30 días" unit="h" /></>}
    {idi && <><h3>Idioma, últimos 30 días</h3><Bars v={s.aleman30.map((x) => x.v)} label="Minutos de idioma, 30 días" unit="min" /></>}
    {s.total > 0 && <><h3>Media por día de la semana</h3><Bars v={s.dow} label="Media por día de la semana (L a D)" unit="h" /><p className="sub" style={{ display: "flex", justifyContent: "space-around" }}>{"LMXJVSD".split("").map((d) => <span key={d}>{d}</span>)}</p></>}</section>;
}
