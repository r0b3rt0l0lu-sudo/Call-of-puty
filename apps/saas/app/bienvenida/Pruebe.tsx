"use client";
import { useEffect, useRef, useState } from "react";
import { iconFor, notaOf, profileConfig } from "@midia/core";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { refracta } from "@midia/ui/lib/refraccion";
import { OBJ, recuerdaPerfil } from "../../lib/perfiles";
import { una } from "./Dia";

// Perfiles reales del alta: [id, nombre corto]
const P = [["profesional", "Trabajo"], ["bienestar", "Bienestar"], ["deportista", "Deporte"], ["familia", "Familia"], ["estudiante", "Estudios"], ["opositor", "Oposición"]] as const;
const META = 8;

/** Los hábitos y pesos con los que empieza cada perfil, y la misma nota que calcula la app. */
export default function Pruebe() {
  const barra = useRef<HTMLDivElement>(null), [p, setP] = useState(0), [hechos, setHechos] = useState<Record<string, boolean>>({}), [pesos, setPesos] = useState<Record<string, number>>({});
  useEffect(() => refracta(barra.current!), []);
  const c = profileConfig(P[p][0]), ids = c.habits.map(([k]) => k), hw = Object.fromEntries(ids.map((k) => [k, pesos[k] ?? c.weights?.[k] ?? 1])), nota = notaOf({ habits: hechos, hw }, ids, []);
  return <section className="pr" aria-labelledby="pr-h">
    <div className="pr-c"><h2 id="pr-h">Usted decide qué cuenta</h2>
      <p>Elija un punto de partida y toque lo que haya cumplido hoy. Los tres puntos de cada hábito son su peso: tóquelos y verá cómo cambia la nota.</p>
      <div className="pr-n" role="status" aria-label={`Nota: ${una(nota)} de 10`}><span className={"dn-n" + (nota >= META ? " meta" : "")} style={{ ["--lv" as string]: nota * 10 + "%" }} aria-hidden>{una(nota)}</span></div></div>
    <div className="pr-t">
      <div ref={barra} className="partes cristal" role="group" aria-label="Tipo de día" style={{ ["--n" as string]: P.length, ["--i" as string]: p }}><span className="bub" aria-hidden />
        {P.map(([id, l], n) => <button type="button" key={id} aria-pressed={n === p} onClick={() => { recuerdaPerfil(id); setP(n); setHechos({}); setPesos({}); }}><Objeto3D kind={OBJ[id]} level={n === p ? 1 : 0.4} size={46} inv={n === p} />{l}</button>)}</div>
      <ul className="hgrid" key={p}>{c.habits.map(([k, l]) => { const si = !!hechos[k], w = hw[k]; return <li key={k} className={"hcell" + (si ? " on" : "")}>
        <button type="button" className="hobj" aria-pressed={si} onClick={() => setHechos({ ...hechos, [k]: !si })}><Objeto3D kind={iconFor(k, l, c.habitIcons)} level={si ? 1 : 0.12} size={112} inv={si} /><b>{l}</b></button>
        <button type="button" className="hstar" aria-label={`${l}: peso ${w} de 3. Pulsar para cambiar`} onClick={() => setPesos({ ...pesos, [k]: (w % 3) + 1 })}>{[1, 2, 3].map((n) => <i key={n} className={n <= w ? "on" : undefined} />)}</button>
        <span className={"sw" + (si ? " on" : "")} style={{ ["--p" as string]: si ? 1 : 0 }} aria-hidden><i /></span></li>; })}</ul>
    </div>
  </section>;
}
