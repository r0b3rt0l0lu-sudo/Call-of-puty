"use client";
import { PERSONAL as C, addDays, cleanStreak, falls, isoDate, liarWeek, notaOf, pepiState, planPct, virtueAvg } from "@midia/core";
import { useDays } from "../../lib/useDays";
const H = C.habits.map(([k]) => k), Q = C.questions.map(([k]) => k);
export default function Historia() {
  const { days, ready } = useDays(), today = isoDate(new Date());
  if (!ready) return <main><p>Cargando…</p></main>;
  const w = Array.from({ length: 7 }, (_, i) => days[addDays(today, -i)]).filter(Boolean).map((d) => notaOf(d, H, Q)), lw = liarWeek(days, today), pp = planPct(days, today);
  const dot = (s: string | null) => (s === "ok" ? "🟢" : s === "fall" ? "🔴" : "⚪");
  return <main><h1>Historia</h1>
    <section className="card"><h2>Resumen de la semana</h2><p className="sub">Nota media 7 días: <b>{w.length ? (w.reduce((a, b) => a + b, 0) / w.length).toLocaleString("es-ES", { maximumFractionDigits: 1 }) : "–"}</b> · Plan de la mañana cumplido: <b>{pp == null ? "–" : pp + " %"}</b></p></section>
    <section className="card"><h2>Los 5 pepis</h2><ul>{C.pepis.map(([k, e, l]) => <li key={k} style={{ padding: "6px 14px" }}><b>{e} {l}</b> · racha limpia <b>{cleanStreak(days, today, k)}</b> · caídas 7 d: {falls(days, today, k, 7)} · 30 d: {falls(days, today, k, 30)}
      <div aria-label="Últimos 14 días" role="img">{Array.from({ length: 14 }, (_, i) => dot(pepiState(days[addDays(today, -13 + i)], k))).join("")}</div></li>)}</ul>
      <p className="sub">🤥 Últimos 7 días: mentira {lw.lie} · a espaldas {lw.gossip} · tentación evitada {lw.avoided}/{lw.tempted}</p></section>
    <section className="card"><h2>Virtudes · últimos 7 días</h2><ul>{C.virtues.map(([k, l]) => { const v = virtueAvg(days, today, k); return <li key={k} style={{ padding: "4px 14px" }}>{l}: <b>{v.cur == null ? "–" : v.cur.toFixed(1)}</b> {v.delta != null && (v.delta > 0.05 ? <span aria-label="sube">▲ {v.delta.toFixed(1)}</span> : v.delta < -0.05 ? <span aria-label="baja">▼ {Math.abs(v.delta).toFixed(1)}</span> : "=")}</li>; })}</ul></section></main>;
}
