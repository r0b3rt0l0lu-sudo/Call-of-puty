"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import HabitPicker, { MIN_HABITS } from "@midia/ui/components/HabitPicker";
import Interruptor from "@midia/ui/components/Interruptor";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { sinEmoji } from "@midia/ui/lib/texto";
import { guardaCrono, leeCrono } from "@midia/ui/lib/tiempo";
import { conCrono, AM_STEPS, C, ajustes, soloEsencial, CUESTIONARIO, FUNCIONES, NIVELES, ORIGINAL, conOriginal, PARTES, PARTE_DE, PM_STEPS, QUESTION_SUGGESTIONS, SETUP_STEPS, pasosDe, cleanSetup, veSetup, fromIso, isoDate, TABS_BASE, TENT_NAMES, TONO_BASE, TONO_TU, cleanConfig, guiaDe, duracion, pantallas, pausa, pasoActivo, responde, textoDe, ud, type AppConfig } from "@midia/core";
import { saveConfig, session } from "../../lib/account";

type Pair = [string, string];
type Up = (p: Partial<AppConfig>) => void;
type P = { cfg: AppConfig; up: Up };
const TONES = [TONO_BASE, TONO_TU, "suave y motivador", "exigente", "con humor"], LANGS = ["inglés", "alemán", "francés", "italiano", "portugués", "otro"];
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
    {lleno ? <p className="sub">Se ha alcanzado el máximo ({max}). Es necesario quitar alguna para añadir otra.</p>
      : <form className="add" onSubmit={(e) => { e.preventDefault(); const v = t.trim(); if (v) { onChange([...list, [nuevoId(), v]]); setT(""); } }}><input value={t} onChange={(e) => setT(e.target.value)} placeholder={`Añadir ${label}`} aria-label={`Añadir ${label}`} maxLength={80} /><button type="submit">Añadir</button></form>}
    {justo && min > 0 && <p className="sub">Debe quedar al menos una.</p>}</div>;
}

const Habitos = ({ cfg, up }: P) => <><p><Link className="b b-fill cr-s" href="/crecimiento?p=habitos">Añadir o crear hábitos en Crecimiento</Link></p><section className="card"><HabitPicker habits={cfg.habits} icons={cfg.habitIcons} goals={cfg.habitGoals} mins={cfg.habitMin} onChange={up} /></section>
  {cfg.habits.some(([k]) => k === "agua") && <section className="card"><h2>Vasos de agua al día</h2><div className="hrs"><Sel label="Cantidad" v={cfg.glasses} opts={rango(1, 20)} fmt={(n) => `${n} ${n === 1 ? "vaso" : "vasos"}`} onChange={(glasses) => up({ glasses })} /></div></section>}</>;

function Horario({ cfg, up }: P) {
  const h = cfg.horas!, [lo, hi] = cfg.goalsWindow;
  return <><section className="card"><p className="sub">La app se abre en la parte del día que corresponde según estas horas.</p>
    <div className="hrs"><Sel label="Comienzo del día" v={h.am} opts={rango(3, 14)} onChange={(am) => up({ horas: { ...h, am } })} /><Sel label="Comienzo de la noche" v={h.pm} opts={rango(15, 23)} onChange={(pm) => up({ horas: { ...h, pm } })} /></div>
    <h2>Los objetivos del día</h2><p className="sub">Se escriben en la rutina de mañana, solo en esta franja, y pasan a Tareas con importancia alta.</p>
    <div className="hrs"><Sel label="Cuántos" v={cfg.objetivosDia ?? 3} opts={[1, 2, 3]} fmt={String} onChange={(objetivosDia) => up({ objetivosDia })} /><Sel label="Desde las" v={lo} opts={rango(0, 22)} onChange={(d) => up({ goalsWindow: [d, Math.max(d + 1, hi)] })} /><Sel label="Hasta las" v={hi} opts={rango(lo + 1, 24)} onChange={(x) => up({ goalsWindow: [lo, x] })} /></div></section><Entreno cfg={cfg} up={up} /></>;
}

const Rutinas = ({ cfg, up }: P) => <>{(["am", "md", "pm"] as const).map((r) => { const rc = cfg.routine?.[r] ?? {}, setR = (v: Partial<typeof rc>) => up({ routine: { ...cfg.routine, [r]: { ...rc, ...v } } }), off = rc.off ?? [], G = guiaDe(r, rc.guia);
  return <section key={r} className="card"><h2>{{ am: "Mañana", md: "Tarde", pm: "Noche" }[r]}</h2>
    <p className="sub">{G ? `Ahora se sigue «${G.t}», de Crecimiento.${r === "md" ? "" : " Los pasos de esta lista volverán al quitarla."}` : r === "md" ? "La tarde es opcional: aparece en Hoy al elegir una rutina." : "También se puede seguir una rutina ya preparada."}</p>
    <p><Link className="b b-tonal" href={"/crecimiento?p=" + PARTE_DE[r]}>{G ? "Cambiar o quitar la rutina" : "Ver rutinas en Crecimiento"}</Link></p>
    {r !== "md" && <>{(r === "am" ? AM_STEPS : PM_STEPS).filter(([k]) => pasoActivo({ ...cfg, routine: {} }, r, k)).map(([k, l]) => <Casilla key={k} on={!off.includes(k)} onChange={(v) => setR({ off: v ? sin(off, k) : [...off, k] })}>{k === "pepis" ? cfg.tentName : l}</Casilla>)}
    <Lista label="paso propio" list={rc.custom ?? []} max={6} onChange={(custom) => setR({ custom })} /></>}
    {r === "pm" && !off.includes("stretch") && <div className="hrs"><Sel label="Estiramiento" v={cfg.routine?.stretchMin ?? 5} opts={rango(1, 30)} fmt={(n) => `${n} min`} onChange={(stretchMin) => up({ routine: { ...cfg.routine, stretchMin } })} /></div>}
    {r === "pm" && !off.includes("thanks") && <div className="hrs"><label>Nombre del momento de agradecimiento<input value={cfg.thanksLabel} maxLength={40} onChange={(e) => up({ thanksLabel: e.target.value })} /></label></div>}</section>; })}</>;

const Preguntas = ({ cfg, up }: P) => <section className="card">{cfg.partes?.includes("diario") === false && <p className="sub">Ahora no se ven porque «Diario» está oculto en Hoy.</p>}<Lista label="pregunta" list={cfg.questions} sugg={QUESTION_SUGGESTIONS} min={1} max={15} onChange={(questions) => up({ questions })} /></section>;

const Tentaciones = ({ cfg, up }: P) => <><section className="card"><h2>Nombre del apartado</h2><Elige label="Nombre del apartado" opts={TENT_NAMES} v={cfg.tentName} onChange={(tentName) => up({ tentName })} /></section>
  <section className="card"><h2>{ud("Lo que desea evitar", "Lo que quieres evitar")}</h2><Lista label="tentación" list={cfg.pepis.map(([k, , l]) => [k, l])} max={15} onChange={(l) => up({ pepis: l.map(([k, t]) => [k, "•", t] as [string, string, string]) })} /></section></>;

const Meta = ({ cfg, up }: P) => <section className="card"><p className="sub">Al llegar a esta nota, la cifra del día pasa a dorado. También es la línea de la gráfica semanal.</p>
  <Elige label="Meta de la nota" opts={rango(5, 10).map(String)} v={String(cfg.meta)} onChange={(o) => up({ meta: +o })} /></section>;

const MINUTOS = [...rango(0, 8).map((x) => x * 15), ...rango(5, 24).map((x) => x * 30)];
/** Minutos efectivos previstos cada día de la semana, y el cronómetro, que es opcional. */
function Tiempo({ cfg, up }: P) {
  const t = cfg.tiempo!, f = (k: string) => cfg.features?.[k] !== false, setF = (k: string, v: boolean) => up({ features: { ...cfg.features, [k]: v } }), sem = [1, 2, 3, 4, 5, 6, 0];
  return <><div className="group"><Fila t="Tiempo de estudio y trabajo" s="Registro de horas y objetivo de cada día" on={f("horas")} onChange={(v) => setF("horas", v)} />{f("horas") && <Fila t="Cronómetro" s="Opcional. Mide el tiempo efectivo y las pausas" on={conCrono(cfg.features)} onChange={(v) => { const x = leeCrono(); if (!v && x) guardaCrono(pausa(x, Date.now())); setF("crono", v); }} />}<Fila t="Exámenes y sesiones" s="Temas, fechas y sesiones de estudio" on={f("examenes")} onChange={(v) => setF("examenes", v)} /></div>
    {f("horas") && <section className="card"><h2>Objetivo de cada día</h2><p className="sub">Tiempo efectivo de estudio o trabajo, sin contar las pausas.</p>
      <div className="hrs">{sem.map((d) => <Sel key={d} label={DIAS[d][1].replace(/^./, (x) => x.toUpperCase())} v={t[d]} opts={[...new Set([...MINUTOS, t[d]])].sort((a, b) => a - b)} fmt={(n) => (n ? duracion(n) : "Descanso")} onChange={(v) => up({ tiempo: t.map((x, i) => (i === d ? v : x)) })} />)}</div>
      <p className="sub">En total, {duracion(t.reduce((a, b) => a + b, 0))} a la semana.</p>
      <div className="add"><button type="button" onClick={() => up({ tiempo: t.map((x, i) => (i > 0 && i < 6 ? t[1] : x)) })}>De lunes a viernes, como el lunes</button>{conCrono(cfg.features) && <Link className="b b-tonal" href="/foco">Abrir el cronómetro</Link>}</div></section>}</>;
}

/** Lo que las doce respuestas permiten ajustar en el resto de la aplicación. Nada cambia hasta aplicarlo. */
function Encaja({ cfg, up }: P) {
  const l = ajustes(cfg); if (!l.length) return null;
  return <section className="card" aria-labelledby="en-t"><h2 id="en-t">Ajustes que encajan con sus respuestas</h2>
    <ul>{l.map((a) => <li key={a.id} className="en"><span className="ar-t"><b>{a.t}</b><span className="lb">{a.por}</span></span>
      <span className="add"><button type="button" className="b b-text" aria-label={`Descartar: ${a.t}`} onClick={() => up({ vistos: [...(cfg.vistos ?? []), "a:" + a.id] })}>No</button><button type="button" className="b b-tonal" aria-label={`Aplicar: ${a.t}`} onClick={() => up(a.pon(cfg))}>Aplicar</button></span></li>)}</ul>
    {l.length > 1 && <button type="button" className="b b-fill" onClick={() => up(l.reduce((c, a) => a.pon(c), cfg))}>Aplicar todos</button>}</section>;
}

/** Apagarlo oculta los idiomas en toda la app; lo registrado se conserva por si se vuelve a encender. */
const Idioma = ({ cfg, up }: P) => { const on = cfg.features?.tutor !== false;
  return <><div className="group"><Fila t="Estudio un idioma" s="Tutor, minutos en Registro y Estudio, e indicador" on={on} onChange={(tutor) => up({ features: { ...cfg.features, tutor } })} /></div>
    {on ? <section className="card"><h2>Idioma</h2><Elige label="Idioma" opts={LANGS} v={cfg.lang?.name} onChange={(name) => up({ lang: { ...cfg.lang, name } })} /><h2>Nivel</h2><Elige label="Nivel" opts={NIVELES} v={cfg.lang?.nivel} onChange={(nivel) => up({ lang: { ...cfg.lang!, nivel } })} /></section>
      : <p className="lb">Los idiomas no aparecen en ninguna pantalla. Lo registrado se conserva.{cfg.habits.some(([k]) => k === "idioma") && " El hábito de practicar un idioma sigue en la lista y se puede quitar en Hábitos."}</p>}</>; };

const Entreno = ({ cfg, up }: P) => <section className="card"><h2>Días de entrenamiento</h2><div className="add" role="group" aria-label="Días de entrenamiento">{DIAS.map(([d, n], i) => ({ d, n, i })).sort((a, b) => ((a.i + 6) % 7) - ((b.i + 6) % 7)).map(({ d, n, i }) => <button key={i} type="button" style={{ padding: 0, width: 44, flex: "none" }} aria-pressed={!!cfg.gymDays?.includes(i)} aria-label={n} onClick={() => up({ gymDays: cfg.gymDays?.includes(i) ? sin(cfg.gymDays, i) : [...(cfg.gymDays ?? []), i] })}>{d}</button>)}</div></section>;

/** Una pregunta por pantalla: las de una sola respuesta avanzan solas. Con más de una contestada (la ocupación puede venir del perfil elegido al entrar), se abre por el resumen. */
function Cuestionario({ cfg, up }: P) {
  const r = cfg.ai?.perfil ?? {}, N = CUESTIONARIO.length, hechas = CUESTIONARIO.filter((p) => r[p.id]).length, falta = CUESTIONARIO.findIndex((p) => !r[p.id]);
  const [i, setI] = useState(() => (hechas > 1 ? N : 0)), t = useRef<ReturnType<typeof setTimeout>>(undefined), p = CUESTIONARIO[i];
  const ve = (n: number) => { clearTimeout(t.current); setI(n); };
  useEffect(() => () => clearTimeout(t.current), []);
  const di = (id: string) => { const v = responde(p, r[p.id], id), { [p.id]: _, ...resto } = r; up({ ai: { ...cfg.ai!, perfil: v.length ? { ...resto, [p.id]: v } : resto } }); clearTimeout(t.current); if ((p.n ?? 1) === 1 && v.length) t.current = setTimeout(() => setI(i + 1), 220); };
  if (!p) return <><section className="card"><h2>{hechas === N ? "Cuestionario completo" : `${hechas} de ${N} respondidas`}</h2><p className="sub">El Coach y el resto de la IA tienen en cuenta estas respuestas. Se envían a Claude con cada consulta y se pueden cambiar o borrar en cualquier momento.</p>
      <div className="add">{falta >= 0 && <button type="button" className="b b-fill" onClick={() => ve(falta)}>Continuar</button>}<Link className="b b-tonal" href="/coach">Ir al Coach</Link></div></section><Encaja cfg={cfg} up={up} />
    <div className="group">{CUESTIONARIO.map((x, n) => <button key={x.id} type="button" className="ar" onClick={() => ve(n)}><span className="ar-t"><b>{ud(...x.q)}</b><span className="lb">{textoDe(x, r[x.id]) || "Sin responder"}</span></span><Trazo d="m9 5 7 7-7 7" /></button>)}</div></>;
  return <section className="card cq" key={p.id}><p className="lb">Pregunta {i + 1} de {N}{(p.n ?? 1) > 1 && ` · hasta ${p.n} respuestas`}</p><div className="cq-b" aria-hidden><i style={{ width: `${((i + 1) / N) * 100}%` }} /></div>
    <h2 id="cq-t">{ud(...p.q)}</h2>
    <div className="cq-o" role="group" aria-labelledby="cq-t">{p.ops.map(([k, l]) => <button key={k} type="button" aria-pressed={!!r[p.id]?.includes(k)} onClick={() => di(k)}>{l}</button>)}</div>
    <div className="cq-f">{i > 0 ? <button type="button" className="b b-text" onClick={() => ve(i - 1)}>Anterior</button> : <span />}<button type="button" className={"b " + (r[p.id] ? "b-fill" : "b-tonal")} onClick={() => ve(i + 1)}>{i === N - 1 ? "Terminar" : r[p.id] ? "Siguiente" : "Omitir"}</button></div></section>;
}

const Ia = ({ cfg, up }: P) => <><section className="card"><h2>Trato en toda la aplicación</h2><Elige label="Trato" opts={["De usted", "De tú"]} v={cfg.trato === "tu" ? "De tú" : "De usted"} onChange={(o) => { const [trato, de, a] = o === "De tú" ? (["tu", TONO_BASE, TONO_TU] as const) : (["usted", TONO_TU, TONO_BASE] as const); up({ trato, ...(cfg.ai?.tone === de && { ai: { ...cfg.ai, tone: a } }) }); /* el tono de serie acompaña al trato; uno elegido se respeta */ }} /></section>
  <section className="card"><h2>Tono del Coach</h2><Elige label="Tono" opts={TONES} v={cfg.ai?.tone} onChange={(tone) => up({ ai: { ...cfg.ai, tone } })} /></section>
  <section className="card"><h2>Algo más que el Coach deba saber</h2><p className="sub">Lesiones, compromisos fijos, preferencias… Se envía a Claude con cada consulta.</p>
    <textarea value={cfg.ai?.about ?? ""} maxLength={600} aria-label="Algo más que el Coach deba saber" placeholder="Viajo dos días por semana y prefiero entrenar por la tarde." onChange={(e) => up({ ai: { ...cfg.ai!, about: e.target.value } })} /><p className="note">{(cfg.ai?.about ?? "").length} / 600</p></section></>;

function Hoy({ cfg, up }: P) {
  const vis = cfg.partes ?? PARTES.map(([k]) => k as string), ninguna = soloEsencial(cfg), queda = FUNCIONES.some((f) => f.on(cfg) && !f.on(ninguna));
  const filas = [...vis, ...PARTES.map(([k]) => k as string).filter((k) => !vis.includes(k))].filter((k) => k !== "habitos");
  const sube = (k: string) => { const l = [...vis], i = l.indexOf(k); [l[i - 1], l[i]] = [l[i], l[i - 1]]; up({ partes: l }); };
  return <><p className="lb">Partes del día</p><div className="group">
      <div className="ar"><Objeto3D kind="diana" level={1} size={40} /><span className="ar-t"><b>Hábitos</b><span className="lb">Siempre visible</span></span></div>
      {filas.map((k) => { const [, o, l] = PARTES.find(([x]) => x === k)!, on = vis.includes(k), i = vis.indexOf(k); return <div key={k} className="ar"><Objeto3D kind={o} level={on ? 1 : 0.12} size={40} /><span className="ar-t"><b>{l}</b>{k === "tarde" && !cfg.routine?.md?.guia && <span className="lb">Se ve al elegir una rutina de tarde</span>}</span>
        {on && i > 1 && <button type="button" className="ib" aria-label={`Subir ${l}`} onClick={() => sube(k)}><Trazo d="M12 19V5M6 11l6-6 6 6" /></button>}<Interruptor on={on} label={`Mostrar ${l}`} onChange={(v) => up({ partes: v ? [...vis, k] : sin(vis, k) })} /></div>; })}</div>
    <p className="lb">Lo que se oculta no se borra. Sin Diario, sus preguntas dejan de contar en la nota. Tareas vuelve a aparecer si queda alguna pendiente.</p>
    <p className="lb">Función opcional</p><div className="group"><Fila t="Comunicación" s="Notas de la noche y revisión semanal" on={cfg.features?.comunicacion !== false} onChange={(comunicacion) => up({ features: { ...cfg.features, comunicacion } })} /></div>
    {queda && <><p><button type="button" className="b b-tonal cr-s" onClick={() => up(ninguna)}>Dejar solo lo esencial</button></p><p className="lb">Retira la autosugestión, la comunicación y, si no estudia, los exámenes. Se pueden recuperar en Rutinas, aquí y en Tiempo.</p></>}
    <p className="lb">Tamaño de los hábitos</p><div className="group"><div className="ar"><div className="ar-t"><div className="ar-s" role="group" aria-label="Tamaño de los hábitos" style={{ marginTop: 0 }}>{([[undefined, "Automático"], ["grande", "Grandes"], ["compacta", "Compactos"]] as const).map(([k, l]) => <button key={l} type="button" aria-pressed={cfg.rejilla === k} onClick={() => up({ rejilla: k })}>{l}</button>)}</div></div></div></div></>;
}

function Barra({ cfg, up }: P) {
  const tabs = cfg.tabs ?? TABS_BASE, ops = pantallas(cfg.features);
  const pon = (i: number, h: string) => { const l = [...tabs], j = l.indexOf(h); if (j >= 0) l[j] = l[i]; l[i] = h; up({ tabs: l }); };
  return <section className="card"><p className="sub">Hoy y Más son fijos. Las tres pestañas del centro se pueden elegir; el resto queda en Más.</p>
    <div className="txt">{["Izquierda", "Centro", "Derecha"].map((t, i) => <label key={t} className="lb">{t}<select value={tabs[i]} onChange={(e) => pon(i, e.target.value)}>{ops.map(([h, l]) => <option key={h} value={h}>{l}</option>)}</select></label>)}</div></section>;
}

/** La rutina de quien creó Ritmia, con sus ajustes. Lo anterior se guarda y vuelve al desactivarla. */
function Original({ cfg, up }: P) {
  const o = ORIGINAL, pasos = (r: "am" | "pm", l: Pair[]) => frase([...l, ...(o.routine[r]?.custom ?? [])].map(([k, t]) => (k === "thanks" ? o.thanksLabel : t)));
  const que: Pair[] = [["Hábitos", frase(o.habits.map(([, l]) => l))], ["Rutina de mañana", pasos("am", AM_STEPS)], ["Rutina de noche", pasos("pm", PM_STEPS)], ["Preguntas de cada noche", frase(o.questions.map(([, l]) => l))], ["Lo que se evita", frase(o.pepis.map(([, , l]) => l))],
    ["Horario", `De ${o.horas.am}:00 a ${o.horas.pm}:00, con ${o.objetivosDia} objetivos del día entre las ${o.goalsWindow[0]}:00 y las ${o.goalsWindow[1]}:00`], ["Entrenamiento", frase(o.gymDays.map((d) => DIAS[d][1]))], ["Idioma", `${o.lang.name}, nivel ${o.lang.nivel}`], ["Meta de la nota", `${o.meta} de 10`]];
  return <><div className="group"><Fila t="Usar la rutina del creador" s={cfg.previa ? "Activada. Al quitarla vuelve lo anterior" : "Sustituye los hábitos, rutinas y ajustes de esta lista"} on={!!cfg.previa} onChange={(on) => up(conOriginal(cfg, on))} /></div>
    <section className="card"><p className="sub">{cfg.previa ? "Se puede retocar en los demás apartados. Al desactivarla se recupera la configuración anterior y se pierden esos retoques." : "La configuración actual se guarda y vuelve al desactivarla."} Lo registrado no se borra, pero las notas anteriores se recalculan con los hábitos y preguntas que estén activos.</p></section>
    <div className="group">{que.map(([t, d]) => <div key={t} className="ar"><span className="ar-t"><b>{t}</b><span className="lb">{d}</span></span></div>)}</div></>;
}

type Apartado = { id: string; t: string; de: (c: AppConfig) => string; V: (p: P) => React.ReactNode };
const n = (x: number, uno: string, mas: string) => `${x} ${x === 1 ? uno : mas}`;
/** Todos los apartados, por grupos. `de` resume el valor actual en la lista, para no tener que entrar a mirarlo. */
const GRUPOS: [string, Apartado[]][] = [
  ["El día", [
    { id: "habitos", t: "Hábitos", de: (c) => frase(c.habits.map(([, l]) => l)), V: Habitos },
    { id: "horario", t: "Horario y entrenamiento", de: (c) => `De ${c.horas!.am}:00 a ${c.horas!.pm}:00, ${n(c.gymDays?.length ?? 0, "día de entrenamiento", "días de entrenamiento")}`, V: Horario },
    { id: "rutinas", t: "Rutinas", de: (c) => { const k = (r: "am" | "pm", l: Pair[]) => guiaDe(r, c.routine?.[r]?.guia)?.t ?? n(l.filter(([k]) => pasoActivo(c, r, k)).length + (c.routine?.[r]?.custom?.length ?? 0), "paso", "pasos"); return `Mañana: ${k("am", AM_STEPS)}. Noche: ${k("pm", PM_STEPS)}`; }, V: Rutinas },
    { id: "tiempo", t: "Tiempo de estudio y trabajo", de: (c) => (c.features?.horas === false ? "Desactivado" : `${duracion(c.tiempo!.reduce((a, b) => a + b, 0))} a la semana`), V: Tiempo },
    { id: "preguntas", t: "Preguntas de cada noche", de: (c) => n(c.questions.length, "pregunta", "preguntas"), V: Preguntas }]],
  ["Metas", [
    { id: "tentaciones", t: "Lo que se evita", de: (c) => frase(c.pepis.map(([, , l]) => l)) || "Nada por ahora", V: Tentaciones },
    { id: "meta", t: "Meta de la nota", de: (c) => `${c.meta} de 10`, V: Meta },
    { id: "idioma", t: "Idiomas", de: (c) => (c.features?.tutor !== false ? c.lang!.name.replace(/^./, (x) => x.toUpperCase()) : "Desactivado"), V: Idioma }]],
  ["La aplicación", [
    { id: "original", t: "Rutina del creador", de: (c) => (c.previa ? "Activada" : "La rutina y los ajustes con los que nació Ritmia"), V: Original },
    { id: "hoy", t: "Pantalla de Hoy y funciones", de: (c) => (c.partes ? PARTES.every(([k]) => k === "tarde" || c.partes!.includes(k)) ? "Todas las partes" : frase(c.partes.map((k) => PARTES.find(([x]) => x === k)![2])) : "Todas las partes"), V: Hoy },
    { id: "barra", t: "Barra inferior", de: (c) => frase((c.tabs ?? TABS_BASE).map((h) => pantallas().find(([x]) => x === h)![2])), V: Barra },
    { id: "coach", t: "Preguntas del Coach", de: (c) => `${Object.keys(c.ai?.perfil ?? {}).length} de ${CUESTIONARIO.length} respondidas`, V: Cuestionario },
    { id: "ia", t: "Trato y tono", de: (c) => `De ${c.trato === "tu" ? "tú" : "usted"}, ${c.ai?.tone}`, V: Ia }]],
];

function Personalizar() {
  const q = useSearchParams(), p = q.get("p"), g = q.get("g"), modo = g === "completo" || g === "al-dia" ? g : null, ap = GRUPOS.flatMap(([, l]) => l).find((x) => x.id === p);
  const [cfg, setCfg] = useState<AppConfig>(() => cleanConfig(C)), [st, setSt] = useState(""), pend = useRef<AppConfig | null>(null), t = useRef<ReturnType<typeof setTimeout>>(undefined), uid = useRef("");
  const falta = cfg.habits.length < MIN_HABITS;
  const guarda = useRef(async () => { clearTimeout(t.current); const c = pend.current; if (!c) return; pend.current = null;
    try { uid.current ||= (await session())?.id ?? ""; if (!uid.current) throw 0; await saveConfig(uid.current, c); if (!pend.current) setSt("Guardado"); } catch { pend.current ??= c; setSt("error"); } }).current;
  // Se guarda solo, medio segundo después del último cambio, y al salir de la pantalla o cerrar la app.
  const ult = useRef(cfg), up: Up = (x) => { const s = (ult.current = { ...ult.current, ...x }); if (x.trato) C.trato = x.trato; setCfg(s); clearTimeout(t.current);
    if (s.habits.length < MIN_HABITS) { pend.current = null; return; } pend.current = s; setSt("Guardando…"); t.current = setTimeout(guarda, 500); };
  // La sesión se pide al entrar: así, al salir, el cambio queda apuntado antes de que la pantalla siguiente lea la configuración.
  useEffect(() => { session().then((s) => { uid.current = s?.id ?? ""; }).catch(() => {}); addEventListener("pagehide", guarda); return () => { removeEventListener("pagehide", guarda); guarda(); }; }, [guarda]);
  // Abrir un apartado ya cuenta como verlo: deja de estar pendiente en el onboarding completo.
  useEffect(() => { scrollTo(0, 0); setSt(""); if (p && SETUP_STEPS.some((s) => s.id === p) && !cfg.setup?.done.includes(p)) up({ setup: veSetup(cfg, p, isoDate(new Date())) }); }, [p]); // eslint-disable-line
  // pushState y no <Link>: así los apartados se abren también sin conexión.
  const ve = (e: React.MouseEvent, h: string) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); history.pushState(null, "", h); };
  const atras = <Trazo d="M19 12H5M11 6l-6 6 6 6" />;
  const titulo = (id: string) => GRUPOS.flatMap(([, l]) => l).find((x) => x.id === id)!.t, setup = cleanSetup(cfg.setup), todos = pasosDe(cfg, "completo"), quedan = todos.filter((x) => !setup.done.includes(x)), hecho = !!setup.revisado;
  const guiado = hecho ? `/personalizar?p=${pasosDe(cfg, "al-dia")[0]}&g=al-dia` : `/personalizar?p=${quedan[0] ?? todos[0]}&g=completo`;
  if (!ap) return <main><header className="dh"><Link className="ib" href="/ajustes" aria-label="Volver a Ajustes">{atras}</Link><h1 className="hl" style={{ flex: 1 }}>Personalizar</h1></header>
    {falta && <p className="msg" role="alert">Los hábitos no se han guardado: son necesarios al menos {MIN_HABITS}.</p>}
    <div className="group"><a className="ar" href={guiado} onClick={(e) => ve(e, guiado)}><span className="ar-t"><b>{hecho ? "Puesta al día" : ud("Ritmia a su medida", "Ritmia a tu medida")}</b><span className="lb">{hecho ? `Repaso breve, en cualquier momento. Último: ${fromIso(setup.revisado!).toLocaleDateString("es-ES", { day: "numeric", month: "long" })}` : `Paso a paso, y se puede dejar a medias. ${todos.length - quedan.length} de ${todos.length} vistos`}</span></span><Trazo d="m9 5 7 7-7 7" /></a></div>
    {GRUPOS.map(([g, l]) => <div key={g} className="pz"><p className="lb">{g}</p><div className="group">{l.map((x) => <a key={x.id} className="ar" href={"/personalizar?p=" + x.id} onClick={(e) => ve(e, "/personalizar?p=" + x.id)}><span className="ar-t"><b>{x.t}</b><span className="lb pz-v">{x.de(cfg)}</span></span><Trazo d="m9 5 7 7-7 7" /></a>)}</div></div>)}</main>;
  const l = modo ? pasosDe(cfg, modo) : [], i = l.indexOf(ap.id), a = (id: string) => `/personalizar?p=${id}&g=${modo}`;
  return <main><header className="dh"><a className="ib" href="/personalizar" aria-label="Volver a Personalizar" onClick={(e) => ve(e, "/personalizar")}>{atras}</a><h1 className="hl" style={{ flex: 1 }}>{ap.t}</h1>
      <span className="lb" role="status">{falta || st === "error" ? "" : st}</span></header>
    {falta && <p className="msg" role="alert">Son necesarios al menos {MIN_HABITS} hábitos para guardar.</p>}
    {st === "error" && <p className="msg" role="alert">No se ha podido guardar. <button type="button" className="link" onClick={guarda}>Reintentar</button></p>}
    {i >= 0 && <p className="lb">Paso {i + 1} de {l.length}. {ud("Puede dejarlo aquí: lo cambiado ya está guardado.", "Puedes dejarlo aquí: lo cambiado ya está guardado.")}</p>}
    <ap.V cfg={cfg} up={up} />
    {i >= 0 && <div className="cq-f">{i > 0 ? <a className="b b-text" href={a(l[i - 1])} onClick={(e) => ve(e, a(l[i - 1]))}>Paso anterior</a> : <span />}
      {i < l.length - 1 ? <a className="b b-fill" href={a(l[i + 1])} onClick={(e) => ve(e, a(l[i + 1]))}>Seguir: {titulo(l[i + 1])}</a> : <Link className="b b-fill" href="/" onClick={() => up({ setup: { ...setup, revisado: isoDate(new Date()), pausa: undefined } })}>Terminar</Link>}</div>}</main>;
}
export default function Page() { return <Suspense><Personalizar /></Suspense>; }
