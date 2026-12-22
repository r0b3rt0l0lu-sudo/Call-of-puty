"use client";
import { useEffect, useState } from "react";
import { C, COMM_CRITERIA, weekData, REVIEW_MODES, ratingAvg, addDays, catIds, fromIso, habitIds, isoDate, mondayOf, notaOf, questionIds, reviewMonday, weekNota, type Rev, type WeekReview, type ReviewMode, type WGoal, type Week, type WeekIA } from "@midia/core";
import Goals from "../components/Goals";
import HabitGrid from "../components/HabitGrid";
import { apiFetch } from "../lib/api";
import { useDays } from "../lib/useDays";
import { loadCol, patchDoc } from "../lib/store";

const fmt = (d: string) => fromIso(d).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
const TXT: Record<ReviewMode, [string, string, string]> = {
  trabajo: ["¿Qué ha ido bien en el trabajo?", "¿Qué ha salido mal y por qué?", "Objetivos de trabajo para la semana que viene"],
  estudio: ["¿Qué has avanzado en el estudio?", "¿Qué ha salido mal o has dejado sin ver?", "Objetivos de estudio para la semana que viene"],
  comunicacion: ["¿Qué conversaciones o cargas comunicativas has tenido? (reuniones, discusiones, mensajes difíciles…)", "¿Qué podrías haber hecho mejor?", "Objetivos de comunicación para la semana que viene"],
};

/** Rendición de cuentas semanal: rejilla de hábitos, tres revisiones (trabajo, estudio, comunicación) y objetivos de la semana siguiente, disruptivos incluidos. */
export default function Revision() {
  const today = isoDate(new Date()), mon = reviewMonday(today), next = addDays(mon, 7), end = addDays(mon, 6) < today ? addDays(mon, 6) : today;
  const { days, ready } = useDays(), [weeks, setWeeks] = useState<Record<string, Week>>({}), [exams, setExams] = useState<Record<string, any>>({}), [mode, setMode] = useState<ReviewMode>("trabajo"), [err, setErr] = useState(""), [saved, setSaved] = useState(false), [busy, setBusy] = useState(false), [iaErr, setIaErr] = useState("");
  useEffect(() => { loadCol("weeks").then(setWeeks).catch(() => setErr("No se pudieron cargar las semanas.")); loadCol("exams").then(setExams).catch(() => {}); }, []);
  if (!ready) return <main><p>Cargando…</p></main>;
  const w = weeks[mon] ?? {}, nw = weeks[next] ?? {}, rv = (w.review ?? {}) as Partial<Record<ReviewMode, WeekReview>>, rev = (nw.rev ?? {}) as Rev;
  const student = Object.keys(exams).length > 0 || C.habits.some(([k, l]) => /estud|oposi|repaso|examen/i.test(k + l));
  const modes = REVIEW_MODES.filter(([k]) => k !== "estudio" || student), cur = modes.some(([k]) => k === mode) ? mode : "trabajo";
  const put = (wk: string, key: string, value: unknown) => { setWeeks((p) => ({ ...p, [wk]: { ...p[wk], [key]: value } })); setSaved(false); return patchDoc("weeks", wk, [key], value).then(() => setSaved(true)).catch(() => setErr("No se pudo guardar.")); };
  const setRv = (m: ReviewMode, patch: Partial<WeekReview>) => put(mon, "review", { ...rv, [m]: { ...rv[m], ...patch } });
  const setObj = (m: ReviewMode, g: WGoal[]) => put(next, "rev", { ...rev, [m]: g.slice(0, 5) });
  const past = Object.entries(weeks).filter(([m, x]) => m !== mon && x.review).map(([m, x]) => [m, x.review as Partial<Record<ReviewMode, WeekReview>>] as const).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 12);
  const r = rv[cur] ?? {}, rows = Array.from({ length: 7 }, (_, i) => days[addDays(mon, i)]).filter(Boolean), notas = rows.map((x) => notaOf(x, habitIds, questionIds)), avg = notas.length ? Math.round((notas.reduce((a, b) => a + b, 0) / notas.length) * 10) / 10 : null;
  const horas = Math.round(rows.reduce((a, x) => a + (+(x as any).hours?.et || 0), 0) * 10) / 10, wn = weekNota(w, catIds);
  const ia = w.ia as WeekIA | undefined;
  const analizar = async () => { setBusy(true); setIaErr(""); try {
    const ctx = weekData(days, w, mon, today, C.habits, C.questions.map(([k]) => k));
    const res = await apiFetch("/api/ai/plan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "semana", ctx }) }), j = await res.json(); if (!res.ok) throw new Error(j.error ?? "Error de la IA.");
    await put(mon, "ia", { ...j, at: new Date().toISOString() });
  } catch (e) { setIaErr((e as Error).message); } finally { setBusy(false); } };
  const area = (k: "bien" | "mal" | "notas" | "cargas", label: string) => <label className="rv-f">{label}<textarea key={cur + k} rows={3} maxLength={1200} defaultValue={(r as any)[k] ?? ""} onBlur={(e) => e.target.value !== ((r as any)[k] ?? "") && setRv(cur, { [k]: e.target.value })} /></label>;
  return <main>
    <header className="dh"><div className="dh-t"><h1 className="hl">Revisión semanal</h1><p className="lb">Semana del {fmt(mon)} al {fmt(addDays(mon, 6))}</p></div></header>
    <HabitGrid days={days} end={end} title="Tus hábitos esta semana" />
    <p className="lb" style={{ margin: "10px 4px" }}>{avg == null ? "Sin días con datos." : `Nota media ${avg.toLocaleString("es-ES")}/10 en ${notas.length} días.`}{wn != null && ` Objetivos de la semana: ${wn.toLocaleString("es-ES")}/10.`}</p>
    <div className="rv-t" role="group" aria-label="Tipo de revisión">{modes.map(([k, l]) => <button key={k} type="button" className={"chip" + (k === cur ? " pri" : "")} aria-pressed={k === cur} onClick={() => setMode(k)} style={{ minHeight: 44 }}>{l}</button>)}</div>
    <section className="panel sec" aria-label={"Revisión de " + REVIEW_MODES.find(([k]) => k === cur)![1]}>
      {cur === "estudio" && <p className="lb">Has registrado {horas.toLocaleString("es-ES")} h de estudio esta semana.</p>}
      {cur === "comunicacion" ? <>{area("cargas", TXT.comunicacion[0])}
        <fieldset className="rt"><legend className="lb">Evalúate de 1 (mal) a 5 (muy bien)</legend>
          {COMM_CRITERIA.map(([k, l]) => <div key={k} className="rt-r col" role="radiogroup" aria-label={l}><span>{l}</span><span className="rt-n">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={r.ratings?.[k] === n} aria-label={`${l}: ${n}`} className={"rt-b" + (r.ratings?.[k] === n ? " on" : "")} onClick={() => setRv(cur, { ratings: { ...r.ratings, [k]: n } })}>{n}</button>)}</span></div>)}</fieldset>
        <div className="rt-r"><span id="fl">Metidas de pata esta semana</span><span><button type="button" className="rt-b" aria-label="Una menos" onClick={() => setRv(cur, { fallos: Math.max(0, (r.fallos ?? 0) - 1) })}>−</button><b aria-labelledby="fl" style={{ margin: "0 10px" }}>{r.fallos ?? 0}</b><button type="button" className="rt-b" aria-label="Una más" onClick={() => setRv(cur, { fallos: Math.min(99, (r.fallos ?? 0) + 1) })}>+</button></span></div>
        {area("mal", TXT.comunicacion[1])}</> : <>{area("bien", TXT[cur][0])}{area("mal", TXT[cur][1])}</>}
      {area("notas", "Cuéntalo con tus palabras: ¿cómo te ha ido la semana?")}
    </section>
    <h2 className="ti" style={{ margin: "18px 4px 8px" }}>Qué mejorar</h2>
    <section className="panel sec ia" aria-label="Análisis de tu semana" aria-busy={busy}>
      {ia && <><p className="ia-r">{ia.resumen}</p>
        <ol className="ia-m">{ia.mejorar.map((m, i) => <li key={i}><h3>{m.que}</h3><p className="lb">{m.dato}</p><p className="ia-a">{m.accion}</p></li>)}</ol>
        {ia.bien.length > 0 && <><h3>Lo que ha funcionado</h3><ul className="ia-b">{ia.bien.map((b, i) => <li key={i}>{b}</li>)}</ul></>}</>}
      {!ia && <p>{rows.length ? "Claude compara tus hábitos, tu ánimo y lo que has escrito, y te propone hasta tres cambios para la semana que viene." : "Cuando registres algún día de esta semana podrás analizarla."}</p>}
      <button type="button" className={"b " + (ia ? "b-out" : "b-fill")} onClick={analizar} disabled={busy || !rows.length}>{busy ? "Analizando…" : ia ? "Volver a analizar" : "Analizar mi semana"}</button>
      {iaErr && <p className="msg" role="alert">{iaErr}</p>}
      <p className="lb">{ia && `Analizada el ${new Date(ia.at).toLocaleString("es-ES", { weekday: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}. `}Se envían a Claude los datos de esta semana, incluido tu diario. Puede equivocarse.</p>
    </section>
    <h2 className="ti" style={{ margin: "18px 4px 8px" }}>{TXT[cur][2]} <span className="lb">(semana del {fmt(next)}, máx. 5)</span></h2>
    <section className="panel sec"><Goals title={REVIEW_MODES.find(([k]) => k === cur)![1]} list={rev[cur] ?? []} locked={false} onChange={(g) => setObj(cur, g)} /></section>
    <h2 className="ti" style={{ margin: "18px 4px 8px" }}>⚡ Objetivos disruptivos <span className="lb">(máx. 5)</span></h2>
    <section className="panel sec"><p className="lb">Cosas que rompen tu rutina para salir del torbellino de hábitos: la semana que viene voy a… El plan de hoy y el Coach las tendrán en cuenta.</p>
      <Goals title="disruptivos" list={nw.big ?? []} locked={false} onChange={(g) => put(next, "big", g.slice(0, 5))} /></section>
    {past.length > 0 && <><h2 className="ti" style={{ margin: "22px 4px 8px" }}>Revisiones anteriores</h2>
      <div className="group">{past.map(([m, rr]) => { const ra = ratingAvg(rr.comunicacion); return <details key={m} className="li pad" style={{ display: "block" }}><summary style={{ minHeight: 44, cursor: "pointer" }}><b>Semana del {fmt(m)}</b>{ra != null && <span className="chip" style={{ marginLeft: 8 }}>Comunicación {ra.toLocaleString("es-ES")}/5</span>}</summary>
        {REVIEW_MODES.map(([k, l]) => { const x = rr[k]; const t = [x?.bien, x?.mal, x?.notas, x?.cargas].filter(Boolean); return t.length ? <div key={k}><p className="lb" style={{ marginTop: 8 }}>{l}</p>{t.map((z, i) => <p key={i} style={{ whiteSpace: "pre-wrap" }}>{z}</p>)}</div> : null; })}</details>; })}</div></>}
    <p className="status" role="status">{err || (saved ? "Guardado." : "")}</p>
  </main>;
}
