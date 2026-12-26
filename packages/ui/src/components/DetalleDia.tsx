import { C, JURAMENTO, type Day } from "@midia/core";
import { sinEmoji } from "../lib/texto";

/** Lo escrito y respondido un día. Incluye lo de pasos que no todo el mundo tiene (plan, juramento, facetas) o que ya no existen (sinceridad): lo registrado no se pierde. */
export default function DetalleDia({ d: day }: { d: Day }) {
  const d: any = day, pm = d.routine?.pm ?? {}, am = d.routine?.am ?? {}, lines: string[] = (am.plan ?? "").split("\n").map((x: string) => x.trim()).filter(Boolean), rev = pm.review ?? {}, win = d.comm?.win || pm.win, fail = d.comm?.fail || pm.fail; // la rutina de noche las guarda en `comm`; las importadas vienen en `pm`
  const pepis = C.pepis.filter(([k]) => d.pepi?.[k]), tasks = day.tasks ?? [], virt = C.virtues.filter(([k]) => d.v?.[k]?.s);
  return <ul className="cl-d1">
    {d.mood > 0 && <li>Ánimo: {d.mood} de 5</li>}
    {tasks.length > 0 && <li>Tareas: {tasks.map((t) => `${t.text} (${t.done ? "hecha" : "pendiente"})`).join(", ")}</li>}
    {d.goals?.length > 0 && <li>Objetivos: {d.goals.map((x: any) => `${x.t} (${x.d ? "hecho" : "pendiente"})`).join(", ")}</li>}
    {lines.length > 0 && <li>Plan: {lines.map((l, i) => l + (rev[i] === true || pm.lines?.[l] === "si" ? " (hecho)" : rev[i] === false || pm.lines?.[l] === "no" ? " (no hecho)" : "")).join(", ")}{pm.planOk && ` (${({ si: "cumplido", medias: "a medias", no: "no cumplido" } as any)[pm.planOk] ?? pm.planOk})`}</li>}
    {C.pepis.filter(([k]) => am.metas?.[k]?.trim()).map(([k, , l]) => <li key={k}>Objetivo, {sinEmoji(l).toLowerCase()}: {am.metas[k]}</li>)}
    {pepis.length > 0 && <li>{pepis.map(([k, , l]) => `${sinEmoji(l)}: ${d.pepi[k] === "ok" ? "evitado" : "no evitado"}`).join(" · ")}</li>}
    {JURAMENTO.some(([k]) => am.promise?.[k] === "si") && <li>Juramento: {JURAMENTO.filter(([k]) => am.promise[k] === "si").map(([k, t]) => t + ({ si: " (cumplido)", no: " (no cumplido)" }[pm.promise?.[k] as string] ?? "")).join(" · ")}</li>}
    {d.liar && <li>Sinceridad: falté a la verdad {d.liar.lie ?? "–"} · hablar mal {d.liar.gossip ?? "–"}</li>}
    {virt.length > 0 && <li>Facetas: {virt.map(([k, l]) => `${l} ${d.v[k].s}/5${d.v[k].t ? ` («${d.v[k].t}»)` : ""}`).join(" · ")}</li>}
    {win && <li>Aspectos positivos: {win}</li>}{fail && <li>Por mejorar: {fail}</li>}
    {pm.thanks && <li>{C.thanksLabel}: {pm.thanks}</li>}
    {d.menos > 0 && <li>Bloqueo aflojado: {d.menos} puntos menos</li>}
    {d.edits?.length > 0 && <li>Corregido: {d.edits.map((e: any) => e.reason).join("; ")}</li>}
    {d.journal && <li><i>{d.journal}</i></li>}</ul>;
}
