"use client";
import { useEffect, useState } from "react";
import Objeto3D from "./Objeto3D";
import { loadCol, putDoc } from "../lib/store";
import { C, IND_ALL, IND_DEFAULT, addDays, batteryLevel, cleanInd, dayInd, moonFill, savings, cleanStreak, langName, mondayOf, notaOf, habitIds, questionIds, type Days } from "@midia/core";

/** Indicadores ilustrados derivados de datos que ya registras : pesa, libro, pasaporte, escudo, planta; hucha, luna y batería se apuntan a mano (campo ind del día). */
export default function Indicadores({ days, today, onSet }: { days: Days; today: string; onSet: (path: string[], value: unknown, iso?: string) => void }) {
  const [cfg, setCfg] = useState(IND_DEFAULT);
  useEffect(() => { loadCol("settings").then((s) => setCfg(cleanInd(s.indicators))).catch(() => {}); }, []);
  const ALL = IND_ALL.filter(([k]) => k !== "pasaporte" || C.features?.tutor !== false), show = (k: string) => cfg.on.includes(k) && ALL.some(([x]) => x === k);
  const toggle = (k: string) => { const n = cleanInd({ ...cfg, on: show(k) ? cfg.on.filter((x) => x !== k) : [...cfg.on, k] }); setCfg(n); putDoc("settings", "indicators", n).catch(() => {}); };
  const setGoal = (k: "ahorro" | "sueno" | "pantalla", v: number) => { const n = cleanInd({ ...cfg, [k]: v }); setCfg(n); putDoc("settings", "indicators", n).catch(() => {}); };
  const sav = savings(days, cfg.ahorro, today), sleep = dayInd(days, today, "sueno"), scr = dayInd(days, today, "pantalla"), moon = moonFill(sleep, cfg.sueno), bat = batteryLevel(scr, cfg.pantalla);
  const mon = mondayOf(today), week = Array.from({ length: 7 }, (_, i) => addDays(mon, i)), gymId = habitIds.find((k) => k === "ejercicio" || k === "deporte");
  const gym = gymId ? week.filter((d) => days[d]?.habits?.[gymId]).length : 0, goal = Math.max(1, C.gymDays?.length || 3);
  const pagesW = week.reduce((a, d) => a + (+(days[d]?.pages as number) || 0), 0), pagesT = +(days[today]?.pages as number) || 0;
  const month = today.slice(0, 7), stamps = Object.keys(days).filter((d) => d.startsWith(month) && (days[d]?.hours?.at ?? 0) > 0).length;
  const tent = C.pepis.find(([k]) => k !== "liar"), clean = tent ? cleanStreak(days, today, tent[0]) : 0;
  let run = 0; for (let d = today; days[d] && notaOf(days[d], habitIds, questionIds) >= 6; d = addDays(d, -1)) run++;
  const stage = run >= 21 ? 4 : run >= 10 ? 3 : run >= 5 ? 2 : run >= 2 ? 1 : 0, h = [10, 22, 34, 46, 58][stage];
  const cells: [string, string, number, string, string][] = [
    ["pesa", "pesa", gym / goal, `Pesa: ${gym} de ${goal} entrenamientos esta semana`, `${gym} de ${goal}|entrenamientos`],
    ["libro", "libro", pagesT / 20, `Libro: ${pagesT} páginas hoy, ${pagesW} esta semana`, `${pagesW}|páginas esta semana`],
    ["pasaporte", "maleta", stamps / 20, `Pasaporte de ${langName()}: ${stamps} sellos este mes`, `${stamps}|${stamps === 1 ? "día" : "días"} de ${langName()}`],
    ["escudo", "estrella", clean / 30, tent ? `Escudo: ${clean} días limpios de ${tent[2]}` : "", `${clean}|${clean === 1 ? "día" : "días"} seguidos`],
    ["planta", "maceta", (stage + 1) / 5, `Planta: etapa ${stage + 1} de 5, ${run} días seguidos con nota de 6 o más`, `${run}|${run === 1 ? "día" : "días"} de 6 o más`],
    ["hucha", "hucha", sav.pct, `Hucha: ${sav.total} de ${cfg.ahorro} euros`, `${sav.total} €|ahorrados`],
    ["luna", "luna", moon, `Luna: ${sleep} horas dormidas, meta ${cfg.sueno}`, sleep ? `${sleep.toLocaleString("es-ES")} h|de sueño` : "–|sueño sin registrar"],
    ["bateria", "movil", scr ? bat : 0, `Batería: ${scr} minutos de pantalla, tope ${cfg.pantalla}`, scr ? `${scr} min|de pantalla` : "–|pantalla sin registrar"],
  ];
  return <section className="panel" aria-labelledby="ind-t"><h2 className="ti" id="ind-t">Indicadores</h2>
    <div className="ind">
      {cells.map(([k, kind, lv, label, cap]) => (k !== "escudo" || tent) && show(k) && <figure key={k}><div role="img" aria-label={label}><Objeto3D kind={kind} level={Math.min(1, Math.max(0, lv))} size={64} /></div><figcaption className="lb"><b>{cap.split("|")[0]}</b>{cap.split("|")[1]}</figcaption></figure>)}
    </div>
    <details className="ind-in"><summary>Ajustar indicadores</summary>
      <fieldset><legend>Mostrar</legend>{ALL.map(([k, l]) => <label key={k}><input type="checkbox" checked={show(k)} onChange={() => toggle(k)} /> {l}</label>)}</fieldset>
      <div className="ind-g"><label>Ahorro hoy (€)<input type="number" inputMode="decimal" step="any" value={dayInd(days, today, "ahorro") || ""} onChange={(e) => onSet(["ind", "ahorro"], +e.target.value || 0, today)} /></label>
      <label>Sueño (h)<input type="number" inputMode="decimal" min={0} max={24} step="0.25" value={sleep || ""} onChange={(e) => onSet(["ind", "sueno"], Math.min(24, Math.max(0, +e.target.value || 0)), today)} /></label>
      <label>Pantalla (min)<input type="number" inputMode="numeric" min={0} max={1440} value={scr || ""} onChange={(e) => onSet(["ind", "pantalla"], Math.min(1440, Math.max(0, Math.round(+e.target.value || 0))), today)} /></label>
      <label>Meta hucha (€)<input type="number" inputMode="numeric" min={1} value={cfg.ahorro} onChange={(e) => setGoal("ahorro", +e.target.value)} /></label>
      <label>Meta sueño (h)<input type="number" inputMode="decimal" min={1} max={14} step="0.5" value={cfg.sueno} onChange={(e) => setGoal("sueno", +e.target.value)} /></label>
      <label>Tope pantalla (min)<input type="number" inputMode="numeric" min={10} value={cfg.pantalla} onChange={(e) => setGoal("pantalla", +e.target.value)} /></label></div></details></section>;
}
