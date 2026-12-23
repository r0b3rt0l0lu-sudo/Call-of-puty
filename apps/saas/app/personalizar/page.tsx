"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import HabitPicker, { MIN_HABITS } from "@midia/ui/components/HabitPicker";
import Interruptor from "@midia/ui/components/Interruptor";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { sinEmoji } from "@midia/ui/lib/texto";
import { AM_STEPS, C, HABIT_SUGGESTIONS, PARTES, PM_STEPS, PROFILES, QUESTION_SUGGESTIONS, SAAS_DEFAULT, SETUP_STEPS, TABS_BASE, TENT_NAMES, cleanConfig, pantallas, sumaPerfil, type AppConfig } from "@midia/core";
import { saveConfig, session } from "../../lib/account";
import { OBJ } from "../../lib/perfiles";

type Pair = [string, string];
type Up = (p: Partial<AppConfig>) => void;
type P = { cfg: AppConfig; up: Up };
const TONES = ["cercano y directo", "suave y motivador", "exigente", "con humor"], LANGS = ["inglés", "alemán", "francés", "italiano", "portugués", "otro"];
const DIAS: [string, string][] = [["D", "domingo"], ["L", "lunes"], ["M", "martes"], ["X", "miércoles"], ["J", "jueves"], ["V", "viernes"], ["S", "sábado"]];
const nuevoId = () => "c" + Date.now().toString(36), rango = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i), sin = <T,>(l: T[], x: T) => l.filter((y) => y !== x);
const frase = (l: string[]) => l.map(sinEmoji).join(", ");
const Trazo = ({ d }: { d: string }) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;

const Casilla = ({ on, onChange, children, disabled }: { on: boolean; onChange: (v: boolean) => void; children: React.ReactNode; disabled?: boolean }) =>
  <label className="row"><input type="checkbox" checked={on} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /><span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="label">{children}</span></label>;
const Fila = ({ t, s, on, onChange }: { t: string; s?: string; on: boolean; onChange: (v: boolean) => void }) =>
  <div className="ar"><span className="ar-t"><b>{t}</b>{s && <span className="lb">{s}</span>}</span><Interruptor on={on} onChange={onChange} label={t} /></div>;
const Sel = ({ label, v, opts, onChange, fmt = (n) => `${n}:00` }: { label: string; v: number; opts: number[]; onChange: (n: number) => void; fmt?: (n: number) => string }) =>
  <label>{label}<select value={v} onChange={(e) => onChange(+e.target.value)}>{opts.map((n) => <option key={n} value={n}>{fmt(n)}</option>)}</select></label>;
const Elige = ({ label, opts, v, onChange }: { label: string; opts: string[]; v?: string; onChange: (o: string) => void }) =>
  <div className="add" role="group" aria-label={label}>{opts.map((o) => <button key={o} type="button" aria-pressed={v === o} onClick={() => onChange(o)}>{o}</button>)}</div>;

/** Lista editable: sugerencias marcables, añadir propios y quitar. `min` impide dejarla vacía cuando la app necesita al menos uno. */
function Lista({ label, list, sugg = [], max, min = 0, onChange }: { label: string; list: Pair[]; sugg?: Pair[]; max: number; min?: number; onChange: (l: Pair[]) => void }) {
  const [t, setT] = useState(""), has = (k: string) => list.some((x) => x[0] === k), quita = (k: string) => onChange(list.filter((x) => x[0] !== k)), lleno = list.length >= max, justo = list.length <= min;
  return <div>{sugg.map(([k, l]) => <Casilla key={k} on={has(k)} disabled={has(k) ? justo : lleno} onChange={(v) => (v ? onChange([...list, [k, l]]) : quita(k))}>{sinEmoji(l)}</Casilla>)}
    <ul>{list.filter(([k]) => !sugg.some((s) => s[0] === k)).map(([k, l]) => <li key={k} className="row"><span className="label">{sinEmoji(l)}</span><button type="button" className="del" disabled={justo} aria-label={`Quitar ${sinEmoji(l)}`} onClick={() => quita(k)}>×</button></li>)}</ul>
    {lleno ? <p className="sub">Has llegado al máximo ({max}). Quita alguna para añadir otra.</p>
      : <form className="add" onSubmit={(e) => { e.preventDefault(); const v = t.trim(); if (v) { onChange([...list, [nuevoId(), v]]); setT(""); } }}><input value={t} onChange={(e) => setT(e.target.value)} placeholder={`Añadir ${label}`} aria-label={`Añadir ${label}`} maxLength={80} /><button type="submit">Añadir</button></form>}
    {justo && min > 0 && <p className="sub">Tiene que quedar al menos una.</p>}</div>;
}

const Habitos = ({ cfg, up }: P) => <><section className="card"><HabitPicker habits={cfg.habits} icons={cfg.habitIcons} goals={cfg.habitGoals} mins={cfg.habitMin} onChange={up} /></section>
  {cfg.habits.some(([k]) => k === "agua") && <section className="card"><h2>Vasos de agua al día</h2><div className="hrs"><Sel label="Tu cantidad" v={cfg.glasses} opts={rango(1, 20)} fmt={(n) => `${n} ${n === 1 ? "vaso" : "vasos"}`} onChange={(glasses) => up({ glasses })} /></div></section>}</>;

function Horario({ cfg, up }: P) {
  const h = cfg.horas!, [lo, hi] = cfg.goalsWindow;
  return <section className="card"><p className="sub">La app abre en la parte del día que toca según estas horas.</p>
    <div className="hrs"><Sel label="Empiezo el día a las" v={h.am} opts={rango(3, 14)} onChange={(am) => up({ horas: { ...h, am } })} /><Sel label="Mi noche empieza a las" v={h.pm} opts={rango(15, 23)} onChange={(pm) => up({ horas: { ...h, pm } })} /></div>
    <h2>Tus tres objetivos del día</h2><p className="sub">Solo se pueden escribir en esta franja. Fuera de ella se quedan como estén.</p>
    <div className="hrs"><Sel label="Desde las" v={lo} opts={rango(0, 22)} onChange={(d) => up({ goalsWindow: [d, Math.max(d + 1, hi)] })} /><Sel label="Hasta las" v={hi} opts={rango(lo + 1, 24)} onChange={(x) => up({ goalsWindow: [lo, x] })} /></div></section>;
}

const Rutinas = ({ cfg, up }: P) => <>{(["am", "pm"] as const).map((r) => { const rc = cfg.routine?.[r] ?? {}, setR = (v: Partial<typeof rc>) => up({ routine: { ...cfg.routine, [r]: { ...rc, ...v } } }), off = rc.off ?? [];
  return <section key={r} className="card"><h2>{r === "am" ? "Mañana" : "Noche"}</h2>
    {(r === "am" ? AM_STEPS : PM_STEPS).map(([k, l]) => <Casilla key={k} on={!off.includes(k)} onChange={(v) => setR({ off: v ? sin(off, k) : [...off, k] })}>{k === "pepis" ? cfg.tentName : l}</Casilla>)}
    <Lista label="paso propio" list={rc.custom ?? []} max={6} onChange={(custom) => setR({ custom })} />
    {r === "pm" && !off.includes("stretch") && <div className="hrs"><Sel label="Estiramiento" v={cfg.routine?.stretchMin ?? 5} opts={rango(1, 30)} fmt={(n) => `${n} min`} onChange={(stretchMin) => up({ routine: { ...cfg.routine, stretchMin } })} /></div>}
    {r === "pm" && !off.includes("thanks") && <div className="hrs"><label>Cómo llamas al momento de agradecer<input value={cfg.thanksLabel} maxLength={40} onChange={(e) => up({ thanksLabel: e.target.value })} /></label></div>}</section>; })}</>;

const Preguntas = ({ cfg, up }: P) => <section className="card">{cfg.partes?.includes("diario") === false && <p className="sub">Ahora no se ven porque has quitado «Diario» de Hoy.</p>}<Lista label="pregunta" list={cfg.questions} sugg={QUESTION_SUGGESTIONS} min={1} max={15} onChange={(questions) => up({ questions })} /></section>;

function Tentaciones({ cfg, up }: P) {
  const tent = cfg.pepis.filter((p) => p[0] !== "liar"), liar = cfg.pepis.filter((p) => p[0] === "liar");
  return <><section className="card"><h2>Cómo las llamas</h2><Elige label="Cómo llamarlas" opts={TENT_NAMES} v={cfg.tentName} onChange={(tentName) => up({ tentName })} /></section>
    <section className="card"><h2>Lo que quieres evitar</h2><Lista label="tentación" list={tent.map(([k, , l]) => [k, l])} max={15} onChange={(l) => up({ pepis: [...l.map(([k, t]) => [k, "•", t] as [string, string, string]), ...liar] })} />
      <Casilla on={liar.length > 0} onChange={(v) => up({ pepis: v ? [...tent, ["liar", "🤥", "Mentir"]] : tent })}>Seguir también las mentiras, con sus preguntas diarias</Casilla></section></>;
}

const Virtudes = ({ cfg, up }: P) => <><section className="card"><h2>Virtudes que puntúas cada noche</h2><Lista label="virtud" list={cfg.virtues} min={1} max={7} onChange={(virtues) => up({ virtues })} /></section>
  <section className="card"><h2>Promesas de cada mañana</h2><Lista label="promesa" list={cfg.promises} min={1} max={6} onChange={(promises) => up({ promises })} /><p className="sub">Si no quieres promesas o virtudes, quita ese paso en Rutinas.</p></section></>;

const Meta = ({ cfg, up }: P) => <section className="card"><p className="sub">Al llegar a esta nota, la cifra del día pasa a dorado. También es la línea de tu gráfica semanal.</p>
  <Elige label="Meta de la nota" opts={rango(5, 10).map(String)} v={String(cfg.meta)} onChange={(o) => up({ meta: +o })} /></section>;

const Semana = ({ cfg, up }: P) => <section className="card"><Lista label="área" list={cfg.weekCats} sugg={SAAS_DEFAULT.weekCats} min={1} max={8} onChange={(weekCats) => up({ weekCats })} /></section>;

const Idioma = ({ cfg, up }: P) => <><section className="card"><h2>Idioma que practicas</h2><Casilla on={cfg.features?.tutor !== false} onChange={(tutor) => up({ features: { ...cfg.features, tutor } })}>Estoy aprendiendo un idioma</Casilla>
  {cfg.features?.tutor !== false && <Elige label="Idioma" opts={LANGS} v={cfg.lang?.name} onChange={(name) => up({ lang: { name } })} />}</section>
  <section className="card"><h2>Días de entreno</h2><div className="add" role="group" aria-label="Días de entreno">{DIAS.map(([d, n], i) => ({ d, n, i })).sort((a, b) => ((a.i + 6) % 7) - ((b.i + 6) % 7)).map(({ d, n, i }) => <button key={i} type="button" style={{ padding: 0, width: 44, flex: "none" }} aria-pressed={!!cfg.gymDays?.includes(i)} aria-label={n} onClick={() => up({ gymDays: cfg.gymDays?.includes(i) ? sin(cfg.gymDays, i) : [...(cfg.gymDays ?? []), i] })}>{d}</button>)}</div></section></>;

const Ia = ({ cfg, up }: P) => <><section className="card"><h2>Cómo te habla</h2><Elige label="Tono" opts={TONES} v={cfg.ai?.tone} onChange={(tone) => up({ ai: { ...cfg.ai, tone } })} /></section>
  <section className="card"><h2>Lo que debe saber de ti</h2><p className="sub">Trabajo, horarios, lesiones, lo que te cuesta… Se envía con cada consulta a la IA para que no te dé consejos genéricos.</p>
    <textarea value={cfg.ai?.about ?? ""} maxLength={300} aria-label="Lo que debe saber de ti" placeholder="Trabajo a turnos y entreno mejor por la tarde." onChange={(e) => up({ ai: { tone: cfg.ai!.tone, about: e.target.value } })} /><p className="note">{(cfg.ai?.about ?? "").length} / 300</p></section></>;

function Hoy({ cfg, up }: P) {
  const vis = cfg.partes ?? PARTES.map(([k]) => k as string), f = (k: string) => cfg.features?.[k] !== false, setF = (k: string, v: boolean) => up({ features: { ...cfg.features, [k]: v } });
  const filas = [...vis, ...PARTES.map(([k]) => k as string).filter((k) => !vis.includes(k))].filter((k) => k !== "habitos");
  const sube = (k: string) => { const l = [...vis], i = l.indexOf(k); [l[i - 1], l[i]] = [l[i], l[i - 1]]; up({ partes: l }); };
  return <><p className="lb">Partes de tu día</p><div className="group">
      <div className="ar"><Objeto3D kind="diana" level={1} size={40} /><span className="ar-t"><b>Hábitos</b><span className="lb">Siempre visible</span></span></div>
      {filas.map((k) => { const [, o, l] = PARTES.find(([x]) => x === k)!, on = vis.includes(k), i = vis.indexOf(k); return <div key={k} className="ar"><Objeto3D kind={o} level={on ? 1 : 0.12} size={40} /><span className="ar-t"><b>{l}</b></span>
        {on && i > 1 && <button type="button" className="ib" aria-label={`Subir ${l}`} onClick={() => sube(k)}><Trazo d="M12 19V5M6 11l6-6 6 6" /></button>}<Interruptor on={on} label={`Mostrar ${l}`} onChange={(v) => up({ partes: v ? [...vis, k] : sin(vis, k) })} /></div>; })}</div>
    <p className="lb">Lo que ocultas no se borra. Sin Diario, sus preguntas dejan de contar en la nota. Tareas vuelve a salir si te queda alguna pendiente.</p>
    {vis.includes("registro") && <><p className="lb">Dentro de Registro</p><div className="group"><Fila t="Páginas leídas" on={f("paginas")} onChange={(v) => setF("paginas", v)} /><Fila t="Horas de estudio y trabajo" on={f("horas")} onChange={(v) => setF("horas", v)} /></div></>}
    <p className="lb">Tamaño de los hábitos</p><div className="group"><div className="ar"><div className="ar-t"><div className="ar-s" role="group" aria-label="Tamaño de los hábitos" style={{ marginTop: 0 }}>{([[undefined, "Automático"], ["grande", "Grandes"], ["compacta", "Compactos"]] as const).map(([k, l]) => <button key={l} type="button" aria-pressed={cfg.rejilla === k} onClick={() => up({ rejilla: k })}>{l}</button>)}</div></div></div></div></>;
}

function Barra({ cfg, up }: P) {
  const tabs = cfg.tabs ?? TABS_BASE, ops = pantallas(cfg.features);
  const pon = (i: number, h: string) => { const l = [...tabs], j = l.indexOf(h); if (j >= 0) l[j] = l[i]; l[i] = h; up({ tabs: l }); };
  return <section className="card"><p className="sub">Hoy y Más se quedan fijos. Elige las tres del centro; el cambio se ve abajo al momento y el resto sigue en Más.</p>
    <div className="txt">{["Izquierda", "Centro", "Derecha"].map((t, i) => <label key={t} className="lb">{t}<select value={tabs[i]} onChange={(e) => pon(i, e.target.value)}>{ops.map(([h, l]) => <option key={h} value={h}>{l}</option>)}</select></label>)}</div>
    <Casilla on={cfg.features?.resumen !== false} onChange={(resumen) => up({ features: { ...cfg.features, resumen } })}>Mostrar «Resumen de hoy»</Casilla></section>;
}

function Perfiles({ cfg, up }: P) {
  const [antes, setAntes] = useState<AppConfig | null>(null), [msg, setMsg] = useState("");
  const suma = (id: string, name: string) => { const n = sumaPerfil(cfg, id), l = n.habits.slice(cfg.habits.length).map(([, t]) => t), igual = JSON.stringify([n.habits, n.pepis, n.virtues, n.weekCats]) === JSON.stringify([cfg.habits, cfg.pepis, cfg.virtues, cfg.weekCats]);
    if (igual) { setMsg(`Ya tienes todo lo de ${name}.`); return; } setAntes(cfg); up(n); setMsg(l.length ? `${name} sumado. Hábitos nuevos: ${l.join(", ")}.` : `${name} sumado. No traía hábitos nuevos, pero sí áreas, virtudes o tentaciones.`); };
  return <section className="card"><p className="sub">Al sumar un perfil se añaden sus hábitos, áreas, virtudes y tentaciones a lo que ya tienes. No se quita nada.</p>
    {msg && <div className="msg" role="status"><p>{msg}</p>{antes && <button type="button" className="link" onClick={() => { const { habits, weights, habitIcons, pepis, virtues, weekCats } = antes; up({ habits, weights, habitIcons, pepis, virtues, weekCats }); setAntes(null); setMsg("Deshecho."); }}>Deshacer</button>}</div>}
    <div>{PROFILES.filter((p) => p.id !== "libre").map((p) => <button key={p.id} type="button" className="op op-o" onClick={() => suma(p.id, p.name)}><Objeto3D kind={OBJ[p.id]} level={0.6} size={56} /><span><b>{p.name}</b><br /><small>{frase((p.cfg.habits ?? HABIT_SUGGESTIONS).map(([, l]) => l))}</small></span></button>)}</div></section>;
}

type Apartado = { id: string; t: string; de: (c: AppConfig) => string; V: (p: P) => React.ReactNode };
const n = (x: number, uno: string, mas: string) => `${x} ${x === 1 ? uno : mas}`;
/** Todos los apartados, por grupos. `de` resume el valor actual en la lista, para no tener que entrar a mirarlo. */
const GRUPOS: [string, Apartado[]][] = [
  ["Tu día", [
    { id: "habitos", t: "Hábitos", de: (c) => frase(c.habits.map(([, l]) => l)), V: Habitos },
    { id: "horario", t: "Horario", de: (c) => `Día desde las ${c.horas!.am}:00, noche desde las ${c.horas!.pm}:00`, V: Horario },
    { id: "rutinas", t: "Rutinas", de: (c) => { const k = (r: "am" | "pm", l: Pair[]) => n(l.length - (c.routine?.[r]?.off?.length ?? 0) + (c.routine?.[r]?.custom?.length ?? 0), "paso", "pasos"); return `Mañana ${k("am", AM_STEPS)}, noche ${k("pm", PM_STEPS)}`; }, V: Rutinas },
    { id: "preguntas", t: "Preguntas de cada noche", de: (c) => n(c.questions.length, "pregunta", "preguntas"), V: Preguntas }]],
  ["Lo que cuidas", [
    { id: "tentaciones", t: "Lo que evitas", de: (c) => frase(c.pepis.map(([, , l]) => l)) || "Nada por ahora", V: Tentaciones },
    { id: "virtudes", t: "Virtudes y promesas", de: (c) => frase(c.virtues.map(([, l]) => l)), V: Virtudes },
    { id: "semana", t: "Áreas de la semana", de: (c) => frase(c.weekCats.map(([, l]) => l)), V: Semana },
    { id: "meta", t: "Meta de la nota", de: (c) => `${c.meta} de 10`, V: Meta },
    { id: "idioma", t: "Idioma y entreno", de: (c) => `${c.features?.tutor !== false ? c.lang!.name.replace(/^./, (x) => x.toUpperCase()) : "Sin idioma"}, ${n(c.gymDays?.length ?? 0, "día de entreno", "días de entreno")}`, V: Idioma }]],
  ["La app a tu manera", [
    { id: "hoy", t: "Pantalla de Hoy", de: (c) => (c.partes ? PARTES.filter(([k]) => c.partes!.includes(k)).length === PARTES.length ? "Todas las partes" : frase(c.partes.map((k) => PARTES.find(([x]) => x === k)![2])) : "Todas las partes"), V: Hoy },
    { id: "barra", t: "Barra inferior", de: (c) => frase((c.tabs ?? TABS_BASE).map((h) => pantallas().find(([x]) => x === h)![2])), V: Barra },
    { id: "ia", t: "Coach e IA", de: (c) => `Tono ${c.ai?.tone}${c.ai?.about ? ", te conoce" : ""}`, V: Ia },
    { id: "perfil", t: "Sumar otro perfil", de: () => "Combina, por ejemplo, trabajo y familia", V: Perfiles }]],
];

function Personalizar() {
  const p = useSearchParams().get("p"), ap = GRUPOS.flatMap(([, l]) => l).find((x) => x.id === p);
  const [cfg, setCfg] = useState<AppConfig>(() => cleanConfig(C)), [st, setSt] = useState(""), pend = useRef<AppConfig | null>(null), t = useRef<ReturnType<typeof setTimeout>>(undefined), uid = useRef("");
  const falta = cfg.habits.length < MIN_HABITS;
  const guarda = useRef(async () => { clearTimeout(t.current); const c = pend.current; if (!c) return; pend.current = null;
    try { uid.current ||= (await session())?.id ?? ""; if (!uid.current) throw 0; await saveConfig(uid.current, c); if (!pend.current) setSt("Guardado"); } catch { pend.current ??= c; setSt("error"); } }).current;
  // Se guarda solo, medio segundo después del último cambio, y al salir de la pantalla o cerrar la app.
  const ult = useRef(cfg), up: Up = (x) => { const s = (ult.current = { ...ult.current, ...x }); setCfg(s); clearTimeout(t.current);
    if (s.habits.length < MIN_HABITS) { pend.current = null; return; } pend.current = s; setSt("Guardando…"); t.current = setTimeout(guarda, 500); };
  // La sesión se pide al entrar: así, al salir, el cambio queda apuntado antes de que la pantalla siguiente lea la configuración.
  useEffect(() => { session().then((s) => { uid.current = s?.id ?? ""; }).catch(() => {}); addEventListener("pagehide", guarda); return () => { removeEventListener("pagehide", guarda); guarda(); }; }, [guarda]);
  // Abrir un apartado ya cuenta como verlo: deja de salir como pendiente en Hoy.
  useEffect(() => { scrollTo(0, 0); setSt(""); if (p && cfg.setup && SETUP_STEPS.some((s) => s.id === p) && !cfg.setup.done.includes(p)) up({ setup: { ...cfg.setup, done: [...cfg.setup.done, p] } }); }, [p]); // eslint-disable-line
  // pushState y no <Link>: así los apartados se abren también sin conexión.
  const ve = (e: React.MouseEvent, h: string) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); history.pushState(null, "", h); };
  const atras = <Trazo d="M19 12H5M11 6l-6 6 6 6" />;
  if (!ap) return <main><header className="dh"><Link className="ib" href="/ajustes" aria-label="Volver a Ajustes">{atras}</Link><h1 className="hl" style={{ flex: 1 }}>Personalizar</h1></header>
    {falta && <p className="msg" role="alert">Tus hábitos no se han guardado: necesitas al menos {MIN_HABITS}.</p>}
    {GRUPOS.map(([g, l]) => <div key={g} className="pz"><p className="lb">{g}</p><div className="group">{l.map((x) => <a key={x.id} className="ar" href={"/personalizar?p=" + x.id} onClick={(e) => ve(e, "/personalizar?p=" + x.id)}><span className="ar-t"><b>{x.t}</b><span className="lb pz-v">{x.de(cfg)}</span></span><Trazo d="m9 5 7 7-7 7" /></a>)}</div></div>)}</main>;
  return <main><header className="dh"><a className="ib" href="/personalizar" aria-label="Volver a Personalizar" onClick={(e) => ve(e, "/personalizar")}>{atras}</a><h1 className="hl" style={{ flex: 1 }}>{ap.t}</h1>
      <span className="lb" role="status">{falta || st === "error" ? "" : st}</span></header>
    {falta && <p className="msg" role="alert">Elige al menos {MIN_HABITS} hábitos para que se guarde.</p>}
    {st === "error" && <p className="msg" role="alert">No se pudo guardar. <button type="button" className="link" onClick={guarda}>Reintentar</button></p>}
    <ap.V cfg={cfg} up={up} /></main>;
}
export default function Page() { return <Suspense><Personalizar /></Suspense>; }
