"use client";
import { useState } from "react";
import { rankOf, habitIds, questionIds, C, addDays, cleanStreak, falls, isoDate, liarWeek, notaOf, pepiState, planPct, virtueAvg, tentName } from "@midia/core";
import { sinEmoji } from "../lib/texto";
import { useDays } from "../lib/useDays";
const H = habitIds, Q = questionIds;
export default function Historia() {
  const { days, ready } = useDays(), today = isoDate(new Date()), [pick, setPick] = useState(addDays(today, -1));
  if (!ready) return <main aria-busy="true"><p>Cargando…</p></main>;
  const w = Array.from({ length: 7 }, (_, i) => days[addDays(today, -i)]).filter(Boolean).map((d) => notaOf(d, H, Q)), lw = liarWeek(days, today), pp = planPct(days, today);
  return <main><h1>Historia</h1>
    <section className="card"><h2>Resumen de la semana</h2><p className="sub">Nota media 7 días: <b>{w.length ? (w.reduce((a, b) => a + b, 0) / w.length).toLocaleString("es-ES", { maximumFractionDigits: 1 }) : "–"}</b> · Plan de la mañana cumplido: <b>{pp == null ? "–" : pp + " %"}</b></p></section>
    <section className="card"><h2>{tentName()}</h2><ul>{C.pepis.map(([k, , l]) => <li key={k} style={{ padding: "6px 0" }}><b>{sinEmoji(l)}</b> · racha limpia <b>{cleanStreak(days, today, k)}</b> · caídas 7 d: {falls(days, today, k, 7)} · 30 d: {falls(days, today, k, 30)}
      <div aria-label="Últimos 14 días" role="img" className="tira">{Array.from({ length: 14 }, (_, i) => <i key={i} className={pepiState(days[addDays(today, -13 + i)], k) ?? undefined} />)}</div></li>)}</ul>
      <p className="sub">Últimos 7 días: mentira {lw.lie} · a espaldas {lw.gossip} · tentación evitada {lw.avoided}/{lw.tempted}</p></section>
    <section className="card" aria-labelledby="dd-t"><h2 id="dd-t">Elige un día</h2>
      <div className="add"><button type="button" aria-label="Día anterior" onClick={() => setPick(addDays(pick, -1))}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m15 5-7 7 7 7" /></svg></button><input type="date" max={today} value={pick} onChange={(e) => e.target.value && setPick(e.target.value)} aria-label="Fecha" /><button type="button" aria-label="Día siguiente" disabled={pick >= today} onClick={() => setPick(addDays(pick, 1))}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 5 7 7-7 7" /></svg></button></div>
      {(() => { const d: any = days[pick]; if (!d) return <p className="empty">Sin datos ese día.</p>; const n = notaOf(d, H, Q), pm = d.routine?.pm ?? {}, am = d.routine?.am ?? {}, lines: string[] = (am.plan ?? "").split("\n").map((x: string) => x.trim()).filter(Boolean), rev = pm.review ?? {};
        return <ul>
          <li><b>{n.toLocaleString("es-ES", { maximumFractionDigits: 1 })}/10</b> · {sinEmoji(rankOf(n))}{d.mood ? ` · ánimo ${d.mood}/5` : ""}</li>
          {lines.length > 0 && <li>Plan: <ul>{lines.map((l, i) => <li key={i}>{l}{rev[i] === true ? " · hecho" : rev[i] === false ? " · no hecho" : ""}</li>)}</ul></li>}
          {d.pepi && <li>{C.pepis.filter(([k]) => k !== "liar" && d.pepi[k]).map(([k, , l]) => `${sinEmoji(l)}: ${d.pepi[k] === "ok" ? "OK" : "caí"}`).join(" · ")}{d.pepi.liar ? ` · Mentir: ${d.pepi.liar === "ok" ? "OK" : "caí"}` : ""}</li>}
          {am.promise && <li>Promesa: {C.promises.filter(([k]) => am.promise[k]).map(([k, q]) => `${q.replace(/^¿|\?$/g, "")}: ${am.promise[k] === "si" ? "sí" : "no"}`).join(" · ")}</li>}
          {d.liar && <li>Mentiras: mentir {d.liar.lie ?? "–"} · hablar mal {d.liar.gossip ?? "–"} · tentación evitada {d.liar.tempt ?? "–"}</li>}
          {d.edits?.length > 0 && <li>Corregido: {d.edits.map((e: any) => e.reason).join("; ")}</li>}
          {d.v && <li>Virtudes: {C.virtues.filter(([k]) => d.v[k]?.s).map(([k, l]) => `${l} ${d.v[k].s}/5${d.v[k].t ? ` («${d.v[k].t}»)` : ""}`).join(" · ")}</li>}
          {pm.win && <li>Salió bien: {pm.win}</li>}{pm.fail && <li>Falló: {pm.fail}</li>}{d.journal && <li><i>{d.journal}</i></li>}</ul>; })()}</section>
    <section className="card"><h2>Virtudes · últimos 7 días</h2><ul>{C.virtues.map(([k, l]) => { const v = virtueAvg(days, today, k); return <li key={k} style={{ padding: "4px 0" }}>{l}: <b>{v.cur == null ? "–" : v.cur.toFixed(1)}</b> {v.delta != null && (v.delta > 0.05 ? <span className="chip ok">sube {v.delta.toFixed(1)}</span> : v.delta < -0.05 ? <span className="chip">baja {Math.abs(v.delta).toFixed(1)}</span> : "=")}</li>; })}</ul></section></main>;
}
