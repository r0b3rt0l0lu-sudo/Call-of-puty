"use client";
// Pestaña oculta (sin enlace en el menú): se abre por URL. Información educativa, no recomendación de inversión.
import { useEffect, useState } from "react";
import { maxDrawdown, range52, reviewDelta, rsi, signals, sma, smaSeries, volatility, isoDate, type Review } from "@midia/core";
import { loadCol, putDoc } from "@midia/ui/lib/store";

type Pos = { symbol: string; qty: number; cost: number }; type Row = { symbol: string; closes?: number[]; cur?: string; err?: string };
function Chart({ c }: { c: number[] }) {
  const w = c.slice(-120), s50 = smaSeries(c, 50).slice(-120), all = [...w, ...s50.filter((x): x is number => x != null)], lo = Math.min(...all), hi = Math.max(...all), X = (i: number) => (i / Math.max(1, w.length - 1)) * 300, Y = (v: number) => 70 - ((v - lo) / Math.max(1e-9, hi - lo)) * 64;
  const path = (a: (number | null)[]) => a.map((v, i) => (v == null ? "" : `${i && a[i - 1] != null ? "L" : "M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`)).join("");
  return <svg viewBox="0 0 300 76" role="img" aria-label={`Precio de los últimos ${w.length} días y su media de 50: de ${lo.toFixed(2)} a ${hi.toFixed(2)}`} style={{ width: "100%" }}><path d={path(w)} fill="none" stroke="var(--accent)" strokeWidth="1.6" /><path d={path(s50)} fill="none" stroke="#D9A400" strokeWidth="1.2" strokeDasharray="3 2" /></svg>;
}
const f = (n: number | null | undefined, d = 2) => (n == null ? "–" : n.toLocaleString("es-ES", { maximumFractionDigits: d }));
export default function Acciones() {
  const [port, setPort] = useState<Pos[]>([]), [rows, setRows] = useState<Record<string, Row>>({}), [nf, setNf] = useState({ symbol: "", qty: "", cost: "" });
  useEffect(() => { loadCol("stocks").then((s) => setPort(s.state?.portfolio ?? [])).catch(() => {}); }, []);
  useEffect(() => { port.forEach((p) => rows[p.symbol] || fetch("/api/stocks?symbol=" + p.symbol).then(async (r) => { const j = await r.json(); setRows((x) => ({ ...x, [p.symbol]: r.ok ? { symbol: p.symbol, closes: j.closes, cur: j.cur } : { symbol: p.symbol, err: j.error } })); })); }, [port]); // eslint-disable-line
  const save = (p: Pos[]) => { setPort(p); putDoc("stocks", "state", { portfolio: p, reviews }); };
  const cost = port.reduce((a, p) => a + p.cost, 0), [reviews, setReviews] = useState<Review[]>([]), [ai, setAi] = useState(""), [aiErr, setAiErr] = useState("");
  useEffect(() => { loadCol("stocks").then((s) => setReviews(s.state?.reviews ?? [])).catch(() => {}); }, []);
  const value = port.reduce((a, p) => { const c = rows[p.symbol]?.closes; return a + (c ? c[c.length - 1] * p.qty : 0); }, 0), loaded = port.length > 0 && port.every((p) => rows[p.symbol]?.closes);
  const review = () => { const r = [...reviews.filter((x) => x.date !== isoDate(new Date())), { date: isoDate(new Date()), value: Math.round(value * 100) / 100, cost }].slice(-52); setReviews(r); putDoc("stocks", "state", { portfolio: port, reviews: r }); };
  const analyse = async () => { setAiErr(""); setAi(""); const r = await fetch("/api/ai/acciones", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data: port.map((p) => { const c = rows[p.symbol]?.closes; return c ? { simbolo: p.symbol, precio: c[c.length - 1], sma50: sma(c, 50), sma200: sma(c, 200), rsi14: rsi(c), volatilidad: volatility(c), caidaMax: maxDrawdown(c) } : { simbolo: p.symbol }; }) }) }); const j = await r.json(); r.ok ? setAi(j.text) : setAiErr(j.error); };
  return <main><h1>Acciones</h1><p className="note" style={{ padding: "0 14px" }}>Información educativa, no recomendación de inversión.</p>
    <section className="card"><h2>Cartera <small>coste total {f(cost)}</small></h2>
      <form className="add" style={{ flexWrap: "wrap" }} onSubmit={(e) => { e.preventDefault(); const s = nf.symbol.trim().toUpperCase(); if (/^[A-Z0-9.:-]{1,12}$/.test(s)) { save([...port.filter((p) => p.symbol !== s), { symbol: s, qty: +nf.qty || 0, cost: +nf.cost || 0 }]); setNf({ symbol: "", qty: "", cost: "" }); } }}>
        <input value={nf.symbol} onChange={(e) => setNf({ ...nf, symbol: e.target.value })} placeholder="Símbolo (NVDA)" aria-label="Símbolo" /><input type="number" step="any" value={nf.qty} onChange={(e) => setNf({ ...nf, qty: e.target.value })} placeholder="Cantidad" aria-label="Cantidad" style={{ maxWidth: 100 }} /><input type="number" step="any" value={nf.cost} onChange={(e) => setNf({ ...nf, cost: e.target.value })} placeholder="Coste total" aria-label="Coste total" style={{ maxWidth: 110 }} /><button type="submit">Añadir</button></form></section>
    {loaded && <section className="card"><h2>Evolución semanal</h2><p style={{ padding: "0 12px" }}><button className="btn" onClick={review}>Guardar revisión de hoy ({f(value)})</button> <button className="btn" onClick={analyse}>Análisis educativo (IA)</button></p>
      {aiErr && <p className="msg" role="alert">{aiErr}</p>}{ai && <p style={{ padding: "0 14px", whiteSpace: "pre-wrap" }}>{ai}</p>}
      <ul>{reviewDelta(reviews).reverse().map((r) => <li key={r.date} style={{ padding: "2px 14px" }}>{r.date} · {f(r.value)}{r.pct != null && <b style={{ color: r.pct >= 0 ? "#2E9E5B" : "#D13B3B" }}> {r.pct >= 0 ? "+" : ""}{f(r.pct, 1)} %</b>}</li>)}</ul></section>}
    {port.map((p) => { const r = rows[p.symbol], c = r?.closes, last = c?.[c.length - 1], val = last != null ? last * p.qty : null, rg = c && range52(c);
      return <section className="card" key={p.symbol}><h2>{p.symbol} <small>{r?.cur}</small></h2>
        {r?.err ? <p className="msg" role="alert">{r.err}</p> : !c ? <p className="sub">Cargando…</p> : <div style={{ padding: "0 14px 10px" }}>
          <p>Precio <b>{f(last)}</b> · valor {f(val)} · {val != null && p.cost ? <b style={{ color: val >= p.cost ? "#2E9E5B" : "#D13B3B" }}>{f(((val - p.cost) / p.cost) * 100, 1)} %</b> : "–"}</p>
          <p className="sub">SMA 20/50/200: {f(sma(c, 20))} / {f(sma(c, 50))} / {f(sma(c, 200))} · RSI14 {f(rsi(c), 0)} · vol. {f(volatility(c), 0)} % · caída máx. {f(maxDrawdown(c), 0)} % · 52 sem. {f(rg?.lo)}–{f(rg?.hi)}</p>
          <Chart c={c} /><ul>{signals(c).map((s) => <li key={s}>{s}</li>)}</ul></div>}
        <p style={{ padding: "0 12px" }}><button className="btn" onClick={() => save(port.filter((x) => x.symbol !== p.symbol))}>Quitar</button></p></section>; })}</main>;
}
