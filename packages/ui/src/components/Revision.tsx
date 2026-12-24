import { useEffect, useState } from "react";
import Link from "next/link";
import { enLight, ud, C, COMM_CRITERIA, weekData, REVIEW_MODES, duracion, ratingAvg, aCats, rutinarios, addDays, fromIso, habitIds, isoDate, mondayOf, notaOf, questionIds, reviewMonday, weekNota, type Rev, type WeekReview, type Days, type ReviewMode, type WGoal, type Week, type WeekIA } from "@midia/core";
import { flecha } from "./Mes";
import Goals from "./Goals";
import HabitGrid from "./HabitGrid";
import Objeto3D from "./Objeto3D";
import { irA as irPartes } from "./Partes";
import { Volver, irA as irLight } from "./Camino";
import { apiFetch } from "../lib/api";
import { loadCol, patchDoc, setIn } from "../lib/store";

const fmt = (d: string) => fromIso(d).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
const TXT: Record<ReviewMode, [string, string, string]> = {
  trabajo: ["¿Qué ha ido bien en el trabajo?", "¿Qué se puede mejorar y por qué?", "Objetivos rutinarios para la semana que viene"],
  estudio: ["¿Qué avances ha habido en el estudio?", "¿Qué se puede mejorar o ha quedado pendiente?", "Objetivos rutinarios para la semana que viene"],
  comunicacion: ["¿Qué conversaciones relevantes ha habido? (reuniones, desacuerdos, mensajes delicados…)", "¿Qué se podría haber hecho mejor?", "Objetivos rutinarios para la semana que viene"],
};

const BASE = "/calendario?p=revision", url = (r: string) => (r ? `${BASE}&r=${r}` : BASE);
/** Las tres revisiones, en orden: ?r= de la subpágina de Calendario. "trabajo" reúne Trabajo y Estudio. */
const irA: typeof irPartes = (e, url) => (enLight() ? irLight : irPartes)(e, url);
export const REVS = ["habitos", "comunicacion", "trabajo"] as const;
/** Las que se ven: sin la función de comunicación, esa revisión no aparece. */
export const revs = () => REVS.filter((k) => k !== "comunicacion" || C.features?.comunicacion !== false);
const OBJ = { habitos: "diana", comunicacion: "bocadillo", trabajo: "portatil" };

/** Revisión semanal: índice con las tres revisiones, el análisis de la IA y las semanas anteriores (r = "") o una de las tres revisiones. */
export default function Revision({ r: sub, ir, days, exams }: { r: (typeof REVS)[number] | ""; ir: number; days: Days; exams: Record<string, any> }) {
  const today = isoDate(new Date()), mon = reviewMonday(today), next = addDays(mon, 7), end = addDays(mon, 6) < today ? addDays(mon, 6) : today;
  const [weeks, setWeeks] = useState<Record<string, Week>>(), [mode, setMode] = useState<ReviewMode>(), [err, setErr] = useState(""), [saved, setSaved] = useState(false), [busy, setBusy] = useState(false), [iaErr, setIaErr] = useState("");
  useEffect(() => { loadCol("weeks").then(setWeeks).catch(() => { setErr("No se pudieron cargar las semanas."); setWeeks({}); }); }, []);
  if (!weeks) return <p>Cargando…</p>;
  const w = weeks[mon] ?? {}, nw = weeks[next] ?? {}, rv = (w.review ?? {}) as Partial<Record<ReviewMode, WeekReview>>;
  const student = Object.keys(exams).length > 0 || C.habits.some(([k, l]) => /estud|oposi|repaso|examen/i.test(k + l));
  const cur: ReviewMode = sub === "comunicacion" ? sub : student ? mode ?? "estudio" : "trabajo";
  // Por campo: cada revisión guarda solo su ruta y no pisa las otras.
  const put = (wk: string, path: string[], value: unknown) => { setWeeks((p) => { const n = structuredClone(p!); setIn((n[wk] ??= {}), path, value); return n; }); setSaved(false); return patchDoc("weeks", wk, path, value).then(() => { setSaved(true); setErr(""); }).catch(() => setErr("No se pudo guardar.")); };
  const setRv = (m: ReviewMode, patch: Partial<WeekReview>) => put(mon, ["review", m], { ...rv[m], ...patch });
  const past = Object.entries(weeks).filter(([m, x]) => m !== mon && x.review).map(([m, x]) => [m, x.review as Partial<Record<ReviewMode, WeekReview>>] as const).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 12);
  const r = rv[cur] ?? {}, rows = Array.from({ length: 7 }, (_, i) => days[addDays(mon, i)]).filter(Boolean), notas = rows.map((x) => notaOf(x, habitIds, questionIds)), avg = notas.length ? Math.round((notas.reduce((a, b) => a + b, 0) / notas.length) * 10) / 10 : null;
  const horas = (k: "ep" | "et" | "tt") => rows.reduce((a, x) => a + (x.hours?.[k] || 0), 0) * 60, trab = horas("tt"), wn = weekNota(w), locked = mon < mondayOf(today);
  // Objetivos de la semana que se revisa: los rutinarios, los que salieron de la revisión anterior y los disruptivos
  const objs = ([["Rutinarios", ["cats"], rutinarios(w)], ...REVIEW_MODES.map(([k, l]) => [`De la revisión · ${l}`, ["rev", k], (w.rev as Rev | undefined)?.[k]]), ["Disruptivos", ["big"], w.big]] as [string, string[], WGoal[] | undefined][]).filter(([, , l]) => l?.length);
  // Cuánto llevas de cada revisión: hábitos cumplidos esa semana, o apartados rellenados (tres; cuatro en comunicación, que además se puntúa)
  const partes = (m: ReviewMode) => { const x = rv[m] ?? {}; return [m === "comunicacion" ? x.cargas : x.bien, x.mal, x.notas, m === "comunicacion" && Object.keys(x.ratings ?? {}).length].filter(Boolean).length; };
  const hechos = rows.reduce((a, x) => a + habitIds.filter((k) => x.habits?.[k]).length, 0), tot = rows.length * habitIds.length, nc = partes("comunicacion"), nt = Math.max(partes("trabajo"), student ? partes("estudio") : 0);
  const est = (n: number, de: number) => (n === 0 ? "Sin empezar" : n === de ? "Completa" : `${n} de ${de} apartados`);
  const info = { habitos: ["Objetivos y hábitos", tot ? hechos / tot : 0, tot ? `${hechos} de ${tot} hábitos cumplidos` : "Sin días registrados"], comunicacion: ["Comunicación", nc / 4, est(nc, 4)], trabajo: [student ? "Estudio o trabajo" : "Trabajo", nt / 3, est(nt, 3)] } as Record<(typeof REVS)[number], [string, number, string]>;
  const sig = sub && revs()[revs().indexOf(sub) + 1];
  const ia = w.ia as WeekIA | undefined;
  const analizar = async () => { setBusy(true); setIaErr(""); try {
    const ctx = weekData(days, w, mon, today, C.habits, C.questions.map(([k]) => k));
    const res = await apiFetch("/api/ai/plan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "semana", ctx }) }), j = await res.json(); if (!res.ok) throw new Error(j.error ?? "Error de la IA.");
    await put(mon, ["ia"], { ...j, at: new Date().toISOString() });
  } catch (e) { setIaErr((e as Error).message); } finally { setBusy(false); } };
  const area = (k: "bien" | "mal" | "notas" | "cargas", label: string) => <label className="rv-f">{label}<textarea key={cur + k} rows={3} maxLength={1200} defaultValue={(r as any)[k] ?? ""} onBlur={(e) => e.target.value !== ((r as any)[k] ?? "") && setRv(cur, { [k]: e.target.value })} /></label>;
  const semana = `Semana del ${fmt(mon)} al ${fmt(addDays(mon, 6))}`, estado = <p className="status" role="status">{err || (saved ? "Guardado." : "")}</p>;
  if (!sub) return <div key="indice" style={{ ["--ir" as string]: ir }}>
    <header className="dh">{enLight() && <Volver href="/progreso" a="Progreso" />}<div className="dh-t"><h1 className="hl">Revisión semanal</h1><p className="lb">{semana}</p></div></header>
    <nav className="group" aria-label="Revisiones">{revs().map((k) => <a key={k} className="ar rv-i" href={url(k)} onClick={(e) => irA(e, url(k))}><Objeto3D kind={OBJ[k]} level={info[k][1]} size={76} /><span className="ar-t"><b>{info[k][0]}</b><span className="lb">{info[k][2]}</span></span>{flecha("m9 5 7 7-7 7")}</a>)}</nav>
    <h2 className="ti">Qué mejorar</h2>
    <section className="panel sec ia" aria-label="Análisis de la semana" aria-busy={busy}>
      {ia && <><p className="ia-r">{ia.resumen}</p>
        <ol className="ia-m">{ia.mejorar.map((m, i) => <li key={i}><h3>{m.que}</h3><p className="lb">{m.dato}</p><p className="ia-a">{m.accion}</p></li>)}</ol>
        {ia.bien.length > 0 && <><h3>Aspectos positivos</h3><ul className="ia-b">{ia.bien.map((b, i) => <li key={i}>{b}</li>)}</ul></>}</>}
      {!ia && <p>{rows.length ? ud("Claude compara sus hábitos, su ánimo y lo que ha escrito, y le propone hasta tres cambios para la próxima semana.", "Claude compara tus hábitos, tu ánimo y lo que has escrito, y te propone hasta tres cambios para la semana que viene.") : ud("Cuando registre algún día de esta semana podrá analizarla.", "Cuando registres algún día de esta semana podrás analizarla.")}</p>}
      <button type="button" className={"b " + (ia ? "b-out" : "b-fill")} onClick={analizar} disabled={busy || !rows.length}>{busy ? "Analizando…" : ia ? "Volver a analizar" : "Analizar la semana"}</button>
      {iaErr && <p className="msg" role="alert">{iaErr}</p>}
      <p className="lb">{ia && `Analizada el ${new Date(ia.at).toLocaleString("es-ES", { weekday: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}. `}Se envían a Claude los datos de esta semana, incluido el diario. Puede equivocarse.</p>
    </section>
    {past.length > 0 && <><h2 className="ti">Revisiones anteriores</h2>
      <div className="group">{past.map(([m, rr]) => { const ra = ratingAvg(rr.comunicacion); return <details key={m} className="li pad" style={{ display: "block" }}><summary style={{ minHeight: 44, cursor: "pointer" }}><b>Semana del {fmt(m)}</b>{ra != null && <span className="chip" style={{ marginLeft: 8 }}>Comunicación {ra.toLocaleString("es-ES")}/5</span>}</summary>
        {REVIEW_MODES.map(([k, l]) => { const x = rr[k]; const t = [x?.bien, x?.mal, x?.notas, x?.cargas].filter(Boolean); return t.length ? <div key={k}><p className="lb" style={{ marginTop: 8 }}>{l}</p>{t.map((z, i) => <p key={i} style={{ whiteSpace: "pre-wrap" }}>{z}</p>)}</div> : null; })}</details>; })}</div></>}
    {estado}</div>;
  return <div key={sub} style={{ ["--ir" as string]: ir }}>
    <header className="dh"><a className="ib" href={BASE} onClick={(e) => irA(e, BASE)} aria-label="Volver a la revisión semanal">{flecha("m15 5-7 7 7 7")}</a><div className="dh-t"><h1 className="hl">{info[sub][0]}</h1><p className="lb">{semana}</p></div></header>
    {sub === "habitos" ? <>
    <HabitGrid days={days} end={end} title="Hábitos de la semana" />
    <p className="lb">{avg == null ? "No hay ningún día registrado esa semana." : `Nota media ${avg.toLocaleString("es-ES")}/10 en ${notas.length} ${notas.length === 1 ? "día" : "días"}.`}{wn != null && ` Objetivos de la semana: ${wn.toLocaleString("es-ES")}/10.`}</p>
    <h2 className="ti">Objetivos de esa semana</h2>
    {objs.length ? <div className="group areas">{objs.map(([l, path, list]) => <section key={path.join()}><h2>{l}</h2><Goals title={l} list={list!} locked={locked} onChange={(g) => put(mon, path, path[0] === "cats" ? aCats(g) : g)} /></section>)}</div>
      : <section className="panel sec"><p>Esa semana no tenía objetivos. Se añaden en <Link className="link" href="/semana">Semana</Link>.</p></section>}
    <h2 className="ti">Objetivos disruptivos para la semana que viene</h2>
    <section className="panel sec"><p className="lb">Hasta cinco metas de crecimiento, fuera de la rutina habitual. El plan de hoy y el Coach las tendrán en cuenta.</p>
      <Goals title="disruptivos" list={nw.big ?? []} locked={false} onChange={(g) => put(next, ["big"], g.slice(0, 5))} /></section>
    </> : <>
    {sub === "trabajo" && student && <div className="rv-t" role="group" aria-label="Tipo de revisión">{(["estudio", "trabajo"] as const).map((k) => <button key={k} type="button" aria-pressed={k === cur} onClick={() => setMode(k)}>{k === "estudio" ? "Estudio" : "Trabajo"}</button>)}</div>}
    <section className="panel sec" aria-label={"Revisión de " + REVIEW_MODES.find(([k]) => k === cur)![1]}>
      {cur !== "comunicacion" && C.features?.horas !== false && <p className="lb">Esta semana: {duracion(horas("ep"))} de tiempo efectivo y {duracion(horas("et"))} en total{trab > 0 && `, de ellos ${duracion(trab)} de trabajo`}.</p>}
      {cur === "comunicacion" ? <>{area("cargas", TXT.comunicacion[0])}
        <fieldset className="rt"><legend className="lb">{ud("Evalúese de 1 (mal) a 5 (muy bien)", "Evalúate de 1 (mal) a 5 (muy bien)")}</legend>
          {COMM_CRITERIA.map(([k, l]) => <div key={k} className="rt-r col" role="radiogroup" aria-label={l}><span>{l}</span><span className="rt-n">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={r.ratings?.[k] === n} aria-label={`${l}: ${n}`} onClick={() => setRv(cur, { ratings: { ...r.ratings, [k]: n } })}>{n}</button>)}</span></div>)}</fieldset>
        <div className="rt-r"><span id="fl">Errores de comunicación esta semana</span><span><button type="button" className="rt-b" aria-label="Una menos" onClick={() => setRv(cur, { fallos: Math.max(0, (r.fallos ?? 0) - 1) })}>−</button><b aria-labelledby="fl" style={{ margin: "0 10px" }}>{r.fallos ?? 0}</b><button type="button" className="rt-b" aria-label="Una más" onClick={() => setRv(cur, { fallos: Math.min(99, (r.fallos ?? 0) + 1) })}>+</button></span></div>
        {area("mal", TXT.comunicacion[1])}</> : <>{area("bien", TXT[cur][0])}{area("mal", TXT[cur][1])}</>}
      {area("notas", "Valoración general de la semana")}
    </section>
    <h2 className="ti">{TXT[cur][2]}</h2>
    <section className="panel sec"><p className="lb">Es la misma lista que aparecerá en Semana.</p><Goals title="rutinarios" list={rutinarios(nw)} locked={false} onChange={(g) => put(next, ["cats"], aCats(g))} /></section>
    </>}
    <p className="rv-s"><a className="b b-fill" href={url(sig || "")} onClick={(e) => irA(e, url(sig || ""))}>{sig ? `Seguir con ${info[sig][0].toLowerCase()}` : "Terminar la revisión"}</a></p>
    {estado}</div>;
}
