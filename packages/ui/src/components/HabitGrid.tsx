import { C, habitGrid, fromIso, type Days } from "@midia/core";
import CompartirSemana from "./CompartirSemana";

/** Hábito × día de los últimos 7 días: de un vistazo qué se cumplió. Azul hecho · hueco no hecho · · sin datos (no cuenta). */
export default function HabitGrid({ days, end, title = "Últimos 7 días" }: { days: Days; end: string; title?: string }) {
  const { dates, rows } = habitGrid(days, C.habits.map(([k]) => k), end), label = (id: string) => C.habits.find(([k]) => k === id)?.[1] ?? id;
  const dn = (d: string) => fromIso(d).toLocaleDateString("es-ES", { weekday: "narrow" }).toUpperCase(), long = (d: string) => fromIso(d).toLocaleDateString("es-ES", { weekday: "long", day: "numeric" });
  if (!rows.some((r) => r.total)) return null;
  return <section className="panel hg"><h2 className="ti">{title}</h2>
    <div className="hg-s"><table><thead><tr><th scope="col"><span className="sr">Hábito</span></th>{dates.map((d) => <th key={d} scope="col" className={d === end ? "t" : ""}><span aria-hidden>{dn(d)}</span><span className="sr">{long(d)}</span></th>)}<th scope="col" className="n"><span className="sr">Total</span></th></tr></thead>
      <tbody>{rows.map((r) => <tr key={r.id}><th scope="row">{label(r.id)}</th>
        {r.cells.map((c, i) => <td key={i} className={c ? "y" : c === false ? "x" : "z"}>{!c && <span aria-hidden>{c === false ? "" : "·"}</span>}<span className="sr">{c ? "hecho" : c === false ? "no hecho" : "sin datos"}</span></td>)}
        <td className="n">{r.total ? `${r.done}/${r.total}` : "–"}</td></tr>)}</tbody></table></div><CompartirSemana days={days} end={end} /></section>;
}
