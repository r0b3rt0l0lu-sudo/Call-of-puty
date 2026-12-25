"use client";
import { JURAMENTO, MENTIRA, tieneDatos, metaDia, ud, tentName, guiaDe, PARTE_DE, type Momento } from "@midia/core";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { sinEmoji } from "../lib/texto";
import { C, enLight, iconFor, pasoActivo, type Day, type Task } from "@midia/core";
import Objeto3D from "./Objeto3D";
import SiNo from "./SiNo";
import { irA } from "./Camino";
const cust = (r: Momento) => C.routine?.[r]?.custom ?? [];
type P = { d: Day; set: (path: string[], v: unknown) => void; dis: boolean; hour: number; isToday: boolean };
const nObj = () => C.objetivosDia ?? 3;
const g = (d: Day, ...k: string[]): any => k.reduce((o: any, x) => o?.[x], d);
const Check = ({ on, dis, onChange, children }: { on: boolean; dis: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) =>
  <label className="row"><input type="checkbox" checked={on} disabled={dis} onChange={(e) => onChange(e.target.checked)} /><span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="label">{children}</span></label>;
/** Temporizador de un paso. Cuenta contra el reloj, no a golpes de segundo: con la pantalla apagada los intervalos se retrasan. */
const Crono = ({ min, dis, fin }: { min: number; dis: boolean; fin: () => void }) => {
  const [left, setLeft] = useState<number | null>(null), tm = useRef<ReturnType<typeof setInterval>>(undefined), stop = () => { clearInterval(tm.current); setLeft(null); };
  useEffect(() => () => clearInterval(tm.current), []);
  const start = () => { const hasta = Date.now() + min * 60000; setLeft(min * 60); tm.current = setInterval(() => { const n = Math.ceil((hasta - Date.now()) / 1000); setLeft(n); if (n <= 0) { stop(); navigator.vibrate?.([200, 100, 200]); fin(); } }, 1000); };
  return left == null ? <button type="button" className="btn" disabled={dis} onClick={start}>Empezar {min} min</button> : <><b aria-live="off">{`${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}</b><button type="button" className="btn" onClick={stop}>Detener</button></>;
};
type Paso = { id: string; obj: string; t: string; ok: boolean; body: React.ReactNode };
type Hecho = [id: string, ok: boolean][];
const guia = (r: Momento) => guiaDe(r, C.routine?.[r]?.guia);
const hecho = (d: Day, r: Momento, k: string) => { const v = g(d, "routine", r, "custom", k); return typeof v === "string" ? !!v.trim() : !!v; };
/** Pasos activos de cada rutina y si están hechos: los desactivados ni se muestran ni cuentan. Con una rutina de Crecimiento, solo los suyos; si es de pasos de serie, en su orden y con los propios al final. */
const activos = (r: Momento, l: Hecho, d: Day): Hecho => (guia(r) && !guia(r)!.serie ? guia(r)!.pasos.map((p): Hecho[number] => [p.id, hecho(d, r, p.id)]) : [...(guia(r) ? guia(r)!.pasos.flatMap((p) => l.filter(([k]) => k === p.id && tieneDatos(C.pepis, k))) : l.filter(([k]) => pasoActivo(C, r, k))), ...cust(r).map(([k]): Hecho[number] => [k, hecho(d, r, k)])]);
type Viejo = { t: string; d?: boolean }; // los objetivos se guardaban aparte de las tareas: los de entonces se siguen viendo
const viejos = (d: Day) => (d.goals as Viejo[] | undefined) ?? [];
export const hechosAm = (d: Day) => activos("am", [["plan", !!g(d, "routine", "am", "plan")?.trim()], ["metas", C.pepis.every(([k]) => !!g(d, "routine", "am", "metas", k)?.trim())], ["jura", JURAMENTO.every(([k]) => g(d, "routine", "am", "promise", k) === "si")], ["goals", viejos(d).length > 0 || !!d.tasks?.some((t) => t.obj)]], d);
export const hechosPm = (d: Day) => { const pm = g(d, "routine", "pm") ?? {};
  return activos("pm", [["auto", !!pm.auto], ["pepis", C.pepis.every(([k]) => g(d, "pepi", k) != null)], ["review", !!(g(d, "comm", "win") || g(d, "comm", "fail"))], ["facetas", C.virtues.every(([k]) => g(d, "v", k, "s") > 0)], ["stretch", !!pm.stretch], ["thanks", !!pm.thanks?.trim()]], d); };
/** La tarde no tiene pasos de serie: solo los de la rutina elegida. */
export const hechosMd = (d: Day) => activos("md", [], d);
/** Un paso por pantalla. Su objeto se llena al completarlo y arriba queda la fila de pasos para saltar entre ellos. */
const Pasos = ({ title, hechos, cuerpo, r, d, set, dis, alSalir }: { /** Guarda lo escrito y aún sin guardar al dejar el paso. */ alSalir?: () => void; title: string; hechos: Hecho; cuerpo: Record<string, [obj: string, t: string, body: React.ReactNode]> } & Pick<P, "d" | "set" | "dis"> & { r: Momento }) => {
  const G = guia(r), pon = (id: string, v: unknown) => set(["routine", r, "custom", id], v);
  const pasos: Paso[] = hechos.map(([id, ok]) => { const q = !G?.serie && G?.pasos.find((x) => x.id === id);
    if (q) return { id, obj: q.o, t: q.t, ok, body: <div key={id} className="guia"><p className="bd">{q.d}</p>
      {q.min && <div className="stretch"><Crono min={q.min} dis={dis} fin={() => { if (!q.escribe) pon(id, true); }} /></div>}
      {q.escribe ? <textarea defaultValue={g(d, "routine", r, "custom", id) ?? ""} disabled={dis} maxLength={2000} aria-label={q.t} placeholder={q.escribe} onBlur={(e) => pon(id, e.target.value)} /> : <Check on={ok} dis={dis} onChange={(v) => pon(id, v)}>Hecho</Check>}</div> };
    const c = cust(r).find(([k]) => k === id), [obj, t, body] = c ? [iconFor(c[0], c[1]), c[1], <Check key={id} on={ok} dis={dis} onChange={(v) => set(["routine", r, "custom", id], v)}>Hecho</Check>] : cuerpo[id]; return { id, obj, t, ok, body }; });
  const [i, setI] = useState(() => Math.max(0, hechos.findIndex(([, ok]) => !ok))), [ir, setIr] = useState(0), p = pasos[Math.min(i, pasos.length - 1)], sec = useRef<HTMLElement>(null);
  // iOS no quita el foco al tocar un botón: sin este blur, lo escrito en el paso se perdería al cambiarlo
  const ve = (n: number) => { alSalir?.(); (document.activeElement as HTMLElement | null)?.blur(); setIr(n > i ? 1 : -1); setI(n); if (sec.current!.getBoundingClientRect().top < 0) sec.current!.scrollIntoView(); };
  if (!p) return null;
  return <section ref={sec} className="panel pasos" aria-label={title}><p className="lb">{enLight() ? G && `${G.t} · ` : `${G?.t ?? title} · `}{hechos.filter(([, ok]) => ok).length} de {pasos.length}</p>
    <div className="pasos-n">{pasos.map((x, n) => <button key={x.id} type="button" aria-label={`${x.t}: ${x.ok ? "hecho" : "pendiente"}`} aria-current={n === i ? "step" : undefined} onClick={() => ve(n)}><i className={x.ok ? "on" : undefined} /></button>)}</div>
    <div key={p.id} className="paso" style={{ ["--ir" as string]: ir }}><Objeto3D kind={p.obj} level={p.ok ? 1 : 0.12} size={132} /><h2 className="ti">{p.t}</h2>{p.body}</div>
    {enLight() ? <div className="pasos-f">{pasos.length > 1 && <button type="button" className="b b-tonal" disabled={i === 0} onClick={() => ve(i - 1)}>Anterior</button>}{i < pasos.length - 1 ? <button type="button" className="b" onClick={() => ve(i + 1)}>Siguiente</button> : <a className="b" href="/" onClick={(e) => { alSalir?.(); irA(e, "/"); }}>Terminar</a>}</div>
      : pasos.length > 1 && <div className="pasos-f"><button type="button" className="b b-tonal" disabled={i === 0} onClick={() => ve(i - 1)}>Anterior</button><button type="button" className="b" disabled={i >= pasos.length - 1} onClick={() => ve(i + 1)}>Siguiente</button></div>}
    {C.onboarded && <p className="pasos-c"><Link className="b b-text" href={"/crecimiento?p=" + PARTE_DE[r]}>{G ? "Cambiar de rutina" : "Elegir una rutina en Crecimiento"}</Link></p>}</section>;
};

/** Cuánto se quiere estudiar o trabajar ese día. Vacío, vale lo de su día de la semana. */
export const Previsto = ({ d, iso, set, dis }: Pick<P, "d" | "set" | "dis"> & { iso: string }) => { const v = metaDia(C.tiempo, iso, d.hours);
  return <label className="mini">Tiempo de estudio y trabajo previsto (min)<input key={v} type="number" min={0} max={960} step={5} inputMode="numeric" disabled={dis} defaultValue={v || ""} onBlur={(e) => { if (e.target.value !== String(v || "")) set(["hours", "meta"], Math.min(960, Math.max(0, Math.round(+e.target.value || 0)))); }} /></label>; };

export function Manana({ d, set, dis, hour, isToday, iso }: P & { iso: string }) {
  const old = viejos(d), tasks: Task[] = d.tasks ?? [], hay = old.length > 0 || tasks.some((t) => t.obj);
  const [lo, hi] = C.goalsWindow, canWrite = isToday && hour >= lo && hour < hi && !dis;
  const [draft, setDraft] = useState(() => Array<string>(nObj()).fill(""));
  const guarda = () => { const t = draft.map((x) => x.trim().slice(0, 140)).filter(Boolean); if (t.length) set(["tasks"], [...tasks, ...t.map((text): Task => ({ text, done: false, imp: 3, obj: true }))]); };
  return <Pasos alSalir={() => { if (!hay && canWrite) guarda(); }} title="Rutina de la mañana" r="am" d={d} set={set} dis={dis} hechos={hechosAm(d)} cuerpo={{
    plan: ["libro", ud("Cómo quiere que sea su día", "Cómo quieres que sea tu día"), <div key="t"><textarea defaultValue={g(d, "routine", "am", "plan") ?? ""} disabled={dis} maxLength={3000} rows={6} aria-label="Cómo será el día" placeholder={ud("Lo que hará hoy, con sus palabras. También puede dictarlo.", "Lo que harás hoy, con tus palabras. También puedes dictarlo.")} onBlur={(e) => set(["routine", "am", "plan"], e.target.value)} />
      {C.features?.horas !== false && <Previsto d={d} iso={iso} set={set} dis={dis} />}</div>],
    metas: ["escudo", `Objetivos de hoy: ${tentName().toLowerCase()}`, <div key="t"><p className="sub">{ud("Qué se propone hoy con cada una. Por la noche comprobará si lo ha cumplido.", "Qué te propones hoy con cada una. Por la noche comprobarás si lo has cumplido.")}</p>
      {C.pepis.map(([k, , l]) => <label key={k} className="mini">{sinEmoji(l)}<textarea rows={2} defaultValue={g(d, "routine", "am", "metas", k) ?? ""} disabled={dis} maxLength={200} onBlur={(e) => set(["routine", "am", "metas", k], e.target.value)} /></label>)}</div>],
    jura: ["corazon", "Juramento de sinceridad", <div key="t"><p className="sub">{ud("Marque cada promesa. Por la noche verá", "Marca cada promesa. Por la noche verás")}, en «{sinEmoji(C.pepis.find(([k]) => k === MENTIRA)?.[2] ?? "")}», {ud("si las ha cumplido.", "si las has cumplido.")}</p>
      {JURAMENTO.map(([k, l]) => <Check key={k} on={g(d, "routine", "am", "promise", k) === "si"} dis={dis} onChange={(v) => set(["routine", "am", "promise", k], v ? "si" : "no")}>{l}</Check>)}</div>],
    goals: ["diana", ["Objetivo del día", "Dos objetivos del día", "Tres objetivos del día"][nObj() - 1], hay ? <div key="t">{old.map((x, i) => <Check key={"v" + i} on={!!x.d} dis={dis} onChange={(v) => set(["goals"], old.map((y, j) => (j === i ? { ...y, d: v } : y)))}>{x.t}</Check>)}
        {tasks.map((x, i) => x.obj && <Check key={i} on={x.done} dis={dis} onChange={(done) => set(["tasks"], tasks.map((y, j) => (j === i ? { ...y, done } : y)))}>{x.text}</Check>)}</div>
      : canWrite ? <div className="goal-in"><p className="lb">Se añaden a las Tareas de hoy con importancia alta.</p>{draft.map((v, i) => <input key={i} value={v} maxLength={140} aria-label={`Objetivo ${i + 1}`} placeholder={`Objetivo ${i + 1}`} onChange={(e) => setDraft(draft.map((y, j) => (j === i ? e.target.value : y)))} />)}<button className="btn" onClick={guarda}>Guardar objetivos</button></div>
      : <div><p className="empty">{!isToday ? "Sin objetivos este día." : `Se escriben de ${lo}:00 a ${hi}:00. ${hour >= hi ? ud("Mañana podrá hacerlo.", "Mañana podrás hacerlo.") : ""}`}</p>{isToday && C.onboarded && <p className="pasos-c"><Link className="b b-text" href="/personalizar?p=horario">Cambiar ese horario</Link></p>}</div>],
  }} />;
}

export const Tarde = ({ d, set, dis }: P) => <Pasos title="Rutina de la tarde" r="md" d={d} set={set} dis={dis} hechos={hechosMd(d)} cuerpo={{}} />;

export function Noche({ d, set, dis, isToday }: P) {
  const am = g(d, "routine", "am") ?? {}, dia = am.plan?.trim(), lineas = [...new Set(String(dia || "").split("\n").map((l) => l.trim()).filter(Boolean))], pm = g(d, "routine", "pm") ?? {}, pepi = (d.pepi as Record<string, string> | undefined) ?? {}, sm = C.routine?.stretchMin ?? 5;
  return <Pasos title="Rutina de la noche" r="pm" d={d} set={set} dis={dis} hechos={hechosPm(d)} cuerpo={{
    auto: ["bocadillo", "Autosugestión", <Check key="t" on={!!pm.auto} dis={dis} onChange={(v) => set(["routine", "pm", "auto"], v)}>He leído mis frases de autosugestión</Check>],
    review: ["telefono", "Comunicación", <div key="t"><label className="mini">Aspectos positivos<textarea defaultValue={g(d, "comm", "win") ?? ""} disabled={dis} maxLength={300} onBlur={(e) => set(["comm", "win"], e.target.value)} /></label>
      <label className="mini">Aspectos por mejorar<textarea defaultValue={g(d, "comm", "fail") ?? ""} disabled={dis} maxLength={300} onBlur={(e) => set(["comm", "fail"], e.target.value)} /></label></div>],
    pepis: ["escoba", tentName(), <div key="t">{dia && <div className="dia-e"><p className="lb">{ud("Lo que escribió esta mañana", "Lo que escribiste esta mañana")}</p>{lineas.length > 1 ? lineas.map((l) => <SiNo key={l} q={l} v={pm.lines?.[l]} dis={dis} onChange={(v) => set(["routine", "pm", "lines"], { ...pm.lines, [l]: v })} />) : <p>{dia}</p>}<SiNo q={ud("En conjunto, ¿ha sido como quería?", "En conjunto, ¿ha sido como querías?")} medias v={pm.planOk} dis={dis} onChange={(v) => set(["routine", "pm", "planOk"], v)} /></div>}
      <p className="sub">¿Se ha evitado hoy?</p>
      {C.pepis.map(([k, , l]) => <Fragment key={k}><SiNo q={sinEmoji(l)} v={pepi[k] && (pepi[k] === "ok" ? "si" : "no")} dis={dis} onChange={(v) => set(["pepi", k], v === "si" ? "ok" : "fall")} />{am.metas?.[k]?.trim() && <p className="sub meta-d">Objetivo de hoy: {am.metas[k]}</p>}
        {k === MENTIRA && JURAMENTO.some(([j]) => am.promise?.[j] === "si") && <div className="jura"><p className="lb">{ud("¿Ha cumplido su juramento?", "¿Has cumplido tu juramento?")}</p>{JURAMENTO.filter(([j]) => am.promise[j] === "si").map(([j, t]) => <SiNo key={j} q={t} v={pm.promise?.[j]} dis={dis} onChange={(v) => set(["routine", "pm", "promise", j], v)} />)}</div>}</Fragment>)}</div>],
    facetas: ["cumbre", ud("Cómo se ha portado hoy", "Cómo te has portado hoy"), <div key="t">{C.virtues.map(([k, l]) => <div key={k} className="faceta"><h3>{l}</h3>
      <div className="pg" role="radiogroup" aria-label={`${l}, del 1 al 5`}>{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={g(d, "v", k, "s") === n} disabled={dis} onClick={() => set(["v", k, "s"], n)}>{n}</button>)}</div>
      <input defaultValue={g(d, "v", k, "t") ?? ""} disabled={dis} maxLength={300} aria-label={`${l}: una frase`} placeholder="Una frase corta" onBlur={(e) => set(["v", k, "t"], e.target.value)} /></div>)}</div>],
    stretch: ["zapatilla", `Estiramiento de ${sm} min`, <div key="t" className="stretch"><Crono min={sm} dis={dis} fin={() => { if (isToday) set(["routine", "pm", "stretch"], true); }} />
      <Check on={!!pm.stretch} dis={dis} onChange={(v) => set(["routine", "pm", "stretch"], v)}>Hecho</Check></div>],
    thanks: ["estrella", "Agradecimiento", <textarea key="t" defaultValue={pm.thanks ?? ""} disabled={dis} maxLength={600} aria-label={C.thanksLabel} placeholder={C.thanksLabel + "…"} onBlur={(e) => set(["routine", "pm", "thanks"], e.target.value)} />],
  }} />;
}
