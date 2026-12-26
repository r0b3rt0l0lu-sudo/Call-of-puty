"use client";
import Cabecera from "../components/Cabecera";
import { useEffect, useMemo, useState } from "react";
import { ud, cuentaDia, habitIds, C, addDays, currentStreak, rutinarios, patronFlojo, fromIso, isoDate, mondayOf, type Rev, type Week } from "@midia/core";
import { Fila } from "../components/Camino";
import Indicadores from "../components/Indicadores";
import { Dias } from "./semana";
import { flecha } from "../components/Mes";
import { useDays } from "../lib/useDays";
import { loadCol } from "../lib/store";

const DIAS_PL = ["domingos", "lunes", "martes", "miércoles", "jueves", "viernes", "sábados"];
const labelOf = (id: string) => C.habits.find(([k]) => k === id)?.[1] ?? id;
/** ¿Cómo voy? Todo lo que mira hacia atrás está aquí: la semana de un vistazo y una puerta a cada detalle (objetivos, calendario, rachas, revisión y tiempo). */
export default function Progreso({ extra }: { extra?: React.ReactNode }) {
  const today = isoDate(new Date()), esta = mondayOf(today), [mon, setMon] = useState(esta), { days, ready } = useDays(), [weeks, setWeeks] = useState<Record<string, Week>>({});
  useEffect(() => { loadCol("weeks").then(setWeeks).catch(() => {}); }, []);
  const pat = useMemo(() => patronFlojo(days as any, today, habitIds), [days, today]);
  if (!ready) return <main aria-busy="true"><p>Cargando…</p></main>;
  const w = weeks[esta] ?? {}, obj = [...rutinarios(w), ...(w.big ?? []), ...Object.values((w.rev as Rev | undefined) ?? {}).flatMap((l) => l ?? [])].filter((g) => g.done || !g.pausa), hechos = obj.filter((g) => g.done).length;
  const top = C.habits.map(([k, l]) => ({ l, n: currentStreak(days, k, today) })).sort((a, b) => b.n - a.n)[0], fmt = (i: string) => fromIso(i).toLocaleDateString("es-ES", { day: "numeric", month: "long" });
  const tiempo = C.features?.horas !== false || C.features?.examenes !== false, reg = Object.values(days).filter(cuentaDia).length;
  return <main>
    <Cabecera><div className="dh-t"><h1 className="hl">Progreso</h1><p className="lb">{mon === esta ? "Esta semana" : `Semana del ${fmt(mon)}`}</p></div>
      <button className="ib" onClick={() => setMon(addDays(mon, -7))} aria-label="Semana anterior">{flecha("m15 5-7 7 7 7")}</button>
      <button className="ib" onClick={() => setMon(addDays(mon, 7))} disabled={mon >= esta} aria-label="Semana siguiente">{flecha("m9 5 7 7-7 7")}</button></Cabecera>
    <div className="dos"><div><Dias days={days as any} mon={mon} today={today} />
    {extra}
    {pat && <section className="panel sec" aria-label="Patrón detectado"><p className="lb">En las últimas 8 semanas</p><p className="ti">Los {DIAS_PL[pat.dow]} suele fallar «{labelOf(pat.id)}»: {pat.miss} de {pat.total} veces sin hacer.</p><p className="lb">{ud("Pruebe a adelantarlo al día anterior o a reducir la meta ese día. Un hábito pequeño que se cumple vale más que uno exigente que se abandona.", "Prueba a ponerlo el día antes o a bajar la meta ese día. Mejor un hábito pequeño que cumples que uno entero que se cae.")}</p></section>}</div>
    <div><h2 className="ti ya-r">Con más detalle</h2>
    <div className="group">
      <Fila href="/semana" o="puerta" lv={obj.length ? Math.max(.12, hechos / obj.length) : .12} t="Objetivos de la semana" d={obj.length ? `${hechos} de ${obj.length} ${obj.length === 1 ? "cumplido" : "cumplidos"}` : "Sin objetivos por ahora"} />
      <Fila href="/calendario" o="calendario" lv={Math.min(1, reg / 30)} t="Calendario" d="Lo registrado cada día" />
      <Fila href="/rachas" o="llama" lv={top ? Math.max(.12, Math.min(1, top.n / 7)) : .12} t="Rachas" d={top?.n ? `${top.l}, ${top.n} ${top.n === 1 ? "día" : "días seguidos"}` : "Días seguidos de cada hábito"} />
      <Fila href="/calendario?p=revision" o="lapiz" lv={w.review ? 1 : .12} t="Revisión semanal" d="Balance de la semana, con calma" />
      {tiempo && <Fila href="/calendario?p=estudio" o="reloj" lv={.5} t="Tiempo" d={C.features?.examenes !== false ? "Horas dedicadas y sesiones de estudio" : "Horas de estudio y trabajo"} />}
    </div>
    <Indicadores days={days} today={today} /></div></div>
  </main>;
}
