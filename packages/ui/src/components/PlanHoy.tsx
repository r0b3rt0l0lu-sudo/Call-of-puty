"use client";
import { apiFetch } from "../lib/api";
import { useState } from "react";
import { addDays, daysLeft, isoDate, mondayOf, pendingRev, type Rev, type Days, type Week } from "@midia/core";
import { patchDay } from "../lib/store";

type Item = { cat: string; text: string; why?: string; done?: boolean };
/** Plan de hoy para tu semana (IA): usa objetivos, disruptivos, reto y exámenes próximos. */
export default function PlanHoy({ days, setDays, weeks, reto, exams }: { days: Days; setDays: (u: (d: Days) => Days) => void; weeks: Record<string, Week>; reto?: string; exams: Record<string, any> }) {
  const today = isoDate(new Date()), plan = (days[today] as any)?.wplan as { at?: string; by?: string; items: Item[] } | undefined, [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const write = (p: object) => { setDays((d) => ({ ...d, [today]: { ...d[today], wplan: p } })); return patchDay(today, days[today] ?? {}, ["wplan"], p).catch(() => setErr("No se pudo guardar.")); };
  const gen = async () => { setBusy(true); setErr(""); try {
    const w = weeks[mondayOf(today)] ?? {}, ctx = { hoy: today, objetivos: Object.fromEntries(Object.entries(w.cats ?? {}).map(([c, l]) => [c, (l as any[]).filter((g) => !g.done).map((g) => g.text)])), revision: pendingRev(w.rev as Rev), disruptivos: (w.big ?? []).filter((g) => !g.done).map((g) => g.text), reto,
      examenes: Object.values(exams).filter((e: any) => e.date >= today).slice(0, 4).map((e: any) => ({ asignatura: e.subject, titulo: e.title, dias: daysLeft(e.date, today) })) };
    const r = await apiFetch("/api/ai/plan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "dia", ctx }) }); const j = await r.json(); if (!r.ok) throw new Error(j.error ?? "Error de la IA.");
    await write({ at: new Date().toISOString(), by: "ia", items: j.items });
  } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } };
  const tick = (i: number, v: boolean) => plan && write({ ...plan, items: plan.items.map((x, j) => (j === i ? { ...x, done: v } : x)) });
  return <section className="card" aria-labelledby="pd-t"><h2 id="pd-t">Plan de hoy para tu semana</h2>
    <ul>{plan?.items?.map((x, i) => <li key={i}><label className="row"><input type="checkbox" checked={!!x.done} onChange={(e) => tick(i, e.target.checked)} /><span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="label"><small>{x.cat}</small> {x.text}{x.why && <small> · {x.why}</small>}</span></label></li>)}</ul>
    <p style={{ padding: "0 12px" }}><button className="btn" onClick={gen} disabled={busy}>{busy ? "Trazando…" : plan ? "Rehacer" : "Trazar"}</button></p>{err && <p className="msg" role="alert">{err}</p>}</section>;
}
