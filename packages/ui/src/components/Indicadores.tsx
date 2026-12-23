"use client";
import { useEffect, useState } from "react";
import Objeto3D from "./Objeto3D";
import { loadCol, putDoc } from "../lib/store";
import { C, IND_ALL, IND_DEFAULT, addDays, cleanInd, cleanStreak, langName, mondayOf, notaOf, habitIds, questionIds, type Days } from "@midia/core";

/** Indicadores ilustrados derivados de datos que ya registras: aquí no se apunta nada. */
export default function Indicadores({ days, today }: { days: Days; today: string }) {
  const [cfg, setCfg] = useState(IND_DEFAULT);
  useEffect(() => { loadCol("settings").then((s) => setCfg(cleanInd(s.indicators))).catch(() => {}); }, []);
  const ALL = IND_ALL.filter(([k]) => (k !== "pasaporte" || C.features?.tutor !== false) && (k !== "libro" || habitIds.includes("lectura")) && (k !== "escudo" || C.pepis.length > 0)), show = (k: string) => cfg.on.includes(k) && ALL.some(([x]) => x === k);
  const toggle = (k: string) => { const n = cleanInd({ ...cfg, on: show(k) ? cfg.on.filter((x) => x !== k) : [...cfg.on, k] }); setCfg(n); putDoc("settings", "indicators", n).catch(() => {}); };
  const mon = mondayOf(today), week = Array.from({ length: 7 }, (_, i) => addDays(mon, i)), gymId = habitIds.find((k) => k === "ejercicio" || k === "deporte");
  const gym = gymId ? week.filter((d) => days[d]?.habits?.[gymId]).length : 0, goal = Math.max(1, C.gymDays?.length || 3);
  const pagesW = week.reduce((a, d) => a + (+(days[d]?.pages as number) || 0), 0), pagesT = +(days[today]?.pages as number) || 0;
  const month = today.slice(0, 7), stamps = Object.keys(days).filter((d) => d.startsWith(month) && (days[d]?.hours?.at ?? 0) > 0).length;
  const tent = C.pepis[0], clean = tent ? cleanStreak(days, today, tent[0]) : 0;
  let run = 0; for (let d = today; days[d] && notaOf(days[d], habitIds, questionIds) >= 6; d = addDays(d, -1)) run++;
  const stage = run >= 21 ? 4 : run >= 10 ? 3 : run >= 5 ? 2 : run >= 2 ? 1 : 0, h = [10, 22, 34, 46, 58][stage];
  const cells: [string, string, number, string, string][] = [
    ["pesa", "pesa", gym / goal, `Pesa: ${gym} de ${goal} entrenamientos esta semana`, `${gym} de ${goal}|entrenamientos`],
    ["libro", "libro", pagesT / 20, `Libro: ${pagesT} páginas hoy, ${pagesW} esta semana`, `${pagesW}|páginas esta semana`],
    ["pasaporte", "maleta", stamps / 20, `Pasaporte de ${langName()}: ${stamps} sellos este mes`, `${stamps}|${stamps === 1 ? "día" : "días"} de ${langName()}`],
    ["escudo", "estrella", clean / 30, tent ? `Escudo: ${clean} días limpios de ${tent[2]}` : "", `${clean}|${clean === 1 ? "día seguido" : "días seguidos"}`],
    ["planta", "maceta", (stage + 1) / 5, `Planta: etapa ${stage + 1} de 5, ${run} días seguidos con nota de 6 o más`, `${run}|${run === 1 ? "día" : "días"} de 6 o más`],
  ];
  return <section className="panel" aria-labelledby="ind-t"><h2 className="ti" id="ind-t">Indicadores</h2>
    <div className="ind">
      {cells.map(([k, kind, lv, label, cap]) => show(k) && <figure key={k}><div role="img" aria-label={label}><Objeto3D kind={kind} level={Math.min(1, Math.max(0, lv))} size={64} /></div><figcaption className="lb"><b>{cap.split("|")[0]}</b>{cap.split("|")[1]}</figcaption></figure>)}
    </div>
    <details className="ind-in"><summary>Ajustar indicadores</summary>
      <fieldset><legend>Mostrar</legend>{ALL.map(([k, l]) => <label key={k}><input type="checkbox" checked={show(k)} onChange={() => toggle(k)} /> {l}</label>)}</fieldset></details></section>;
}
