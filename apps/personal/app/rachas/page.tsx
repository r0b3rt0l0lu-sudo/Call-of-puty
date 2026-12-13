"use client";
import { PERSONAL as C, bestStreak, currentStreak, isoDate, MILESTONES, savesUsed, SAVES_MAX } from "@midia/core";
import { useDays } from "../../lib/useDays";
export default function Rachas() {
  const { days, ready } = useDays(), today = isoDate(new Date()), s = savesUsed(days, today);
  if (!ready) return <main><p>Cargando…</p></main>;
  return <main><h1>Rachas</h1>
    <p className="sub" style={{ margin: 0 }}>🛟 Salvavidas usados en 30 días: {s.used}/{SAVES_MAX}</p>
    <section className="card"><ul>{C.habits.map(([k, l]) => { const c = currentStreak(days, k, today), b = bestStreak(days, k, today), next = MILESTONES.find((m) => m > c);
      return <li key={k} className="streak"><b>{c}</b><span><strong>{l}</strong><small>Mejor: {b} · {next ? `próxima meta: ${next} días` : "¡todas las metas!"}</small></span></li>; })}</ul></section></main>;
}
