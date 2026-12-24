"use client";
import { conCrono, ud, langName, cap, goalStep, duracion, objetivoDe, enLight, guiaDe, HABITO_OBJ } from "@midia/core";
import Link from "next/link";
import Horario from "../components/Horario";
import Indicadores from "../components/Indicadores";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Objeto3D from "../components/Objeto3D";
import Partes from "../components/Partes";
import { Fila, Volver, irA } from "../components/Camino";
import Cara from "../components/Cara";
import { sinEmoji } from "../lib/texto";
import { PARTES, detalleDe, entrenosDe, habitoEntreno, hechoDe, hm, juntos, cierreDia, iconFor, habitIds, questionIds, C, addDays, computeCarry, dayLocked, editWin, fromIso, habPts, hwOf, impOf, isoDate, makeEdit, notaOf, rankOf, taskPts, taskShare, type Day, type Days, type Task } from "@midia/core";
import { Manana, Noche, Tarde, hechosAm, hechosMd, hechosPm } from "../components/Rutinas";
import Cristal from "../components/Cristal";
import Mes, { CalNav } from "../components/Mes";
import EntrenoHoy from "../components/EntrenoHoy";
import SiNo from "../components/SiNo";
import { loadDays, mode, patchDay, setIn } from "../lib/store";

const HIDS = habitIds, QIDS = questionIds;
/** Subpáginas de Hoy. Van en ?p= para que el botón atrás y los enlaces funcionen, también sin conexión. */
type Parte = (typeof PARTES)[number][0];
/** Las partes que ha elegido el usuario, en su orden; todas si no ha elegido. */
const mias = () => (C.partes ? C.partes.map((k) => PARTES.find(([x]) => x === k)!) : [...PARTES]), tiene = (k: string) => !C.partes || C.partes.includes(k);
const enUrl = () => mias().find(([k]) => (k !== "entreno" || C.entrenos?.length) && k === new URLSearchParams(location.search).get("p"))?.[0];
/** Sin ?p=, Hoy abre lo que toca a esta hora: el entreno, desde una hora antes; la rutina pendiente por la mañana, por la tarde o por la noche y, si no, los hábitos. Quien empieza ve primero los hábitos. */
const toca = (days: Days, iso: string, today: string, hour: number, min: number): Parte => {
  if (iso !== today || !Object.keys(days).some((k) => k < today)) return "habitos";
  const falta = (l: [string, boolean][]) => l.some(([, ok]) => !ok), d = days[today] ?? {};
  const { am, pm } = C.horas ?? { am: 5, pm: 20 }, m = hour * 60 + min;
  return tiene("entreno") && entrenosDe(C, today, d).some((x) => x.de != null && m >= x.de - 60 && m < x.a! && !hechoDe(d, HIDS, x.id)) ? "entreno" : tiene("manana") && hour >= am && hour < am + 7 && falta(hechosAm(d)) ? "manana" : tiene("tarde") && hour >= 13 && hour < pm && falta(hechosMd(d)) ? "tarde" : tiene("noche") && hour >= pm && falta(hechosPm(d)) ? "noche" : "habitos";
};
const CHECK = <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
const fmtN = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 1 });
const useNow = () => { const [n, setN] = useState(() => new Date()); useEffect(() => { const t = setInterval(() => setN(new Date()), 30000); return () => clearInterval(t); }, []); return n; };

/** Nombres de las partes en la disposición sencilla, donde cada una es una fila que se abre. */
const LARGO: Partial<Record<Parte, string>> = { manana: "Rutina de mañana", tarde: "Rutina de tarde", registro: "Lectura y tiempo", noche: "Rutina de noche" };
type Props = { /** Detrás de los hábitos. */ extra?: React.ReactNode; /** Entre lo que toca ahora y los hábitos; solo en la disposición sencilla. */ guia?: (days: Days) => React.ReactNode; /** Primera fila de «El resto del día»; solo en la sencilla. */ fila?: React.ReactNode };
const CARGA = <main aria-busy="true"><p>Cargando…</p></main>;
/** Dos disposiciones con los mismos datos y las mismas partes. Total: una barra de cristal cambia de parte. Sencilla (primeros días, config/fase.ts): qué toca ahora, los hábitos y una fila por parte. */
export default function MiDia(p: Props = {}) { return <Suspense fallback={CARGA}><Pantalla {...p} /></Suspense>; }
function Pantalla({ extra, guia, fila }: Props) {
  const L = enLight(), q = useSearchParams().get("p"), [verNota, setVerNota] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const now = useNow(), today = isoDate(now), hour = now.getHours();
  const [current, setCurrent] = useState(today);
  useEffect(() => { const q = new URLSearchParams(location.search).get("d"); if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) setCurrent(q); }, []);
  const [days, setDays] = useState<Days>({});
  const [elegida, setParte] = useState<Parte>("habitos"), [irTotal, setIr] = useState(0), [cal, setCal] = useState<string | null>(null), inicio = useRef<Parte>("habitos");
  const abre = (k: Parte) => { if (!L) setIr(Math.sign(mias().findIndex(([x]) => x === k) - mias().findIndex(([x]) => x === elegida))); setParte(k); };
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("");
  const [reason, setReason] = useState("");
  const [adding, setAdding] = useState(false), [newTask, setNewTask] = useState(""), [newImp, setNewImp] = useState("2");
  const jt = useRef<ReturnType<typeof setTimeout>>(undefined);
  const d: Day = days[current] ?? {};
  const locked = dayLocked(current, today, hour, d);

  // Guardado por campo: cambia solo la ruta; optimista en pantalla y persistido en la capa de datos.
  const set = useCallback((path: string[], value: unknown, iso = current) => {
    setDays((p) => { const n = structuredClone(p); setIn((n[iso] ??= {}), path, value); return n; });
    patchDay(iso, days[iso] ?? {}, path, value).then(() => setStatus(""), () => setStatus(ud("No se ha podido guardar el cambio. Inténtelo de nuevo.", "No se pudo guardar el cambio. Inténtalo de nuevo.")));
  }, [current, days]);

  useEffect(() => { loadDays().then((x) => { const q = new URLSearchParams(location.search).get("d"); inicio.current = toca(x, q ?? today, today, hour, now.getMinutes()); setParte(enUrl() ?? inicio.current); setDays(x); setReady(true); }, () => { setStatus("No se pudieron cargar los datos."); setReady(true); }); }, []);

  useEffect(() => { const f = () => { if (location.pathname === "/") abre(enUrl() ?? inicio.current); }; addEventListener("popstate", f); return () => removeEventListener("popstate", f); });

  // Arrastre de tareas pendientes a hoy (una vez cargado) y peso de hábitos copiado al día
  const carried = useRef(false);
  useEffect(() => {
    if (!ready || carried.current) return; carried.current = true;
    const { add, keys } = computeCarry(days, today), td = days[today] ?? {};
    if (add.length || !td.carried || keys.length !== (td.carriedKeys ?? []).length) {
      set(["tasks"], [...add, ...(td.tasks ?? [])], today); set(["carriedKeys"], keys, today); set(["carried"], true, today);
    }
    if (!td.hw) { let pref = C.weights; try { pref = { ...C.weights, ...JSON.parse(localStorage.getItem("hwPref") ?? "{}") }; } catch {} set(["hw"], pref, today); }
  }, [ready]); // eslint-disable-line

  const tasks = d.tasks ?? [], ans = d.answers ?? {}, water = d.water as number ?? 0, pages = d.pages as number ?? 0, mood = d.mood as number ?? 0;
  const nota = notaOf(d, HIDS, QIDS), hPts = habPts(d, HIDS), tPts = taskPts(tasks), all = HIDS.length + tasks.length + QIDS.length;
  const done = HIDS.filter((k) => d.habits?.[k]).length + tasks.filter((t) => t.done).length;
  const diff = Math.round((fromIso(current).getTime() - fromIso(today).getTime()) / 864e5);
  const rel = diff === 0 ? "Hoy" : diff === 1 ? "Mañana" : diff === -1 ? "Ayer" : fromIso(current).toLocaleDateString("es-ES", { weekday: "long" }).replace(/^./, (c) => c.toUpperCase());
  const edits = d.edits ?? [], win = editWin(current, today, hour), unlocked = win && edits.some((e) => e.on === today);
  const shift = (n: number) => setCurrent(addDays(current, n));
  const lee = HIDS.includes("lectura"), dis = locked, META = C.meta ?? 8, tres = C.rejilla ? C.rejilla === "compacta" : HIDS.length > 6, yd = days[addDays(current, -1)] ? notaOf(days[addDays(current, -1)], HIDS, QIDS) : null;

  const setHabit = (k: string, v: boolean, porPartes = false) => { if (dis) return; if (!porPartes && d.entrenos && k === habitoEntreno(HIDS)) set(["entrenos"], {}); if (v) navigator.vibrate?.(12); set(["habits", k], v); if (!v) set(["mins", k], false); if (k === "agua") set(["water"], v ? C.glasses : Math.min(water, C.glasses - 1)); };
  // El botón del widget de Android abre /?hecho=<hábito>&d=<día>: se marca una vez y se quita de la dirección
  useEffect(() => { const u = new URL(location.href), k = u.searchParams.get("hecho"); if (!ready || !k) return; const dia = u.searchParams.get("d") ?? today; if (current !== dia) return; u.search = ""; history.replaceState(null, "", u);
    if (dis || !HIDS.includes(k) || d.habits?.[k]) return; const g = C.habitGoals?.[k]; if (g) setCount(k, g.n, g.n); else setHabit(k, true); }, [ready, current]); // eslint-disable-line
  const setCount = (k: string, n: number, v: number) => { if (dis) return; set(["counts", k], v); set(["habits", k], v >= n); };
  const setWater = (n: number) => { if (dis) return; const w = Math.max(0, Math.min(C.glasses, n)); set(["water"], w); set(["habits", "agua"], w >= C.glasses); };
  const setPages = (n: number) => { if (dis) return; const p = Math.max(0, Math.min(2000, Math.round(n) || 0)); set(["pages"], p); if (p > 0) set(["habits", "lectura"], true); };
  const cycleHw = (k: string) => { if (dis) return; const w = (hwOf(d, k) % 3) + 1; const base = d.hw ?? C.weights; set(["hw"], { ...base, [k]: w }); try { localStorage.setItem("hwPref", JSON.stringify({ ...C.weights, ...JSON.parse(localStorage.getItem("hwPref") ?? "{}"), [k]: w })); } catch {} };
  const addTask = () => { const v = newTask.trim(); if (!v || dis) return; set(["tasks"], [...tasks, { text: v, done: false, imp: +newImp as 1 | 2 | 3 }]); setNewTask(""); };
  const upTask = (i: number, patch: Partial<Task>) => { if (dis) return; set(["tasks"], tasks.map((t, j) => (j === i ? { ...t, ...patch } : t))); };
  const answer = (k: string, v: "si" | "no") => { if (dis) return; if (ans[k] === v) { const { [k]: _, ...rest } = ans; set(["answers"], rest); } else set(["answers", k], v); };
  const unlock = () => { const e = makeEdit(reason, today, Date.now()); if (!e) { setStatus(ud("Escriba el motivo para poder corregir.", "Escribe el motivo para poder corregir.")); return; } set(["edits"], [...edits, e]); setReason(""); setStatus(""); };
  const onJournal = (v: string) => { setDays((p) => { const n = structuredClone(p); setIn(n[current] ??= {}, ["journal"], v); return n; }); clearTimeout(jt.current); jt.current = setTimeout(() => patchDay(current, d, ["journal"], v).catch(() => setStatus("No se pudo guardar el diario.")), 700); };

  // El entreno del día: el hábito de ejercicio toma su nombre y su objeto, y se da por hecho cuando lo están todos
  const plan = entrenosDe(C, current, d), gid = habitoEntreno(HIDS), hecho = (id: string) => hechoDe(d, HIDS, id), eh = plan.filter((x) => hecho(x.id)).length;
  const marcaEntreno = (id: string) => { if (dis) return; const m = Object.fromEntries(plan.map((x) => [x.id, x.id === id ? !hecho(id) : hecho(x.id)])), todo = plan.every((x) => m[x.id]), g = gid && C.habitGoals?.[gid]; set(["entrenos"], m);
    if (gid && todo !== !!d.habits?.[gid]) { if (g) setCount(gid, g.n, todo ? g.n : 0); else setHabit(gid, todo, true); } else if (m[id]) navigator.vibrate?.(12); };
  const horas = C.features?.horas !== false, idioma = C.features?.tutor !== false;
  const media = (l: number[]) => (l.length ? l.reduce((a, x) => a + x, 0) / l.length : 0), am = hechosAm(d), md = hechosMd(d), pm = hechosPm(d), bin = (l: unknown[]) => media(l.map((x) => (x ? 1 : 0)));
  const nivel: Record<Parte, number> = { habitos: bin(HIDS.map((k) => d.habits?.[k])), manana: bin(am.map(([, ok]) => ok)), tarde: bin(md.map(([, ok]) => ok)), entreno: plan.length ? eh / plan.length : 0, tareas: bin(tasks.map((t) => t.done)), registro: bin([...(lee ? [pages] : []), ...(horas ? [d.hours?.et] : []), ...(idioma ? [d.hours?.at] : [])]), diario: bin([(d.journal as string)?.trim(), mood, ...QIDS.map((k) => ans[k])]), noche: bin(pm.map(([, ok]) => ok)) };
  const partes = [...mias(), ...(tasks.length && !tiene("tareas") ? PARTES.filter(([k]) => k === "tareas") : [])].filter(([k]) => // las tareas ocultas vuelven mientras quede alguna: cuentan en la nota
    (k !== "entreno" || plan.length || (L && current === today)) && (k !== "manana" || am.length) && (k !== "tarde" || md.length) && (k !== "noche" || pm.length));
  const filas = partes.filter(([k]) => k !== "habitos" && (k !== "registro" || lee || horas || idioma)).map(([k, o, t]) => [k, o, k !== "registro" ? LARGO[k] ?? t : !lee ? "Tiempo" : horas || idioma ? LARGO[k]! : "Lectura"] as const);
  const sub = L ? filas.find(([k]) => k === q && (k !== "entreno" || plan.length)) : undefined, parte: Parte = L ? sub?.[0] ?? "habitos" : elegida;
  // Al entrar en una parte se empieza por arriba; al volver, donde se estaba
  const [ult, setUlt] = useState({ parte, ir: 0 }), alto = useRef(0); if (ult.parte !== parte) setUlt({ parte, ir: parte === "habitos" ? -1 : 1 });
  useEffect(() => { if (L) scrollTo(0, parte === "habitos" ? alto.current : 0); }, [parte]);
  const entra = (e: React.MouseEvent, k: Parte) => { const y = scrollY; if (irA(e, "/?p=" + k)) alto.current = y; }, vuelve = (e: React.MouseEvent) => void irA(e, "/");

  // Lo que toca a esta hora. Los objetivos solo cuentan mientras se pueden escribir: no se manda a nadie a un paso cerrado.
  const { am: hAm, pm: hPm } = C.horas ?? { am: 5, pm: 20 }, [lo, hi] = C.goalsWindow, abierto = hour >= lo && hour < hi, falta = (l: [string, boolean][]) => l.some(([k, ok]) => !ok && (k !== "goals" || abierto));
  const visible = (k: Parte) => filas.some(([x]) => x === k), mins = hour * 60 + now.getMinutes(), pronto = plan.find((x) => x.de != null && !hecho(x.id) && mins >= x.de - 60 && mins < x.a!), ahora: Parte | null = current !== today || dis ? null : visible("entreno") && pronto ? "entreno" : visible("manana") && hour >= hAm && hour < hAm + 7 && falta(am) ? "manana" : visible("tarde") && hour >= 13 && hour < hPm && falta(md) ? "tarde" : hour < hPm ? null : visible("noche") && falta(pm) ? "noche" : visible("diario") && nivel.diario < 1 ? "diario" : null;
  const pasos = (l: [string, boolean][], r: "am" | "md" | "pm") => { const n = l.filter(([, ok]) => ok).length, g = guiaDe(r, C.routine?.[r]?.guia); return (g ? g.t + ". " : "") + (n === l.length ? "Completa" : r === "am" && current === today && !abierto && !falta(l) ? `Los objetivos se escriben de ${lo}:00 a ${hi}:00` : n ? `${n} de ${l.length} pasos` : `${l.length} ${l.length === 1 ? "paso" : "pasos"}`); };
  const resp = QIDS.filter((k) => ans[k]).length, th = tasks.filter((t) => t.done).length, min = Math.round((d.hours?.et ?? 0) * 60);
  const dice: Record<Parte, string> = { habitos: "", manana: pasos(am, "am"), tarde: pasos(md, "md"), noche: pasos(pm, "pm"), entreno: !plan.length ? ud("Elija sus deportes y sus días", "Elige tus deportes y tus días") : eh === plan.length ? `${juntos(plan.map((x) => x.t))}. Hecho` : juntos(plan.map((x) => (x.de != null ? `${x.t} a las ${hm(x.de)}` : [x.t, x.suave ?? x.foco?.toLowerCase()].filter(Boolean).join(", ")))), tareas: tasks.length ? `${th} de ${tasks.length} ${tasks.length === 1 ? "hecha" : "hechas"}` : "Ninguna por ahora",
    registro: [lee && `${pages} ${pages === 1 ? "página" : "páginas"}`, horas && duracion(min)].filter(Boolean).join(" y ") || cap(langName()), diario: nivel.diario === 1 ? "Completo" : resp ? `${resp} de ${QIDS.length} preguntas` : "Cómo ha ido el día" };
  const quedan = HIDS.filter((k) => !d.habits?.[k]).length;
  const frase = current !== today ? (quedan ? `${HIDS.length - quedan} de ${HIDS.length} hábitos` : "Todos los hábitos hechos") : ahora === "entreno" ? (mins < pronto!.de! ? `${pronto!.t} a las ${hm(pronto!.de!)}` : `${pronto!.t}, hasta las ${hm(pronto!.a!)}`) : ahora === "diario" ? "Un momento para el diario" : ahora ? { manana: "Es hora de la rutina de mañana", tarde: "Es hora de la rutina de tarde", noche: "Es hora de la rutina de noche" }[ahora as "manana"] : quedan === HIDS.length ? ud("Empiece por el hábito que prefiera", "Empieza por el hábito que prefieras") : quedan ? `${quedan === 1 ? "Queda un hábito" : `Quedan ${quedan} hábitos`}` : "Los hábitos de hoy están hechos";

  // La hora/fecha solo existen en el cliente: sin esto el HTML prerenderizado no coincide al hidratar (React #418).
  if (!mounted || !ready) return CARGA;
  return (
    <main>
      <header className="dh">{sub && <Volver href="/" a="Hoy" onClick={vuelve} />}
        <div className="dh-t"><h1 className="hl">{sub ? sub[2] : rel}</h1>
          <p className="lb dh-d"><button className="ib dh-n" onClick={() => shift(-1)} aria-label="Día anterior"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m14 6-6 6 6 6" /></svg></button><button className="link dh-c" aria-haspopup="dialog" onClick={() => setCal(current.slice(0, 7))}>{fromIso(current).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "short" }).replace(/^./, (c) => c.toUpperCase())}</button><button className="ib dh-n" onClick={() => shift(1)} aria-label="Día siguiente"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m10 6 6 6-6 6" /></svg></button>
            {diff !== 0 && <button className="b b-text" onClick={() => setCurrent(today)}>Volver a hoy</button>}</p></div>
        {conCrono(C.features) && <Link className="ib" aria-label="Cronómetro" href="/foco"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="12" cy="13.5" r="7" /><path d="M12 10v3.5l2.2 1.5M9.5 3h5M12 3v3.5" /></svg></Link>}
        {!L && <Link className="ib" aria-label="Ajustes" href="/ajustes"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="12" cy="8" r="4" /><path d="M4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5" /></svg></Link>}
      </header>

      {!L && <Partes label="Partes del día" partes={partes.map(([k, o, l]) => [k, k === "entreno" ? plan[0].o : o, l, nivel[k], "/?p=" + k] as const)} cur={parte} onVe={(k) => abre(k as Parte)} />}

      {locked && !win && <p className="lock">Día cerrado: solo lectura</p>}
      {win && !unlocked && (
        <div className="edit"><b>{ud("Puede corregir ayer hasta las 10:00", "Puedes corregir ayer hasta las 10:00")}</b><br />{ud("Indique por qué lo corrige; el motivo se guarda con el día.", "Escribe por qué lo corriges; el motivo se guarda con el día.")}
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} placeholder="Ej.: anoche no llegué a marcar los hábitos" aria-label="Motivo de la corrección" />
          <button className="btn" onClick={unlock}>Desbloquear ayer</button></div>)}
      {unlocked && <div className="edit"><b>Corrigiendo ayer · hasta las 10:00</b><br />Motivo: {edits.filter((e) => e.on === today).map((e) => e.reason).join(" · ")}</div>}
      {!win && edits.length > 0 && <div className="edit"><b>Día corregido al día siguiente</b><ul>{edits.map((e, i) => <li key={i}>{e.reason}</li>)}</ul></div>}

      <div className="parte"><div key={parte} style={{ ["--ir" as string]: L ? ult.ir : irTotal }}>
      {parte === "habitos" && <>
      {L ? <>
      <section className="ya" aria-label="Ahora">
        <div className="ya-t"><h2 className="hl">{frase}</h2>{ahora && <a className="b b-fill" href={"/?p=" + ahora} onClick={(e) => entra(e, ahora)}>{ahora === "entreno" ? "Ver el entreno" : nivel[ahora] ? "Continuar" : "Empezar"}</a>}</div>
        <button type="button" className="ya-n" aria-haspopup="dialog" aria-label={`Nota del día: ${fmtN(nota)} de 10. Ver de dónde sale`} onClick={() => setVerNota(true)}><span className={"dn-n" + (nota >= META ? " meta" : "")} style={{ ["--lv" as string]: nota * 10 + "%" }}>{fmtN(nota)}</span><span className="lb">Nota del día</span></button>
      </section>
      {guia?.(days)}</> : <section className="dn" aria-live="polite" aria-label={`Nota ${fmtN(nota)} de 10. ${sinEmoji(rankOf(nota))}`}>
        <div className="dn-r"><span className={"dn-n" + (nota >= META ? " meta" : "")} style={{ ["--lv" as string]: nota * 10 + "%" }}>{fmtN(nota)}</span><p className="lb"><b>de 10</b>meta {fmtN(META)}</p></div>
        <div className="dn-s">{[["Hábitos", HIDS.map((k) => (d.habits?.[k] ? 1 : 0)) , HIDS.length], ["Tareas", tasks.map((t) => (t.done ? 1 : 0)), tasks.length], ["Preguntas", QIDS.map((k) => (ans[k] === "si" ? 1 : 0)), QIDS.length]].filter(([, , n]) => (n as number) > 0).map(([l, v, n]) => <div key={l as string} style={{ flex: n as number }}><div className="strip" aria-hidden>{(v as number[]).map((x, i) => <i key={i}><b className={x ? "on" : undefined} /></i>)}</div><p className="lb">{l as string} {(v as number[]).reduce((a, x) => a + x, 0)}/{n as number}</p></div>)}</div>
        <div className="dn-f"><p className="lb">{done === 0 && !dis ? ud("Toque un hábito para completarlo. Los puntos son su peso en la nota.", "Toca un hábito para llenarlo. Los puntos son su peso en la nota.") : sinEmoji(rankOf(nota))}</p>{yd != null && <span className={"chip " + (nota - yd >= 0 ? "ok" : "warn")}>{fmtN(Math.abs(Math.round((nota - yd) * 10) / 10))} {nota - yd >= 0 ? "más" : "menos"} que ayer</span>}</div>
      </section>}
      <section aria-labelledby="h-h"><div className="hp-h"><div><h2 className="ti" id="h-h">Hábitos</h2></div><Link className="b b-text" href={C.onboarded ? "/personalizar?p=habitos" : "/ajustes"}>Editar</Link></div>
        {!C.onboarded ? C.gymDays?.includes(fromIso(current).getDay()) && <p className="sub">Hoy es día de entrenamiento</p> : !L && gid && !plan.length && <p className="et-l"><Link className="b b-text" href="/personalizar?p=entrenos">Organizar los entrenos por días</Link></p>}
        <div className={"hgrid" + (tres ? " tres" : "")}>{C.habits.map(([k, nombre]) => { const en = k === gid && plan.length ? plan : null, l = en ? juntos(en.map((x) => x.t)) : nombre, w = hwOf(d, k), tot = HIDS.reduce((s, x) => s + hwOf(d, x), 0), isW = k === "agua", g = isW ? undefined : C.habitGoals?.[k], cnt = Math.min(g?.n ?? 0, +(d as any).counts?.[k] || 0), done = !!d.habits?.[k], lvl = isW ? water / C.glasses : g ? cnt / g.n : done ? 1 : en ? eh / en.length : 0;
          const state = isW ? `${water} de ${C.glasses} vasos` : g ? `${cnt} de ${g.n} ${g.unit}` : done ? "hecho" : "pendiente";
          return <div key={k} className={"hcell" + (lvl >= 1 ? " on" : "") + (L && k === HABITO_OBJ ? " gran" : "")}>
            <button type="button" className="hobj" disabled={dis} aria-label={`${l}: ${state}. ${isW ? "Tocar para sumar un vaso" : g ? `Tocar para sumar ${goalStep(g.n)}` : "Tocar para marcar"}`} onClick={() => (isW ? setWater(water >= C.glasses ? 0 : water + 1) : g ? setCount(k, g.n, cnt >= g.n ? 0 : Math.min(g.n, cnt + goalStep(g.n))) : setHabit(k, !done))}>
              <Objeto3D kind={en ? en[0].o : iconFor(k, l, C.habitIcons)} level={lvl} size={tres ? 92 : 124} inv={lvl >= 1} /><b>{l}</b>{en && !g && !d.saved?.[k] && detalleDe(en[0]) && <small>{en.length > 1 ? en.map((x) => (x.de != null ? hm(x.de) : x.foco)).filter(Boolean).join(" y ") : detalleDe(en[0])}</small>}{(isW || g || d.saved?.[k]) && <small>{isW ? `${water} de ${C.glasses} vasos` : g ? `${cnt} de ${g.n} ${g.unit}` : "Salvado"}</small>}</button>
            {!isW && !g && C.habitMin?.[k] && !dis && (done && (d as any).mins?.[k] ? <small className="hmin">Versión mínima</small> : !done && <button type="button" className="hmin" onClick={() => { set(["habits", k], true); set(["mins", k], true); }} aria-label={`${l}: marcar solo la versión mínima, ${C.habitMin[k]}`}>Mínimo: {C.habitMin[k]}</button>)}
            {!L && <button type="button" className="hstar" disabled={dis} onClick={() => cycleHw(k)} aria-label={`${l}: peso ${w} de 3, ${Math.round((w / tot) * 100)}% de la nota de hábitos. Pulsar para cambiar`}>{[1, 2, 3].map((n) => <i key={n} className={n <= w ? "on" : undefined} />)}</button>}
            <span className={"sw" + (lvl >= 1 ? " on" : "")} style={{ ["--p" as string]: lvl }} aria-hidden><i /></span></div>; })}</div>
        </section>
      {L && (fila || filas.length > 0) && <section aria-labelledby="h-r"><h2 className="ti ya-r" id="h-r">{current === today ? "El resto del día" : "Lo demás de ese día"}</h2>
        <div className="group">{fila}{filas.map(([k, o, t]) => <Fila key={k} href={k === "entreno" && !plan.length ? "/personalizar?p=entrenos" : "/?p=" + k} o={k === "entreno" && plan.length ? plan[0].o : o} lv={Math.max(.12, nivel[k])} t={t} d={dice[k]} onClick={k === "entreno" && !plan.length ? undefined : (e) => entra(e, k)} />)}</div></section>}
      {extra}</>}

      {parte === "manana" && <><Manana key={"m" + current} d={d} set={set} dis={dis} hour={hour} isToday={current === today} /><Horario date={current} /></>}

      {parte === "tarde" && <Tarde key={"t" + current} d={d} set={set} dis={dis} hour={hour} isToday={current === today} />}

      {parte === "entreno" && <EntrenoHoy key={"e" + current} date={current} d={d} dis={dis} hecho={hecho} marca={marcaEntreno} cambia={(id) => { if (!dis) set(["entreno"], id); }} />}

      {parte === "tareas" && <>
      <div className="tk-h"><h2 className={L ? "sr" : "ti"} id="h-t">Tareas</h2><span className="lb" style={{ flex: 1 }}>{tasks.filter((t) => t.done).length} de {tasks.length}</span>{!dis && !adding && <button type="button" className="b" onClick={() => setAdding(true)}>Añadir</button>}</div>
      <div className="group" aria-labelledby="h-t">{tasks.length ? tasks.map((t, i) => (
        <div key={i} className="li">
          <button type="button" role="checkbox" aria-checked={t.done} className={"cb" + (t.done ? " on" : "")} disabled={dis} onClick={() => upTask(i, { done: !t.done })} aria-label={`${t.text}: ${t.done ? "hecha" : "pendiente"}`}><span>{CHECK}</span></button>
          <div style={{ flex: 1, minWidth: 0, opacity: t.done ? .6 : 1 }}><p className="bd" style={{ textDecoration: t.done ? "line-through" : "none" }}>{t.text}</p>
            {t.from && <p className="lb">Viene del {fromIso(t.from).toLocaleDateString("es-ES", { weekday: "short", day: "numeric" })}</p>}</div>
          <button type="button" className={"chip " + (impOf(t) === 3 ? "err" : impOf(t) === 2 ? "warn" : "")} disabled={dis} onClick={() => upTask(i, { imp: (impOf(t) % 3 + 1) as 1 | 2 | 3 })} aria-label={`Importancia ${C.imps[impOf(t)].n} de ${t.text}, ${taskShare(tasks, t)}% de las tareas. Pulsar para cambiar`}>{C.imps[impOf(t)].n} · {taskShare(tasks, t)}%</button>
          {!dis && <button type="button" className="ib" onClick={() => set(["tasks"], tasks.filter((_, j) => j !== i))} aria-label={`Borrar ${t.text}`}>×</button>}</div>))
        : <p className="li pad lb">No hay tareas para este día.</p>}</div>
      {!dis && adding && <form className="panel tk-f" onSubmit={(e) => { e.preventDefault(); addTask(); if (newTask.trim()) setAdding(false); }}>
        <input className="field" autoFocus value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder="Nueva tarea" aria-label="Nueva tarea" maxLength={200} />
        <div><select className="field" value={newImp} onChange={(e) => setNewImp(e.target.value)} aria-label="Importancia de la nueva tarea"><option value="1">Baja</option><option value="2">Media</option><option value="3">Alta</option></select>
          <button type="submit" className="b b-fill">Guardar</button><button type="button" className="b b-text" onClick={() => setAdding(false)}>Cancelar</button></div></form>}</>}

      {parte === "registro" && <>
      {lee && <section className="panel sec"><div className="water-top"><h2 className="ti">Páginas leídas</h2></div>
        <div className="pg"><button disabled={dis} onClick={() => setPages(pages - 1)} aria-label="Restar una página">−</button>
          <input type="number" min={0} max={2000} value={pages} disabled={dis} onChange={(e) => setPages(+e.target.value)} aria-label="Páginas leídas hoy" />
          {[1, 5, 10].map((n) => <button key={n} disabled={dis} onClick={() => setPages(pages + n)}>+{n}</button>)}</div>
      </section>}

      {C.features?.horas !== false && (() => { const ef = (d.hours?.ep ?? 0) * 60, meta = objetivoDe(C.tiempo, current); return <section className="panel sec" aria-labelledby="h-hr"><h2 className="ti" id="h-hr">Tiempo de estudio y trabajo</h2>
        <dl className="dat"><div><dt>Tiempo efectivo, sin pausas</dt><dd>{meta > 0 && <small>de {duracion(meta)}</small>}{duracion(ef)}</dd></div><div><dt>Tiempo total, con pausas</dt><dd>{duracion((d.hours?.et ?? 0) * 60)}</dd></div></dl>
        <p className="add">{conCrono(C.features) && <Link className="b b-fill" href="/foco">Abrir el cronómetro</Link>}<Link className={"b " + (conCrono(C.features) ? "b-text" : "b-fill")} href="/calendario?p=estudio">{conCrono(C.features) ? "Corregir horas" : "Apuntar horas"}</Link></p></section>; })()}
      {C.features?.tutor !== false && <section className="panel sec"><div className="hrs"><label>{cap(langName())} (min)<input type="number" min={0} max={600} step={5} inputMode="numeric" disabled={dis} value={d.hours?.at != null ? Math.round(d.hours.at * 60) : ""} onChange={(e) => set(["hours", "at"], Math.min(600, Math.max(0, +e.target.value || 0)) / 60)} /></label></div></section>}

      {!L && <Indicadores days={days} today={today} />}</>}

      {parte === "diario" && <>
      <section className="panel sec" aria-labelledby="h-j"><h2 className={L ? "sr" : "ti"} id="h-j">Diario de la noche</h2>
        <textarea value={(d.journal as string) ?? ""} disabled={dis} maxLength={3000} onChange={(e) => onJournal(e.target.value)} placeholder={dis ? ud("No escribió nada este día.", "No escribiste nada este día.") : "Hoy…"} aria-labelledby="h-j" />
        <p className="note">{((d.journal as string) ?? "").length ? `${((d.journal as string) ?? "").length} / 3000` : ""}</p>
        <h2 className="ti" id="h-m">{ud("¿Cómo se ha sentido hoy?", "¿Cómo te has sentido hoy?")}</h2>
        <div className="mood" role="radiogroup" aria-labelledby="h-m">{C.moods.map(([v, , l]) => (
          <button key={v} role="radio" aria-checked={mood === v} disabled={dis} onClick={() => set(["mood"], mood === v ? 0 : v)}><Cara v={v} />{l}</button>))}</div>
      </section>

      <section className="card" aria-labelledby="h-q"><h2 id="h-q">Preguntas del día</h2>
        <p className="sub">{QIDS.filter((k) => ans[k]).length} de {QIDS.length} respondidas</p>
        {C.questions.map(([k, q]) => <SiNo key={k + current} q={q} v={ans[k]} dis={dis} onChange={(v) => answer(k, v)} />)}
      </section></>}

      {parte === "noche" && <><Noche key={"n" + current} d={d} set={set} dis={dis} hour={hour} isToday={current === today} />
      {current === today && hour >= (C.horas?.pm ?? 20) && (() => { const c = cierreDia(d, C.habits, (k) => hwOf(d, k)); return <section className="panel sec" aria-labelledby="cd-t"><p className="lb">Cierre del día</p><h2 className="ti" id="cd-t">{c.hechos} de {c.total} hábitos hechos</h2>
        <p className="lb" style={{ margin: "4px 0 0" }}>{c.mejor ? `El de mayor peso: ${c.mejor}.` : "Hoy no se ha completado ningún hábito."} {c.manana ? ud(`Mañana empiece por ${c.manana}.`, `Mañana empieza por ${c.manana}.`) : ud("No le queda nada pendiente.", "No te queda nada pendiente.")}</p></section>; })()}</>}
      </div></div>

      {verNota && <Cristal label="Nota del día" onClose={() => setVerNota(false)}>
        <div className="ya-h"><span className={"dn-n" + (nota >= META ? " meta" : "")} style={{ ["--lv" as string]: nota * 10 + "%" }}>{fmtN(nota)}</span><div><h2 className="ti">{current === today && nota < META ? "Día en curso" : sinEmoji(rankOf(nota))}</h2><p className="lb">De 10. {ud("Su", "Tu")} meta es {fmtN(META)}.</p>{yd != null && (current !== today || nota >= yd) && <p className="lb">{nota === yd ? "Igual que el día anterior." : `${fmtN(Math.abs(Math.round((nota - yd) * 10) / 10))} ${nota > yd ? "más" : "menos"} que el día anterior.`}</p>}</div></div>
        <div className="dn-s">{([["Hábitos", HIDS.map((k) => !!d.habits?.[k])], ["Tareas", tasks.map((t) => t.done)], ["Preguntas", QIDS.map((k) => ans[k] === "si")]] as [string, boolean[]][]).filter(([, v]) => v.length > 0).map(([l, v]) => <div key={l} style={{ flex: v.length }}><div className="strip" aria-hidden>{v.map((x, i) => <i key={i}><b className={x ? "on" : undefined} /></i>)}</div><p className="lb">{l} {v.filter(Boolean).length}/{v.length}</p></div>)}</div>
        <h3>Cuánto pesa cada hábito</h3><p className="lb">{ud("Toque los puntos para cambiarlo.", "Toca los puntos para cambiarlo.")}</p>
        <ul className="ya-p">{C.habits.map(([k, l]) => { const w = hwOf(d, k), tot = HIDS.reduce((s, x) => s + hwOf(d, x), 0); return <li key={k}><span>{l}</span><button type="button" className="hstar" disabled={dis} onClick={() => cycleHw(k)} aria-label={`${l}: peso ${w} de 3, ${Math.round((w / tot) * 100)}% de la nota de hábitos. Pulsar para cambiar`}>{[1, 2, 3].map((n) => <i key={n} className={n <= w ? "on" : undefined} />)}</button></li>; })}</ul></Cristal>}
      {cal && <Cristal label="Elegir día" onClose={() => setCal(null)}><CalNav m={cal} setM={setCal} />
        <Mes m={cal} today={today} sel={current} onPick={(iso) => { setCurrent(iso); setCal(null); }} marca={(iso) => days[iso]?.habits && <u />} /></Cristal>}
      <p className="status" role="status">{status || (mode === "local" ? "Modo local (sin base de datos)" : "")}</p>
    </main>
  );
}
