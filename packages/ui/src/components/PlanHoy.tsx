"use client";
import { apiFetch } from "../lib/api";
import { useState } from "react";
import { addDays, daysLeft, isoDate, mondayOf, rutinarios, pendingRev, type Rev, taskKey, type Days, type Task, type Week } from "@midia/core";
import { patchDay } from "../lib/store";

type Item = { cat: string; text: string; why?: string; done?: boolean };
/** Propuestas de la IA para hoy a partir de los objetivos, el reto y los exámenes. Solo cuentan al pasarlas a Tareas, la única lista del día. */
export default function PlanHoy({ days, setDays, weeks, reto, exams }: { days: Days; setDays: (u: (d: Days) => Days) => void; weeks: Record<string, Week>; reto?: string; exams: Record<string, any> }) {
  const today = isoDate(new Date()), plan = (days[today] as any)?.wplan as { at?: string; by?: string; items: Item[] } | undefined, [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const write = (p: object) => { setDays((d) => ({ ...d, [today]: { ...d[today], wplan: p } })); return patchDay(today, days[today] ?? {}, ["wplan"], p).catch(() => setErr("No se pudo guardar.")); };
  const gen = async () => { setBusy(true); setErr(""); try {
    const w = weeks[mondayOf(today)] ?? {}, ctx = { hoy: today, rutinarios: rutinarios(w).filter((g) => !g.done).map((g) => g.text), revision: pendingRev(w.rev as Rev), disruptivos: (w.big ?? []).filter((g) => !g.done).map((g) => g.text), reto,
      examenes: Object.values(exams).filter((e: any) => e.date >= today).slice(0, 4).map((e: any) => ({ asignatura: e.subject, titulo: e.title, dias: daysLeft(e.date, today) })) };
    const r = await apiFetch("/api/ai/plan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "dia", ctx }) }); const j = await r.json(); if (!r.ok) throw new Error(j.error ?? "Error de la IA.");
    await write({ at: new Date().toISOString(), by: "ia", items: j.items });
  } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } };
  const tasks: Task[] = days[today]?.tasks ?? [], esta = (x: Item) => tasks.some((t) => taskKey(t) === taskKey(x)), faltan = plan?.items?.filter((x) => !esta(x)) ?? [];
  const pasa = (l: Item[]) => { const n = [...tasks, ...l.map((x): Task => ({ text: x.text.slice(0, 200), done: false, imp: 2 }))]; setDays((d) => ({ ...d, [today]: { ...d[today], tasks: n } })); patchDay(today, days[today] ?? {}, ["tasks"], n).then(() => setErr(""), () => setErr("No se pudo guardar.")); };
  return <section className="card" aria-labelledby="pd-t"><h2 id="pd-t">Propuestas para hoy</h2>
    {!plan && <p className="sub">Claude propone acciones para hoy a partir de los objetivos de la semana.</p>}
    <ul>{plan?.items?.map((x, i) => <li key={i} className="en"><span className="ar-t"><b>{x.text}</b><span className="lb">{x.cat}{x.why && ` · ${x.why}`}</span></span>{esta(x) ? <span className="chip ok">En Tareas</span> : <button type="button" className="b b-tonal" aria-label={`Añadir a Tareas: ${x.text}`} onClick={() => pasa([x])}>Añadir a Tareas</button>}</li>)}</ul>
    <p className="add">{faltan.length > 1 && <button type="button" className="b b-fill" onClick={() => pasa(faltan)}>Añadir todas</button>}<button type="button" className="btn" onClick={gen} disabled={busy}>{busy ? "Preparando…" : plan ? "Pedir otras" : "Pedir propuestas"}</button></p>{err && <p className="msg" role="alert">{err}</p>}</section>;
}
