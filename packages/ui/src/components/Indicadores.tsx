"use client";
import { C, addDays, cleanStreak, langName, mondayOf, notaOf, habitIds, questionIds, type Days } from "@midia/core";

/** Indicadores ilustrados derivados de datos que ya registras (sin campos nuevos): pesa, libro, pasaporte, escudo, planta. */
export default function Indicadores({ days, today }: { days: Days; today: string }) {
  const mon = mondayOf(today), week = Array.from({ length: 7 }, (_, i) => addDays(mon, i)), gymId = habitIds.find((k) => k === "ejercicio" || k === "deporte");
  const gym = gymId ? week.filter((d) => days[d]?.habits?.[gymId]).length : 0, goal = Math.max(1, C.gymDays?.length || 3);
  const pagesW = week.reduce((a, d) => a + (+(days[d]?.pages as number) || 0), 0), pagesT = +(days[today]?.pages as number) || 0;
  const month = today.slice(0, 7), stamps = Object.keys(days).filter((d) => d.startsWith(month) && (days[d]?.hours?.at ?? 0) > 0).length;
  const tent = C.pepis.find(([k]) => k !== "liar"), clean = tent ? cleanStreak(days, today, tent[0]) : 0;
  let run = 0; for (let d = today; days[d] && notaOf(days[d], habitIds, questionIds) >= 6; d = addDays(d, -1)) run++;
  const stage = run >= 21 ? 4 : run >= 10 ? 3 : run >= 5 ? 2 : run >= 2 ? 1 : 0, h = [10, 22, 34, 46, 58][stage];
  return <section className="card" aria-labelledby="ind-t"><h2 id="ind-t">Indicadores</h2>
    <div className="ind">
      <figure><svg viewBox="0 0 80 50" role="img" aria-label={`Pesa: ${gym} de ${goal} entrenamientos esta semana`}><rect x="4" y="22" width="72" height="6" rx="3" fill="var(--muted)" />{Array.from({ length: goal }, (_, i) => <rect key={i} x={i < goal / 2 ? 10 + i * 8 : 70 - (goal - i) * 8} y={i < gym ? 8 : 14} width="6" height={i < gym ? 34 : 22} rx="2" fill={i < gym ? "var(--accent)" : "var(--line)"} className="ind-a" />)}</svg><figcaption>Pesa {gym}/{goal}</figcaption></figure>
      <figure><svg viewBox="0 0 80 50" role="img" aria-label={`Libro: ${pagesT} páginas hoy, ${pagesW} esta semana`}><path d="M40 10 Q22 4 6 10 V42 Q22 36 40 42 Q58 36 74 42 V10 Q58 4 40 10Z" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2" /><path d="M40 10 V42" stroke="var(--accent)" strokeWidth="2" /></svg><figcaption>Libro {pagesT} hoy · {pagesW} sem.</figcaption></figure>
      <figure><svg viewBox="0 0 80 50" role="img" aria-label={`Pasaporte de ${langName()}: ${stamps} sellos este mes`}><rect x="16" y="3" width="48" height="44" rx="5" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2" />{Array.from({ length: Math.min(stamps, 12) }, (_, i) => <circle key={i} cx={26 + (i % 4) * 9} cy={13 + Math.floor(i / 4) * 11} r="3.6" fill="var(--accent)" className="ind-a" />)}</svg><figcaption>Sellos {stamps}</figcaption></figure>
      {tent && <figure><svg viewBox="0 0 80 50" role="img" aria-label={`Escudo: ${clean} días limpios de ${tent[2]}`}><path d="M40 3 L68 12 V26 Q68 42 40 48 Q12 42 12 26 V12Z" fill={clean ? "var(--accent)" : "var(--line)"} /><text x="40" y="33" textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--on-accent)">{clean}</text></svg><figcaption>Limpio {clean} d</figcaption></figure>}
      <figure><svg viewBox="0 0 80 50" role="img" aria-label={`Planta: etapa ${stage + 1} de 5, ${run} días seguidos con nota de 6 o más`}><rect x="38" y={50 - h} width="4" height={h} fill="#2E9E5B" className="ind-a" />{stage >= 1 && <ellipse cx="30" cy={50 - h * 0.6} rx="9" ry="5" fill="#2E9E5B" />}{stage >= 2 && <ellipse cx="50" cy={50 - h * 0.75} rx="9" ry="5" fill="#2E9E5B" />}{stage >= 3 && <circle cx="40" cy={50 - h} r="9" fill="#2E9E5B" />}{stage >= 4 && <circle cx="40" cy={50 - h} r="6" fill="#D9A400" />}</svg><figcaption>Planta {run} d</figcaption></figure></div></section>;
}
