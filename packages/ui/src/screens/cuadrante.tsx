"use client";
import Cabecera from "../components/Cabecera";
import { useEffect, useState } from "react";
import { isoDate } from "@midia/core";
import { useDays } from "../lib/useDays";
import { loadCol, patchDay, putDoc } from "../lib/store";

type Item = { id: string; text: string; q: string; done?: boolean; at: number };
const Q: [string, string, string][] = [["nd", "Necesaria y divertida", "La más valiosa: conviene reservarle tiempo."], ["na", "Necesaria y aburrida", "Conviene hacerla primero o con un horario fijo."], ["id", "Innecesaria y divertida", "Con moderación, como recompensa."], ["ia", "Innecesaria y aburrida", "Conviene eliminarla o delegarla."]];
export default function Cuadrante() {
  const today = isoDate(new Date()), { days, ready, setDays } = useDays(), [items, setItems] = useState<Item[]>([]), [t, setT] = useState(""), [q, setQ] = useState("nd"), [rs, setRs] = useState(false);
  useEffect(() => { loadCol("quad").then((c) => setItems(c.main?.items ?? [])).catch(() => {}); }, []);
  const save = (l: Item[]) => { setItems(l); putDoc("quad", "main", { items: l }); };
  const tasks: any[] = (days[today]?.tasks as any[]) ?? [];
  const classify = (i: number, v: string) => { const n = tasks.map((x, j) => (j === i ? { ...x, q: v } : x)); setDays((p) => ({ ...p, [today]: { ...p[today], tasks: n } })); patchDay(today, days[today] ?? {}, ["tasks"], n); };
  if (!ready) return <main aria-busy="true"><p>Cargando…</p></main>;
  return <main><Cabecera><h1 className="hl">Cuadrante</h1></Cabecera>
    <form className="add" onSubmit={(e) => { e.preventDefault(); const v = t.trim(); if (v) { save([...items, { id: "q" + Date.now().toString(36), text: v.slice(0, 120), q, at: Date.now() }]); setT(""); } }}>
      <input value={t} onChange={(e) => setT(e.target.value)} placeholder="Actividad" aria-label="Actividad" maxLength={120} /><select value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cuadrante">{Q.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select><button type="submit">Añadir</button></form>
    {Q.map(([k, l, tip]) => <section className="card" key={k}><h2>{l}</h2><p className="sub">{tip}</p><ul>
      {items.filter((x) => x.q === k).map((x) => <li key={x.id}><label className="row"><input type="checkbox" checked={!!x.done} onChange={(ev) => save(items.map((y) => (y.id === x.id ? { ...y, done: ev.target.checked } : y)))} /><span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="label">{x.text}</span>
        <select aria-label={`Mover ${x.text}`} value={x.q} onChange={(ev) => save(items.map((y) => (y.id === x.id ? { ...y, q: ev.target.value } : y)))} style={{ minHeight: 44 }}>{Q.map(([kk, l]) => <option key={kk} value={kk}>{l}</option>)}</select></label></li>)}
      {tasks.map((x, i) => x.q === k && <li key={"t" + i} style={{ padding: "4px 0" }}>{x.text}</li>)}</ul></section>)}
    {tasks.some((x) => !x.q) && <details className="card"><summary>Tareas de hoy sin clasificar</summary><ul>{tasks.map((x, i) => !x.q && <li key={i} style={{ padding: "4px 0" }}>{x.text} <select aria-label={`Clasificar ${x.text}`} value="" onChange={(e) => e.target.value && classify(i, e.target.value)} style={{ minHeight: 44 }}><option value="">Elegir…</option>{Q.map(([kk, l]) => <option key={kk} value={kk}>{l}</option>)}</select></li>)}</ul></details>}
    <p><button className="btn" onClick={() => { if (!rs) { setRs(true); setTimeout(() => setRs(false), 3000); } else { save([]); setRs(false); } }}>{rs ? "Pulsa otra vez para reiniciar" : "Reiniciar cuadrante"}</button></p></main>;
}
