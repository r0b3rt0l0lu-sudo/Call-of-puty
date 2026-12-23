"use client";
import { useState } from "react";
import Link from "next/link";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { DEPORTES, HORA_SERIE, SUAVES, cleanSuave, diasEntreno, habitoEntreno, hm, ud, type Entreno, type Hueco } from "@midia/core";
import type { P } from "../lib/useConfig";

const DIAS: [number, string, string][] = [[1, "L", "lunes"], [2, "M", "martes"], [3, "X", "miércoles"], [4, "J", "jueves"], [5, "V", "viernes"], [6, "S", "sábado"], [0, "D", "domingo"]];
const PASO = 15, cada = (a: number, b: number) => Array.from({ length: Math.floor((b - a) / PASO) + 1 }, (_, i) => a + i * PASO), con = <T,>(v: T, l: T[]) => (l.includes(v) ? l : [v, ...l]);
/** De una hora a otra. Al mover el comienzo se conserva la duración. */
function Horas({ h, de, onChange }: { h: Hueco; de: string; onChange: (h: Hueco) => void }) {
  const pon = (ini: number) => { const { de: a0, a: b0, ...r } = h; onChange(ini < 0 ? r : { ...r, de: ini, a: Math.min(1440, ini + (a0 != null ? b0! - a0 : 60)) }); };
  return <><label>Desde<select value={h.de ?? -1} aria-label={`Comienzo, ${de}`} onChange={(e) => pon(+e.target.value)}><option value={-1}>Sin hora</option>{con(h.de ?? 300, cada(300, 1410)).map((m) => <option key={m} value={m}>{hm(m)}</option>)}</select></label>
    {h.de != null && <label>Hasta<select value={h.a} aria-label={`Final, ${de}`} onChange={(e) => onChange({ ...h, a: +e.target.value })}>{con(h.a!, cada(h.de + PASO, 1440)).map((m) => <option key={m} value={m}>{hm(m)}</option>)}</select></label>}</>;
}

/** Un deporte: sus días, su hora y, si hace falta, cada día por separado. */
function Deporte({ e, onChange }: { e: Entreno; onChange: (e: Entreno) => void }) {
  const x = DEPORTES.find((d) => d.id === e.dep)!, mios = DIAS.filter(([i]) => e.dias[i]), l = mios.map(([i]) => e.dias[i]), h = l[0] ?? HORA_SERIE, igual = l.every((y) => y.de === h.de && y.a === h.a);
  const dia = (i: number, v: Hueco) => onChange({ ...e, dias: { ...e.dias, [i]: v } }), todos = (v: Hueco) => onChange({ ...e, dias: Object.fromEntries(mios.map(([i]) => [i, { foco: e.dias[i].foco, de: v.de, a: v.a }])) });
  const alterna = (i: number) => { const { [i]: hay, ...r } = e.dias; onChange({ ...e, dias: hay ? r : { ...r, [i]: { de: h.de, a: h.a } } }); };
  return <section className="card" aria-label={x.t}><div className="cr-h"><Objeto3D kind={x.o} level={l.length / 7} size={72} /><h2>{x.t}</h2></div>
    <div className="en-w" role="group" aria-label={`Días de ${x.t}`}>{DIAS.map(([i, c, t]) => <button key={i} type="button" aria-pressed={!!e.dias[i]} aria-label={t} onClick={() => alterna(i)}>{c}</button>)}</div>
    {!l.length ? <p className="sub">{ud("Toque los días en que entrena.", "Toca los días en que entrenas.")}</p> : <>
      {igual ? <div className="hrs"><Horas h={h} de={x.t} onChange={todos} /></div> : <p className="sub">Cada día tiene su hora. <button type="button" className="link" onClick={() => todos(h)}>Poner la misma todos los días</button></p>}
      <details className="mas"><summary>Cada día por separado</summary>{mios.map(([i, , t]) => <fieldset key={i} className="en-f"><legend>{t}</legend><div className="hrs">
        <label className="en-q">Qué toca<select value={e.dias[i].foco ?? ""} aria-label={`Qué toca, ${t}`} onChange={(v) => dia(i, { ...e.dias[i], foco: v.target.value || undefined })}><option value="">Sin concretar</option>{x.focos.map((f) => <option key={f}>{f}</option>)}</select></label>
        <Horas h={e.dias[i]} de={t} onChange={(v) => dia(i, v)} /></div></fieldset>)}</details></>}</section>;
}

/** Se configura una vez y vale para todas las semanas: deportes, días y horas, sin escribir nada. */
export default function Entrenos({ cfg, up }: P) {
  const l = cfg.entrenos ?? [], [nuevo] = useState(!l.length), libres = DIAS.filter(([i]) => !diasEntreno(l).includes(i)), s = SUAVES.find(([k]) => k === cleanSuave(cfg.suave))!;
  // Quien había ocultado partes de Hoy no vería el entreno al configurarlo: se añade a las suyas.
  const pon = (entrenos: Entreno[]) => up({ entrenos, ...(cfg.partes && !l.length && !cfg.partes.includes("entreno") && { partes: [...cfg.partes, "entreno"] }) });
  const alterna = (dep: string) => pon(l.some((e) => e.dep === dep) ? l.filter((e) => e.dep !== dep) : [...l, { dep, dias: l.length ? {} : Object.fromEntries((cfg.gymDays ?? []).map((d) => [d, HORA_SERIE])) }]);
  return <><section className="card en-c"><details className="mas" open={nuevo}><summary>{ud("¿Qué deportes practica?", "¿Qué deportes practicas?")}</summary>
      <div className="hgrid tres">{DEPORTES.map((x) => { const on = l.some((e) => e.dep === x.id); return <div key={x.id} className={"hcell" + (on ? " on" : "")}><button type="button" className="hobj" aria-pressed={on} onClick={() => alterna(x.id)}><Objeto3D kind={x.o} level={on ? 1 : 0.12} size={72} inv={on} /><b>{x.t}</b></button></div>; })}</div></details></section>
    {l.map((e) => <Deporte key={e.dep} e={e} onChange={(n) => pon(l.map((y) => (y.dep === e.dep ? n : y)))} />)}
    {l.length > 0 && libres.length > 0 && <section className="card"><div className="cr-h"><Objeto3D kind={s[3]} level={1} size={72} /><div><h2>Los días sin entreno</h2><p className="sub">{s[1]}{s[0] !== "descanso" && `, ${s[2].toLowerCase()}`}</p></div></div>
      <div className="add" role="group" aria-label="Actividad de los días sin entreno">{SUAVES.map(([k, t]) => <button key={k} type="button" aria-pressed={k === s[0]} onClick={() => up({ suave: k })}>{t}</button>)}</div></section>}
    {l.length > 0 && !habitoEntreno(cfg.habits.map(([k]) => k)) && <section className="card"><p className="sub">Entre los hábitos no está el de ejercicio, así que el entreno se verá en Hoy sin sumar en la nota.</p><p><button type="button" className="b b-tonal" onClick={() => up({ habits: [...cfg.habits, ["ejercicio", "Ejercicio"]], weights: { ...cfg.weights, ejercicio: 2 } })}>Añadir el hábito «Ejercicio»</button></p></section>}
    {nuevo && l.some((e) => Object.keys(e.dias).length) && <p><Link className="b b-fill cr-s" href="/?p=entreno">Ver mi semana</Link></p>}</>;
}
