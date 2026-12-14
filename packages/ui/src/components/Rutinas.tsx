"use client";
import { langName, langIcon, tentName, cap } from "@midia/core";
import { useEffect, useRef, useState } from "react";
import { C, liarCalc, planCalc, type Day } from "@midia/core";

type P = { d: Day; set: (path: string[], v: unknown) => void; dis: boolean; hour: number; isToday: boolean };
const g = (d: Day, ...k: string[]): any => k.reduce((o: any, x) => o?.[x], d);
const Check = ({ on, dis, onChange, children }: { on: boolean; dis: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) =>
  <label className="row"><input type="checkbox" checked={on} disabled={dis} onChange={(e) => onChange(e.target.checked)} /><span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="label">{children}</span></label>;
const Fold = ({ title, done, total, open, children }: { title: string; done: number; total: number; open: boolean; children: React.ReactNode }) => {
  const [o, setO] = useState(open);
  return <section className="card"><button className="fold" aria-expanded={o} onClick={() => setO(!o)}><h2>{title}</h2><span className="pill">{done}/{total}</span><span aria-hidden>{o ? "▾" : "▸"}</span></button>
    <div className="bar" style={{ margin: "0 14px" }} aria-hidden><div style={{ width: (done / total) * 100 + "%" }} /></div>{o && <div className="steps">{children}</div>}</section>;
};
const YN = ({ v, dis, onChange, q }: { v?: string; dis: boolean; onChange: (v: string) => void; q: string }) =>
  <div className="yn"><span className="label">{q}</span><span className="seg" role="group" aria-label={q}>
    <button aria-pressed={v === "si"} disabled={dis} onClick={() => onChange("si")}>Sí</button>
    <button className="no" aria-pressed={v === "no"} disabled={dis} onClick={() => onChange("no")}>No</button></span></div>;

export function Manana({ d, set, dis, hour, isToday }: P) {
  const am = g(d, "routine", "am") ?? {}, goals = ((d.goals as { t: string; d?: boolean }[] | undefined) ?? []);
  const [lo, hi] = C.goalsWindow, canWrite = isToday && hour >= lo && hour < hi && !dis;
  const [draft, setDraft] = useState(["", "", ""]);
  const prom = (k: string) => g(d, "routine", "am", "promise", k);
  const flags = [!!am.plan?.trim(), !!am.brief, goals.length > 0, C.promises.every(([k]) => prom(k) !== undefined)];
  const saveGoals = () => { const t = draft.map((x) => x.trim()).filter(Boolean).slice(0, 3); if (t.length) set(["goals"], t.map((x) => ({ t: x.slice(0, 140), d: false }))); };
  return <Fold title="Rutina de la mañana" done={flags.filter(Boolean).length} total={4} open={isToday && hour < 14}>
    <h3>1 · ¿Cómo quieres que sea el día?</h3>
    <textarea defaultValue={am.plan ?? ""} disabled={dis} maxLength={2000} aria-label="Plan del día" placeholder="Escribe tu plan y cómo quieres sentirte…" onBlur={(e) => set(["routine", "am", "plan"], e.target.value)} />
    <h3>2 · Resumen diario</h3>
    <Check on={!!am.brief} dis={dis} onChange={(v) => set(["routine", "am", "brief"], v)}>He leído mi resumen del día</Check>
    <h3>3 · Tres objetivos del día</h3>
    {goals.length ? goals.map((x, i) => <Check key={i} on={!!x.d} dis={dis} onChange={(v) => set(["goals"], goals.map((y, j) => (j === i ? { ...y, d: v } : y)))}>{x.t}</Check>)
      : canWrite ? <div className="goal-in">{draft.map((v, i) => <input key={i} value={v} maxLength={140} aria-label={`Objetivo ${i + 1}`} placeholder={`Objetivo ${i + 1}`} onChange={(e) => setDraft(draft.map((y, j) => (j === i ? e.target.value : y)))} />)}<button className="btn" onClick={saveGoals}>Guardar objetivos</button></div>
      : <p className="empty">{isToday ? (hour < lo ? `Podrás escribirlos de ${lo}:00 a ${hi}:00.` : hour >= hi ? "La ventana para escribirlos (6:00–8:00) ya pasó." : "") : "Sin objetivos este día."}</p>}
    <h3>4 · Promesa de honestidad</h3>
    {C.promises.map(([k, q]) => <YN key={k} q={q} v={prom(k)} dis={dis} onChange={(v) => set(["routine", "am", "promise", k], v)} />)}
  </Fold>;
}

export function Noche({ d, set, dis, hour, isToday }: P) {
  const pm = g(d, "routine", "pm") ?? {}, plan: string = g(d, "routine", "am", "plan") ?? "";
  const lines = plan.split("\n").map((x) => x.trim()).filter(Boolean), rev: Record<string, boolean> = pm.review ?? {};
  const pc = lines.length ? planCalc(rev, lines.length) : (d.planCalc as string | undefined) ?? null;
  const pepi = (d.pepi as Record<string, string> | undefined) ?? {}, liar = liarCalc(d.liar as any);
  const vt = (d.v as Record<string, { s?: number; t?: string }> | undefined) ?? {};
  const hasLiar = C.pepis.some(([k]) => k === "liar"), pepisOk = C.pepis.every(([k]) => (k === "liar" ? liar : pepi[k]) != null) && !!g(d, "liar", "tempt");
  const vOk = C.virtues.every(([k]) => vt[k]?.s);
  const flags = [!!pm.auto, !!pc, pepisOk, vOk, !!pm.goalsReview, !!pm.stretch, !!pm.thanks?.trim()];
  // Temporizador de estiramiento 5 min
  const [left, setLeft] = useState<number | null>(null); const tm = useRef<ReturnType<typeof setInterval>>(undefined);
  const stop = () => { clearInterval(tm.current); setLeft(null); };
  useEffect(() => () => clearInterval(tm.current), []);
  const start = () => { let n = 300; setLeft(n); tm.current = setInterval(() => { n--; setLeft(n); if (n <= 0) { stop(); navigator.vibrate?.([200, 100, 200]); if (isToday) set(["routine", "pm", "stretch"], true); } }, 1000); };
  const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  return <Fold title="Rutina de la noche" done={flags.filter(Boolean).length} total={7} open={isToday && hour >= 19}>
    <h3>1 · Autosugestión</h3><Check on={!!pm.auto} dis={dis} onChange={(v) => set(["routine", "pm", "auto"], v)}>He leído mis frases de autosugestión</Check>
    <h3>2 · Repaso del plan de la mañana</h3>
    {lines.length ? lines.map((l, i) => <div key={i} className="yn"><span className="label">{l}</span><span className="seg" role="group" aria-label={l}>
      <button aria-pressed={rev[i] === true} disabled={dis} onClick={() => set(["routine", "pm", "review", String(i)], true)}>✅</button>
      <button className="no" aria-pressed={rev[i] === false} disabled={dis} onClick={() => set(["routine", "pm", "review", String(i)], false)}>❌</button></span></div>)
      : <div className="yn"><span className="label">¿Ha ido el día como querías?</span><span className="seg" role="group" aria-label="Valoración del día">
        {[["si", "Sí"], ["medias", "A medias"], ["no", "No"]].map(([k, l]) => <button key={k} aria-pressed={d.planCalc === k} disabled={dis} onClick={() => set(["planCalc"], k)}>{l}</button>)}</span></div>}
    <label className="mini">Comunicación · lo que salió bien<textarea defaultValue={g(d, "comm", "win") ?? ""} disabled={dis} maxLength={300} onBlur={(e) => set(["comm", "win"], e.target.value)} /></label>
    <label className="mini">Comunicación · lo que falló<textarea defaultValue={g(d, "comm", "fail") ?? ""} disabled={dis} maxLength={300} onBlur={(e) => set(["comm", "fail"], e.target.value)} /></label>
    <h3>3 · {tentName()}</h3>
    {C.pepis.map(([k, e, l]) => { const v = k === "liar" ? liar : pepi[k];
      return <div key={k} className="yn"><span className="label">{e} {l}{k === "liar" && !liar && <small className="sub"> · responde abajo</small>}</span>
        <span className="seg" role="group" aria-label={l}><button aria-pressed={v === "ok"} disabled={dis || k === "liar"} onClick={() => set(["pepi", k], "ok")}>OK</button>
          <button className="no" aria-pressed={v === "fall"} disabled={dis || k === "liar"} onClick={() => set(["pepi", k], "fall")}>Caí</button></span></div>; })}
    {hasLiar && <><YN q="¿Has mentido hoy?" v={g(d, "liar", "lie")} dis={dis} onChange={(v) => set(["liar", "lie"], v)} />
    <YN q="¿Has hablado mal de alguien?" v={g(d, "liar", "gossip")} dis={dis} onChange={(v) => set(["liar", "gossip"], v)} /></>}
    <YN q="¿Has evitado tus tentaciones?" v={g(d, "liar", "tempt")} dis={dis} onChange={(v) => set(["liar", "tempt"], v)} />
    <h3>4 · Virtudes</h3>
    {C.virtues.map(([k, l]) => <div key={k} className="virt"><div className="yn"><span className="label">{l}</span><span className="seg" role="group" aria-label={`${l}, puntuación`}>
      {[1, 2, 3, 4, 5].map((n) => <button key={n} aria-pressed={vt[k]?.s === n} disabled={dis} onClick={() => set(["v", k, "s"], n)}>{n}</button>)}</span></div>
      <input defaultValue={vt[k]?.t ?? ""} disabled={dis} maxLength={300} placeholder="Un caso de hoy…" aria-label={`${l}: caso`} onBlur={(e) => set(["v", k, "t"], e.target.value)} /></div>)}
    {vOk && <p className="sub">Media: {(C.virtues.reduce((s, [k]) => s + (vt[k].s ?? 0), 0) / C.virtues.length).toLocaleString("es-ES", { maximumFractionDigits: 1 })}/5</p>}
    <h3>5 · Objetivos y estudio</h3><Check on={!!pm.goalsReview} dis={dis} onChange={(v) => set(["routine", "pm", "goalsReview"], v)}>He marcado mis objetivos y mis horas de estudio</Check>
    <h3>6 · Estiramiento · 5 min</h3>
    <div className="stretch">{left == null ? <button className="btn" disabled={dis} onClick={start}>Empezar</button> : <><b aria-live="off">{mm(left)}</b><button className="btn" onClick={stop}>Parar</button></>}
      <Check on={!!pm.stretch} dis={dis} onChange={(v) => set(["routine", "pm", "stretch"], v)}>Hecho</Check></div>
    <h3>7 · Agradecer</h3>
    <textarea defaultValue={pm.thanks ?? ""} disabled={dis} maxLength={600} aria-label={C.thanksLabel} placeholder={C.thanksLabel + "…"} onBlur={(e) => set(["routine", "pm", "thanks"], e.target.value)} />
  </Fold>;
}
