"use client";
import Cabecera from "../components/Cabecera";
import { apiFetch } from "../lib/api";
import { useEffect, useState } from "react";
import { addDays, isoDate, mondayOf } from "@midia/core";
import { useDays } from "../lib/useDays";
import { loadCol, patchDoc } from "../lib/store";

type Item = { t: string; principio?: string; como?: string };
type CW = { mine?: string; reto?: string; retoDone?: boolean; ai?: { at: string; resumen?: string; victorias?: Item[]; cagadas?: Item[]; patrones?: string[]; semana?: string[]; frase?: string } };

export default function Comunicacion() {
  const today = isoDate(new Date()), [mon, setMon] = useState(mondayOf(today));
  const { days, ready } = useDays(); const [all, setAll] = useState<Record<string, CW>>({}), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  useEffect(() => { loadCol("commweek").then(setAll).catch(() => {}); }, []);
  const cw = all[mon] ?? {}, locked = today > addDays(mon, 7); // editable hasta el lunes siguiente
  // Por campo (mine / reto / retoDone / ai): el análisis de la IA y tu texto no se pisan.
  const save = (n: CW, k: keyof CW) => { setAll((p) => ({ ...p, [mon]: n })); patchDoc("commweek", mon, [k], n[k] ?? null).catch(() => setErr("No se pudo guardar.")); };
  const rows = Array.from({ length: 7 }, (_, i) => addDays(mon, i)).map((d) => ({ d, pm: (days[d]?.routine as any)?.pm as { win?: string; fail?: string } | undefined })).filter((r): r is { d: string; pm: { win?: string; fail?: string } } => !!(r.pm?.win || r.pm?.fail));
  const prevReto = all[addDays(mon, -7)]?.reto;
  const analyse = async () => {
    setBusy(true); setErr("");
    try {
      const r = await apiFetch("/api/ai/comunicacion", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ wins: rows.map((x) => x.pm.win).filter(Boolean), fails: rows.map((x) => x.pm.fail).filter(Boolean), mine: cw.mine }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error ?? "Error de la IA.");
      save({ ...cw, ai: { ...j.ai, at: new Date().toISOString() } }, "ai");
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  const fmt = (d: string) => new Date(d + "T12:00").toLocaleDateString("es-ES", { weekday: "short", day: "numeric" });
  const list = (t: string, xs?: Item[]) => xs?.length ? <><h3>{t}</h3><ul>{xs.map((x, i) => <li key={i} style={{ padding: "4px 0" }}>{x.t}<br /><small>{x.principio} · {x.como}</small></li>)}</ul></> : null;
  if (!ready) return <main aria-busy="true"><p>Cargando…</p></main>;
  return <main><Cabecera><h1 className="hl">Comunicación</h1></Cabecera>
    <nav className="sub" style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between" }}><button className="ib" onClick={() => setMon(addDays(mon, -7))} aria-label="Semana anterior"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m15 5-7 7 7 7" /></svg></button><span>Semana del {fmt(mon)}</span><button className="ib" disabled={mon >= mondayOf(today)} onClick={() => setMon(addDays(mon, 7))} aria-label="Semana siguiente"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 5 7 7-7 7" /></svg></button></nav>
    {prevReto && <section className="card"><h2>Reto de esta semana</h2><label className="row"><input type="checkbox" checked={!!cw.retoDone} disabled={locked} onChange={(e) => save({ ...cw, retoDone: e.target.checked }, "retoDone")} /><span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="label">{prevReto}</span></label></section>}
    <section className="card"><h2>Aciertos y errores</h2>
      {rows.length ? <ul>{rows.map(({ d, pm }) => <li key={d} style={{ padding: "4px 0" }}><b>{fmt(d)}</b>{pm.win && <div>Salió bien: {pm.win}</div>}{pm.fail && <div>Falló: {pm.fail}</div>}</li>)}</ul> : <p className="empty">Aún no hay anotaciones en la rutina de noche.</p>}</section>
    <section className="card"><h2>Mi resumen</h2><div><textarea rows={5} maxLength={4000} disabled={locked} value={cw.mine ?? ""} onChange={(e) => save({ ...cw, mine: e.target.value }, "mine")} aria-label="Mi resumen de la semana" style={{ width: "100%" }} /></div>
      <h2>Reto para la semana siguiente</h2><div><input maxLength={200} disabled={locked} value={cw.reto ?? ""} onChange={(e) => save({ ...cw, reto: e.target.value }, "reto")} aria-label="Reto para la semana siguiente" style={{ width: "100%" }} /></div></section>
    <section className="card"><h2>Análisis (Carnegie)</h2><p><button className="btn" onClick={analyse} disabled={busy || locked}>{busy ? "Analizando…" : cw.ai ? "Rehacer análisis" : "Analizar la semana"}</button></p>
      {err && <p className="msg" role="alert">{err}</p>}
      {cw.ai && <div>{cw.ai.resumen && <p>{cw.ai.resumen}</p>}{list("Aciertos", cw.ai.victorias)}{list("Errores", cw.ai.cagadas)}
        {cw.ai.patrones?.length ? <><h3>Patrones</h3><ul>{cw.ai.patrones.map((p, i) => <li key={i} style={{ padding: "2px 0" }}>{p}</li>)}</ul></> : null}
        {cw.ai.semana?.length ? <><h3>Para la semana</h3><ul>{cw.ai.semana.map((p, i) => <li key={i} style={{ padding: "2px 0" }}>{p}</li>)}</ul></> : null}
        {cw.ai.frase && <p className="note">“{cw.ai.frase}”</p>}</div>}</section></main>;
}
