"use client";
// Pestaña oculta (sin enlace en el menú): se abre por URL. Información educativa, no recomendación de inversión.
import { useEffect, useState } from "react";
import { maxDrawdown, range52, rsi, signals, sma, volatility } from "@midia/core";
import { loadCol, putDoc } from "@midia/ui/lib/store";

type Pos = { symbol: string; qty: number; cost: number }; type Row = { symbol: string; closes?: number[]; cur?: string; err?: string };
const f = (n: number | null | undefined, d = 2) => (n == null ? "–" : n.toLocaleString("es-ES", { maximumFractionDigits: d }));
export default function Acciones() {
  const [port, setPort] = useState<Pos[]>([]), [rows, setRows] = useState<Record<string, Row>>({}), [nf, setNf] = useState({ symbol: "", qty: "", cost: "" });
  useEffect(() => { loadCol("stocks").then((s) => setPort(s.state?.portfolio ?? [])).catch(() => {}); }, []);
  useEffect(() => { port.forEach((p) => rows[p.symbol] || fetch("/api/stocks?symbol=" + p.symbol).then(async (r) => { const j = await r.json(); setRows((x) => ({ ...x, [p.symbol]: r.ok ? { symbol: p.symbol, closes: j.closes, cur: j.cur } : { symbol: p.symbol, err: j.error } })); })); }, [port]); // eslint-disable-line
  const save = (p: Pos[]) => { setPort(p); putDoc("stocks", "state", { portfolio: p }); };
  const cost = port.reduce((a, p) => a + p.cost, 0);
  return <main><h1>Acciones</h1><p className="note" style={{ padding: "0 14px" }}>Información educativa, no recomendación de inversión.</p>
    <section className="card"><h2>Cartera <small>coste total {f(cost)}</small></h2>
      <form className="add" style={{ flexWrap: "wrap" }} onSubmit={(e) => { e.preventDefault(); const s = nf.symbol.trim().toUpperCase(); if (/^[A-Z0-9.:-]{1,12}$/.test(s)) { save([...port.filter((p) => p.symbol !== s), { symbol: s, qty: +nf.qty || 0, cost: +nf.cost || 0 }]); setNf({ symbol: "", qty: "", cost: "" }); } }}>
        <input value={nf.symbol} onChange={(e) => setNf({ ...nf, symbol: e.target.value })} placeholder="Símbolo (NVDA)" aria-label="Símbolo" /><input type="number" step="any" value={nf.qty} onChange={(e) => setNf({ ...nf, qty: e.target.value })} placeholder="Cantidad" aria-label="Cantidad" style={{ maxWidth: 100 }} /><input type="number" step="any" value={nf.cost} onChange={(e) => setNf({ ...nf, cost: e.target.value })} placeholder="Coste total" aria-label="Coste total" style={{ maxWidth: 110 }} /><button type="submit">Añadir</button></form></section>
    {port.map((p) => { const r = rows[p.symbol], c = r?.closes, last = c?.[c.length - 1], val = last != null ? last * p.qty : null, rg = c && range52(c);
      return <section className="card" key={p.symbol}><h2>{p.symbol} <small>{r?.cur}</small></h2>
        {r?.err ? <p className="msg" role="alert">{r.err}</p> : !c ? <p className="sub">Cargando…</p> : <div style={{ padding: "0 14px 10px" }}>
          <p>Precio <b>{f(last)}</b> · valor {f(val)} · {val != null && p.cost ? <b style={{ color: val >= p.cost ? "#2E9E5B" : "#D13B3B" }}>{f(((val - p.cost) / p.cost) * 100, 1)} %</b> : "–"}</p>
          <p className="sub">SMA 20/50/200: {f(sma(c, 20))} / {f(sma(c, 50))} / {f(sma(c, 200))} · RSI14 {f(rsi(c), 0)} · vol. {f(volatility(c), 0)} % · caída máx. {f(maxDrawdown(c), 0)} % · 52 sem. {f(rg?.lo)}–{f(rg?.hi)}</p>
          <ul>{signals(c).map((s) => <li key={s}>{s}</li>)}</ul></div>}
        <p style={{ padding: "0 12px" }}><button className="btn" onClick={() => save(port.filter((x) => x.symbol !== p.symbol))}>Quitar</button></p></section>; })}</main>;
}
