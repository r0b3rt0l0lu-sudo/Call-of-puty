"use client";
import { C, iconFor, bestStreak, currentStreak, isoDate, MILESTONES, savesUsed, SAVES_MAX } from "@midia/core";
import Objeto3D from "../components/Objeto3D";
import { useDays } from "../lib/useDays";
export default function Rachas() {
  const { days, ready } = useDays(), today = isoDate(new Date()), s = savesUsed(days, today);
  if (!ready) return <main><p>Cargando…</p></main>;
  return <main><h1>Rachas</h1>
    <p className="sub" style={{ margin: 0 }}>🛟 Salvavidas usados en 30 días: {s.used}/{SAVES_MAX}</p>
    <section className="card"><ul>{C.habits.map(([k, l]) => { const c = currentStreak(days, k, today), b = bestStreak(days, k, today), next = MILESTONES.find((m) => m > c);
      return <li key={k} className="streak"><Objeto3D kind={iconFor(k, l, C.habitIcons)} level={next ? c / next : 1} size={56} /><span className="rnum" style={{ fontSize: 40, lineHeight: 1 }}>{c}</span><span><strong>{l}</strong><small>Mejor: {b} · {next ? `próxima meta: ${next} días` : "¡todas las metas!"}</small></span></li>; })}</ul></section><style>{`.streak>.rnum{font-weight:800;min-width:2ch;text-shadow:0 1px 0 #fff,0 3px 0 color-mix(in srgb,var(--accent) 40%,transparent),0 6px 10px rgba(0,60,100,.22)}`}</style></main>;
}
