"use client";
import { useState } from "react";
import { rankOf, habitIds, questionIds, C, addDays, cleanStreak, falls, isoDate, liarWeek, notaOf, pepiState, planPct, virtueAvg, tentName } from "@midia/core";
import { sinEmoji } from "../lib/texto";
import { useDays } from "../lib/useDays";
const H = habitIds, Q = questionIds, fmt1 = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 1 });
export default function Historia() {
  const { days, ready } = useDays(), today = isoDate(new Date()), [pick, setPick] = useState(addDays(today, -1));
  if (!ready) return <main aria-busy="true"><p>Cargando…</p></main>;
  const w = Array.from({ length: 7 }, (_, i) => days[addDays(today, -i)]).filter(Boolean).map((d) => notaOf(d, H, Q)), lw = liarWeek(days, today), pp = planPct(days, today);
  return <main><h1>Historia</h1>
    <section className="card"><h2>Últimos 7 días</h2><dl className="dat"><div><dt>Nota media</dt><dd>{w.length ? (w.reduce((a, b) => a + b, 0) / w.length).toLocaleString("es-ES", { maximumFractionDigits: 1 }) : "–"}</dd></div>{pp != null && <div><dt>Plan de la mañana cumplido</dt><dd>{pp} %</dd></div>}{C.pepis.some(([k]) => k === "liar") && <><div><dt>Faltas a la verdad</dt><dd>{lw.lie}</dd></div><div><dt>Hablar mal de alguien</dt><dd>{lw.gossip}</dd></div></>}{lw.tempted > 0 && <div><dt>Tentaciones evitadas</dt><dd>{lw.avoided} de {lw.tempted}</dd></div>}</dl></section>
    <section className="card"><h2>{tentName()}</h2><ul>{C.pepis.map(([k, , l]) => <li key={k} className="fuga"><p className="ti">{sinEmoji(l)}<span>{((n) => `${n} ${n === 1 ? "día sin recaer" : "días sin recaer"}`)(cleanStreak(days, today, k))}</span></p>
      <div aria-label="Últimos 14 días" role="img" className="tira">{Array.from({ length: 14 }, (_, i) => <i key={i} className={pepiState(days[addDays(today, -13 + i)], k) ?? undefined} />)}</div>
      {falls(days, today, k, 30) > 0 && <p className="sub">{falls(days, today, k, 30)} {falls(days, today, k, 30) === 1 ? "recaída" : "recaídas"} en 30 días, {falls(days, today, k, 7)} en los últimos 7</p>}</li>)}</ul></section>
    <section className="card" aria-labelledby="dd-t"><h2 id="dd-t">Consultar un día</h2>
      <div className="add"><button type="button" aria-label="Día anterior" onClick={() => setPick(addDays(pick, -1))}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m15 5-7 7 7 7" /></svg></button><input type="date" max={today} value={pick} onChange={(e) => e.target.value && setPick(e.target.value)} aria-label="Fecha" /><button type="button" aria-label="Día siguiente" disabled={pick >= today} onClick={() => setPick(addDays(pick, 1))}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 5 7 7-7 7" /></svg></button></div>
      {(() => { const d: any = days[pick]; if (!d) return <p className="empty">Sin datos ese día.</p>; const n = notaOf(d, H, Q), pm = d.routine?.pm ?? {}, am = d.routine?.am ?? {}, lines: string[] = (am.plan ?? "").split("\n").map((x: string) => x.trim()).filter(Boolean), rev = pm.review ?? {}, win = d.comm?.win || pm.win, fail = d.comm?.fail || pm.fail; // la rutina de noche las guarda en `comm`; las importadas vienen en `pm`
       
        return <ul>
          <li><b>{n.toLocaleString("es-ES", { maximumFractionDigits: 1 })}/10</b> · {sinEmoji(rankOf(n))}{d.mood ? ` · ánimo ${d.mood}/5` : ""}</li>
          {lines.length > 0 && <li>Plan: <ul>{lines.map((l, i) => <li key={i}>{l}{rev[i] === true ? " · hecho" : rev[i] === false ? " · no hecho" : ""}</li>)}</ul></li>}
          {d.pepi && <li>{C.pepis.filter(([k]) => k !== "liar" && d.pepi[k]).map(([k, , l]) => `${sinEmoji(l)}: ${d.pepi[k] === "ok" ? "evitado" : "no evitado"}`).join(" · ")}{d.pepi.liar ? ` · Faltar a la verdad: ${d.pepi.liar === "ok" ? "evitado" : "no evitado"}` : ""}</li>}
          {am.promise && <li>Promesa: {C.promises.filter(([k]) => am.promise[k]).map(([k, q]) => `${q.replace(/^¿|\?$/g, "")}: ${am.promise[k] === "si" ? "sí" : "no"}`).join(" · ")}</li>}
          {d.liar && <li>Sinceridad: falté a la verdad {d.liar.lie ?? "–"} · hablar mal {d.liar.gossip ?? "–"} · tentación evitada {d.liar.tempt ?? "–"}</li>}
          {d.edits?.length > 0 && <li>Corregido: {d.edits.map((e: any) => e.reason).join("; ")}</li>}
          {d.v && <li>Virtudes: {C.virtues.filter(([k]) => d.v[k]?.s).map(([k, l]) => `${l} ${d.v[k].s}/5${d.v[k].t ? ` («${d.v[k].t}»)` : ""}`).join(" · ")}</li>}
          {win && <li>Aspectos positivos: {win}</li>}{fail && <li>Por mejorar: {fail}</li>}{d.journal && <li><i>{d.journal}</i></li>}</ul>; })()}</section>
    {C.virtues.some(([k]) => virtueAvg(days, today, k).cur != null) && <section className="card"><h2>Virtudes esta semana</h2><dl className="dat">{C.virtues.map(([k, l]) => { const v = virtueAvg(days, today, k); return v.cur == null ? null : <div key={k}><dt>{l}</dt><dd>{v.delta != null && Math.abs(v.delta) > 0.05 && <small>{v.delta > 0 ? "sube" : "baja"} {fmt1(Math.abs(v.delta))}</small>}{fmt1(v.cur)}</dd></div>; })}</dl></section>}</main>;
}
