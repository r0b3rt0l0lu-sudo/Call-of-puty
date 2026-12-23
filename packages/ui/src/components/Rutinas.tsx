"use client";
import { ud, tentName } from "@midia/core";
import { useEffect, useRef, useState } from "react";
import { sinEmoji } from "../lib/texto";
import { C, iconFor, liarCalc, planCalc, stepOn, type Day } from "@midia/core";
import Objeto3D from "./Objeto3D";
import SiNo from "./SiNo";
const cust = (r: "am" | "pm") => C.routine?.[r]?.custom ?? [];
type P = { d: Day; set: (path: string[], v: unknown) => void; dis: boolean; hour: number; isToday: boolean };
const nObj = () => C.objetivosDia ?? 3, estudia = () => C.features?.examenes !== false;
const g = (d: Day, ...k: string[]): any => k.reduce((o: any, x) => o?.[x], d);
const Check = ({ on, dis, onChange, children }: { on: boolean; dis: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) =>
  <label className="row"><input type="checkbox" checked={on} disabled={dis} onChange={(e) => onChange(e.target.checked)} /><span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="label">{children}</span></label>;
type Paso = { id: string; obj: string; t: string; ok: boolean; body: React.ReactNode };
type Hecho = [id: string, ok: boolean][];
/** Pasos activos de cada rutina y si están hechos: los desactivados ni se muestran ni cuentan. */
const activos = (r: "am" | "pm", l: Hecho, d: Day): Hecho => [...l.filter(([k]) => stepOn(C.routine?.[r], k)), ...cust(r).map(([k]): Hecho[number] => [k, !!g(d, "routine", r, "custom", k)])];
export const hechosAm = (d: Day) => { const am = g(d, "routine", "am") ?? {}; return activos("am", [["plan", !!am.plan?.trim()], ["brief", !!am.brief], ["goals", !!(d.goals as unknown[] | undefined)?.length], ["promise", C.promises.every(([k]) => am.promise?.[k] !== undefined)]], d); };
export const hechosPm = (d: Day) => { const pm = g(d, "routine", "pm") ?? {}, plan = String(g(d, "routine", "am", "plan") ?? "").split("\n").filter((x) => x.trim());
  return activos("pm", [["auto", !!pm.auto], ["review", !!(plan.length ? planCalc(pm.review ?? {}, plan.length) : d.planCalc)], ["pepis", C.pepis.every(([k]) => (k === "liar" ? liarCalc(d.liar as any) : g(d, "pepi", k)) != null) && !!g(d, "liar", "tempt")], ["virtues", C.virtues.every(([k]) => g(d, "v", k, "s"))], ["goalsReview", !!pm.goalsReview], ["stretch", !!pm.stretch], ["thanks", !!pm.thanks?.trim()]], d); };
/** Un paso por pantalla. Su objeto se llena al completarlo y arriba queda la fila de pasos para saltar entre ellos. */
const Pasos = ({ title, hechos, cuerpo, r, d, set, dis }: { title: string; hechos: Hecho; cuerpo: Record<string, [obj: string, t: string, body: React.ReactNode]> } & Pick<P, "d" | "set" | "dis"> & { r: "am" | "pm" }) => {
  const pasos: Paso[] = hechos.map(([id, ok]) => { const c = cust(r).find(([k]) => k === id), [obj, t, body] = c ? [iconFor(c[0], c[1]), c[1], <Check key={id} on={ok} dis={dis} onChange={(v) => set(["routine", r, "custom", id], v)}>Hecho</Check>] : cuerpo[id]; return { id, obj, t, ok, body }; });
  const [i, setI] = useState(() => Math.max(0, hechos.findIndex(([, ok]) => !ok))), [ir, setIr] = useState(0), p = pasos[Math.min(i, pasos.length - 1)], sec = useRef<HTMLElement>(null);
  // iOS no quita el foco al tocar un botón: sin este blur, lo escrito en el paso se perdería al cambiarlo
  const ve = (n: number) => { (document.activeElement as HTMLElement | null)?.blur(); setIr(n > i ? 1 : -1); setI(n); if (sec.current!.getBoundingClientRect().top < 0) sec.current!.scrollIntoView(); };
  if (!p) return null;
  return <section ref={sec} className="panel pasos" aria-label={title}><p className="lb">{title} · {hechos.filter(([, ok]) => ok).length} de {pasos.length}</p>
    <div className="pasos-n">{pasos.map((x, n) => <button key={x.id} type="button" aria-label={`${x.t}: ${x.ok ? "hecho" : "pendiente"}`} aria-current={n === i ? "step" : undefined} onClick={() => ve(n)}><i className={x.ok ? "on" : undefined} /></button>)}</div>
    <div key={p.id} className="paso" style={{ ["--ir" as string]: ir }}><Objeto3D kind={p.obj} level={p.ok ? 1 : 0.12} size={132} /><h2 className="ti">{p.t}</h2>{p.body}</div>
    <div className="pasos-f"><button type="button" className="b b-tonal" disabled={i === 0} onClick={() => ve(i - 1)}>Anterior</button><button type="button" className="b" disabled={i >= pasos.length - 1} onClick={() => ve(i + 1)}>Siguiente</button></div></section>;
};

export function Manana({ d, set, dis, hour, isToday }: P) {
  const am = g(d, "routine", "am") ?? {}, goals = ((d.goals as { t: string; d?: boolean }[] | undefined) ?? []);
  const [lo, hi] = C.goalsWindow, canWrite = isToday && hour >= lo && hour < hi && !dis;
  const [draft, setDraft] = useState(() => Array<string>(nObj()).fill(""));
  const prom = (k: string) => g(d, "routine", "am", "promise", k);
  const saveGoals = () => { const t = draft.map((x) => x.trim()).filter(Boolean); if (t.length) set(["goals"], t.map((x) => ({ t: x.slice(0, 140), d: false }))); };
  return <Pasos title="Rutina de la mañana" r="am" d={d} set={set} dis={dis} hechos={hechosAm(d)} cuerpo={{
    plan: ["lapiz", "Plan del día", <textarea key="t" defaultValue={am.plan ?? ""} disabled={dis} maxLength={2000} aria-label="Plan del día" placeholder={ud("Escriba su plan y cómo quiere sentirse…", "Escribe tu plan y cómo quieres sentirte…")} onBlur={(e) => set(["routine", "am", "plan"], e.target.value)} />],
    brief: ["libro", "Resumen diario", <Check key="t" on={!!am.brief} dis={dis} onChange={(v) => set(["routine", "am", "brief"], v)}>He leído mi resumen del día</Check>],
    goals: ["diana", ["Objetivo del día", "Dos objetivos del día", "Tres objetivos del día"][nObj() - 1], goals.length ? goals.map((x, i) => <Check key={i} on={!!x.d} dis={dis} onChange={(v) => set(["goals"], goals.map((y, j) => (j === i ? { ...y, d: v } : y)))}>{x.t}</Check>)
      : canWrite ? <div className="goal-in">{draft.map((v, i) => <input key={i} value={v} maxLength={140} aria-label={`Objetivo ${i + 1}`} placeholder={`Objetivo ${i + 1}`} onChange={(e) => setDraft(draft.map((y, j) => (j === i ? e.target.value : y)))} />)}<button className="btn" onClick={saveGoals}>Guardar objetivos</button></div>
      : <p className="empty">{isToday ? (hour < lo ? ud(`Podrá escribirlos de ${lo}:00 a ${hi}:00.`, `Podrás escribirlos de ${lo}:00 a ${hi}:00.`) : hour >= hi ? `El horario para escribirlos (${lo}:00–${hi}:00) ya ha terminado.` : "") : "Sin objetivos este día."}</p>],
    promise: ["corazon", "Promesa de honestidad", C.promises.map(([k, q]) => <SiNo key={k} q={q} v={prom(k)} dis={dis} onChange={(v) => set(["routine", "am", "promise", k], v)} />)],
  }} />;
}

export function Noche({ d, set, dis, hour, isToday }: P) {
  const pm = g(d, "routine", "pm") ?? {}, plan: string = g(d, "routine", "am", "plan") ?? "";
  const lines = plan.split("\n").map((x) => x.trim()).filter(Boolean), rev: Record<string, boolean> = pm.review ?? {};
  const pepi = (d.pepi as Record<string, string> | undefined) ?? {};
  const vt = (d.v as Record<string, { s?: number; t?: string }> | undefined) ?? {};
  const hasLiar = C.pepis.some(([k]) => k === "liar"), vOk = C.virtues.every(([k]) => vt[k]?.s), sm = C.routine?.stretchMin ?? 5;
  // Temporizador de estiramiento 5 min
  const [left, setLeft] = useState<number | null>(null); const tm = useRef<ReturnType<typeof setInterval>>(undefined);
  const stop = () => { clearInterval(tm.current); setLeft(null); };
  useEffect(() => () => clearInterval(tm.current), []);
  const start = () => { let n = sm * 60; setLeft(n); tm.current = setInterval(() => { n--; setLeft(n); if (n <= 0) { stop(); navigator.vibrate?.([200, 100, 200]); if (isToday) set(["routine", "pm", "stretch"], true); } }, 1000); };
  const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  return <Pasos title="Rutina de la noche" r="pm" d={d} set={set} dis={dis} hechos={hechosPm(d)} cuerpo={{
    auto: ["bocadillo", "Autosugestión", <Check key="t" on={!!pm.auto} dis={dis} onChange={(v) => set(["routine", "pm", "auto"], v)}>He leído mis frases de autosugestión</Check>],
    review: ["calendario", "Repaso del plan de la mañana", <div key="t">
      {lines.length ? lines.map((l, i) => <SiNo key={i} q={l} v={rev[i] === undefined ? undefined : rev[i] ? "si" : "no"} dis={dis} onChange={(v) => set(["routine", "pm", "review", String(i)], v === "si")} />)
        : <div className="yn"><span className="label">{ud("¿Ha ido el día como deseaba?", "¿Ha ido el día como querías?")}</span><span className="seg" role="group" aria-label="Valoración del día">
          {[["si", "Sí"], ["medias", "En parte"], ["no", "No"]].map(([k, l]) => <button key={k} aria-pressed={d.planCalc === k} disabled={dis} onClick={() => set(["planCalc"], k)}>{l}</button>)}</span></div>}
      {C.features?.comunicacion !== false && <><label className="mini">Comunicación: aspectos positivos<textarea defaultValue={g(d, "comm", "win") ?? ""} disabled={dis} maxLength={300} onBlur={(e) => set(["comm", "win"], e.target.value)} /></label>
      <label className="mini">Comunicación: aspectos por mejorar<textarea defaultValue={g(d, "comm", "fail") ?? ""} disabled={dis} maxLength={300} onBlur={(e) => set(["comm", "fail"], e.target.value)} /></label></>}</div>],
    pepis: ["escoba", tentName(), <div key="t"><p className="sub">¿Se ha evitado hoy?</p>
      {C.pepis.filter(([k]) => k !== "liar").map(([k, , l]) => <SiNo key={k} q={sinEmoji(l)} v={pepi[k] && (pepi[k] === "ok" ? "si" : "no")} dis={dis} onChange={(v) => set(["pepi", k], v === "si" ? "ok" : "fall")} />)}
      {hasLiar && <><SiNo q="¿He faltado hoy a la verdad?" bien="no" v={g(d, "liar", "lie")} dis={dis} onChange={(v) => set(["liar", "lie"], v)} />
        <SiNo q="¿He hablado mal de alguien?" bien="no" v={g(d, "liar", "gossip")} dis={dis} onChange={(v) => set(["liar", "gossip"], v)} /></>}
      <SiNo q="¿He evitado todo lo anterior?" v={g(d, "liar", "tempt")} dis={dis} onChange={(v) => set(["liar", "tempt"], v)} /></div>],
    virtues: ["corazon", "Virtudes", <div key="t">
      {C.virtues.map(([k, l]) => <div key={k} className="virt"><p className="ti">{l}</p><div className="seg" role="group" aria-label={`${l}, puntuación`}>
        {[1, 2, 3, 4, 5].map((n) => <button key={n} aria-pressed={vt[k]?.s === n} disabled={dis} onClick={() => set(["v", k, "s"], n)}>{n}</button>)}</div>
        {(vt[k]?.s || vt[k]?.t) && <input className="abre" defaultValue={vt[k]?.t ?? ""} disabled={dis} maxLength={300} placeholder="Un ejemplo de hoy…" aria-label={`${l}: caso`} onBlur={(e) => set(["v", k, "t"], e.target.value)} />}</div>)}
      {vOk && <p className="sub">Media: {(C.virtues.reduce((s, [k]) => s + (vt[k].s ?? 0), 0) / C.virtues.length).toLocaleString("es-ES", { maximumFractionDigits: 1 })}/5</p>}</div>],
    goalsReview: ["reloj", estudia() ? "Objetivos y estudio" : "Objetivos", <Check key="t" on={!!pm.goalsReview} dis={dis} onChange={(v) => set(["routine", "pm", "goalsReview"], v)}>{estudia() ? "He marcado mis objetivos y mis horas de estudio" : "He marcado mis objetivos"}</Check>],
    stretch: ["zapatilla", `Estiramiento de ${sm} min`, <div key="t" className="stretch">{left == null ? <button className="btn" disabled={dis} onClick={start}>Empezar</button> : <><b aria-live="off">{mm(left)}</b><button className="btn" onClick={stop}>Detener</button></>}
      <Check on={!!pm.stretch} dis={dis} onChange={(v) => set(["routine", "pm", "stretch"], v)}>Hecho</Check></div>],
    thanks: ["estrella", "Agradecimiento", <textarea key="t" defaultValue={pm.thanks ?? ""} disabled={dis} maxLength={600} aria-label={C.thanksLabel} placeholder={C.thanksLabel + "…"} onBlur={(e) => set(["routine", "pm", "thanks"], e.target.value)} />],
  }} />;
}
