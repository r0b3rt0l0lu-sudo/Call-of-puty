"use client";
import { useEffect, useRef, useState } from "react";
import { CUESTIONARIO, ajustes, cierra, responde, ud } from "@midia/core";
import type { P } from "../lib/useConfig";

/** Una pregunta por pantalla; las que admiten una sola respuesta avanzan solas. `ids`: cuáles se hacen (se fijan al abrir). */
export function Preguntas({ cfg, up, ids, fin }: P & { ids: string[]; fin: () => void }) {
  const [l] = useState(() => CUESTIONARIO.filter((p) => ids.includes(p.id))), [i, setI] = useState(0), t = useRef<ReturnType<typeof setTimeout>>(undefined), r = cfg.ai?.perfil ?? {}, N = l.length, p = l[i];
  const ve = (n: number) => { clearTimeout(t.current); if (n >= N) fin(); else setI(n); };
  useEffect(() => () => clearTimeout(t.current), []);
  const di = (id: string) => { const v = responde(p, r[p.id], id), { [p.id]: _, ...resto } = r; up({ ai: { ...cfg.ai!, perfil: v.length ? { ...resto, [p.id]: v } : resto } }); clearTimeout(t.current); if (cierra(p, v)) t.current = setTimeout(() => ve(i + 1), 220); };
  return <section className="card cq" key={p.id}>{(N > 1 || (p.n ?? 1) > 1) && <p className="lb">{[N > 1 && `Pregunta ${i + 1} de ${N}`, (p.n ?? 1) > 1 && `${N > 1 ? "hasta" : "Hasta"} ${p.n} respuestas`].filter(Boolean).join(" · ")}</p>}{N > 1 && <div className="cq-b" aria-hidden><i style={{ width: `${((i + 1) / N) * 100}%` }} /></div>}
    <h2 id="cq-t">{ud(...p.q)}</h2>
    <div className="cq-o" role="group" aria-labelledby="cq-t">{p.ops.map(([k, o]) => <button key={k} type="button" aria-pressed={!!r[p.id]?.includes(k)} onClick={() => di(k)}>{o}</button>)}</div>
    <div className="cq-f">{i > 0 ? <button type="button" className="b b-text" onClick={() => ve(i - 1)}>Anterior</button> : <span />}<button type="button" className={"b " + (r[p.id] ? "b-fill" : "b-tonal")} onClick={() => ve(i + 1)}>{N === 1 ? "Listo" : i === N - 1 ? "Terminar" : r[p.id] ? "Siguiente" : "Omitir"}</button></div></section>;
}

/** Lo que las respuestas permiten ajustar en el resto de la aplicación. Nada cambia hasta aplicarlo. */
export function Encaja({ cfg, up, fin }: P & { /** En un recorrido: aplicar todo también lo termina. */ fin?: () => void }) {
  const l = ajustes(cfg); if (!l.length) return null;
  return <section className="card" aria-labelledby="en-t"><h2 id="en-t">{ud("Ajustes que encajan con sus respuestas", "Ajustes que encajan con tus respuestas")}</h2>
    <ul>{l.map((a) => <li key={a.id} className="en"><span className="ar-t"><b>{a.t}</b><span className="lb">{a.por}</span></span>
      <span className="add"><button type="button" className="b b-text" aria-label={`Descartar: ${a.t}`} onClick={() => up({ vistos: [...(cfg.vistos ?? []), "a:" + a.id] })}>No</button>{!fin && <button type="button" className="b b-tonal" aria-label={`Aplicar: ${a.t}`} onClick={() => up(a.pon(cfg))}>Aplicar</button>}</span></li>)}</ul>
    {(fin || l.length > 1) && <button type="button" className="b b-fill" onClick={() => { up(l.reduce((c, a) => a.pon(c), cfg)); fin?.(); }}>{fin ? "Aplicar y terminar" : "Aplicar todos"}</button>}</section>;
}
