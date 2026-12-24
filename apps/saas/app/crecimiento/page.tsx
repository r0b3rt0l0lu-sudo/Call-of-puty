"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Cristal from "@midia/ui/components/Cristal";
import { CrearHabito, MIN_HABITS } from "@midia/ui/components/HabitPicker";
import Objeto3D from "@midia/ui/components/Objeto3D";
import Partes, { irA } from "@midia/ui/components/Partes";
import { Fila, Volver, irA as abre } from "@midia/ui/components/Camino";
import { loadCol, patchDoc } from "@midia/ui/lib/store";
import { enLight, BASICOS, C, ESENCIAL, OBJETIVOS, GRADOS, GUIAS, HABITOS, PARTE_DE, RETOS, TECNICAS, alternaTecnica, delGrupo, deSerie, idTecnica, igualesDe, isoDate, mondayOf, ponGrupo, ponGuia, quitaGrupo, ud, type AppConfig, type Objetivo, type Grado, type Guia, type Reto, type Tecnica, type WGoal } from "@midia/core";
import { saveConfig, session } from "../../lib/account";

type Parte = "guia" | "manana" | "tarde" | "noche" | "habitos" | "tecnicas" | "retos";
type Ficha = Guia | Tecnica | Reto;
type Aviso = { t: string; ir?: [string, string]; deshacer?: () => void };
const PARTES: [Parte, string, string][] = [["guia", "brujula", "Guía"], ["manana", "sol", "Mañana"], ["tarde", "ocaso", "Tarde"], ["noche", "luna", "Noche"], ["habitos", "diana", "Hábitos"], ["tecnicas", "cubos", "Técnicas"], ["retos", "puerta", "Retos"]];
const LISTA: Record<Parte, Ficha[]> = { guia: [], manana: GUIAS.filter((g) => g.r === "am"), tarde: GUIAS.filter((g) => g.r === "md"), noche: GUIAS.filter((g) => g.r === "pm"), habitos: HABITOS, tecnicas: TECNICAS, retos: RETOS };
const INTRO: Record<Parte, () => string> = {
  guia: () => ud("¿Qué quiere mejorar? Elija un objetivo y verá un grupo de hábitos ya preparado, que se activa de una vez.", "¿Qué quieres mejorar? Elige un objetivo y verás un grupo de hábitos ya preparado, que se activa de una vez."),
  manana: () => ud("Elija una rutina y sus pasos sustituirán a los de su mañana en Hoy. Solo cabe una; también puede no seguir ninguna.", "Elige una rutina y sus pasos sustituirán a los de tu mañana en Hoy. Solo cabe una; también puedes no seguir ninguna."),
  tarde: () => ud("Elija una rutina y Hoy tendrá también una Tarde. Solo cabe una; también puede no seguir ninguna.", "Elige una rutina y Hoy tendrá también una Tarde. Solo cabe una; también puedes no seguir ninguna."),
  noche: () => ud("Elija una rutina y sus pasos sustituirán a los de su noche en Hoy. Solo cabe una; también puede no seguir ninguna.", "Elige una rutina y sus pasos sustituirán a los de tu noche en Hoy. Solo cabe una; también puedes no seguir ninguna."),
  habitos: () => "Todos los hábitos se eligen aquí: con respaldo de estudios, sencillos o de creación propia. En la Guía hay grupos ya preparados.",
  tecnicas: () => "Se suman a los hábitos de cada día. No hay límite, aunque conviene empezar por una.",
  retos: () => "Se añaden a los objetivos disruptivos de esta semana, que admiten cinco.",
};
const MAX_RETOS = 5, TODO: [string, Ficha[]][] = [["Rutinas de mañana", LISTA.manana], ["Rutinas de tarde", LISTA.tarde], ["Rutinas de noche", LISTA.noche], ["Hábitos", HABITOS], ["Técnicas", TECNICAS], ["Retos", RETOS]];

/** Disposición sencilla: se entra por un objetivo. Quien prefiera verlo todo tiene estas cuatro listas al final de la portada; las rutinas comparten una, con un selector de momento. */
const LISTAS: [Parte, string, string, string][] = [["manana", "sol", "Rutinas", "Pasos para la mañana, la tarde o la noche"], ["habitos", "diana", "Hábitos", "Lo que se repite cada día"], ["tecnicas", "cubos", "Técnicas", "Métodos breves para calmarse o concentrarse"], ["retos", "puerta", "Retos", "Metas para esta semana"]];
const MOMENTOS: [Parte, string][] = [["manana", "Mañana"], ["tarde", "Tarde"], ["noche", "Noche"]], esRutina = (k: Parte) => MOMENTOS.some(([x]) => x === k);
const BREVE: Partial<Record<Parte, string>> = { habitos: "Los que se activen aparecen en Hoy.", tecnicas: "Se suman a los hábitos de cada día. No hay límite, aunque conviene empezar por una.", retos: "Se añaden a los objetivos disruptivos de esta semana, que admiten cinco." };
/** `abierto` solo decide cómo empieza: activar o retirar algo de dentro no lo pliega. */
function Pliegue({ abierto, children }: { abierto: boolean; children: React.ReactNode }) { const [ini] = useState(abierto); return <details className="mas" open={ini}>{children}</details>; }

function Crecimiento() {
  const u = useSearchParams(), q = u.get("p"), cur = PARTES.find(([k]) => k === q)?.[0] ?? "guia", fn = cur === "guia" ? [ESENCIAL, ...OBJETIVOS].find((f) => f.id === u.get("r")) : undefined, mon = mondayOf(isoDate(new Date()));
  const [, pinta] = useState(0), [big, setBig] = useState<WGoal[] | null>(null), [ver, setVer] = useState<Ficha | null>(null), [av, setAv] = useState<Aviso | null>(null), [ir, setIr] = useState(0), [cambio, setCambio] = useState<Objetivo | null>(null), [fil, setFil] = useState("");
  // En la sencilla, la portada queda a la izquierda; los objetivos y las listas, a la derecha
  const L = enLight(), sitio = fn ? 9 : PARTES.findIndex(([k]) => k === cur), [ult, setUlt] = useState({ sitio, ir: 0 }); if (ult.sitio !== sitio) setUlt({ sitio, ir: Math.sign(sitio - ult.sitio) });
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const avisa = (a: Aviso) => { clearTimeout(t.current); setAv(a); t.current = setTimeout(() => setAv(null), 9000); };
  const lee = () => loadCol("weeks").then((w): WGoal[] => w[mon]?.big ?? []);
  useEffect(() => { lee().then(setBig).catch(() => {}); return () => clearTimeout(t.current); }, []); // eslint-disable-line

  const guarda = async (x: Partial<AppConfig>, a: Aviso) => {
    try { const s = await session(); if (!s) throw 0; const p = saveConfig(s.id, { ...C, ...x }); pinta((n) => n + 1); avisa(a); await p; } catch { avisa({ t: "No se ha podido guardar. Compruebe la conexión." }); }
  };
  const activa = (f: Ficha) => ("r" in f ? C.routine?.[f.r]?.guia === f.id : "obj" in f ? !!big?.some((g) => g.text === f.obj) : C.habits.some(([k]) => k === idTecnica(f)));
  const guardaRetos = async (l: WGoal[], a: Aviso) => { const antes = big; setBig(l); avisa(a); try { await patchDoc("weeks", mon, ["big"], l); } catch { setBig(antes); avisa({ t: "No se ha podido guardar. Compruebe la conexión." }); } };

  const guardaHabitos = (x: Partial<AppConfig>, a: Aviso) => { const { habits, weights, habitIcons, habitMin, habitGoals } = C; return guarda(x, { ...a, deshacer: () => void guarda({ habits, weights, habitIcons, habitMin, habitGoals }, { t: "Se ha deshecho el cambio." }) }); };
  const pocos = () => avisa({ t: `Son necesarios al menos ${MIN_HABITS} hábitos. ${ud("Añada", "Añade")} otros antes de retirar.` });
  const tiene = (id: string) => C.habits.some(([k]) => k === id);
  const suma = (id: string, l: string, o: string) => { navigator.vibrate?.(12); return guardaHabitos({ habits: [...C.habits, [id, l]], weights: { ...C.weights, [id]: 2 }, habitIcons: { ...C.habitIcons, [id]: o } }, { t: `«${l}» ya es uno de los hábitos.`, ir: ["/", "Ver"] }); };
  const basico = (id: string, l: string, o: string) => !tiene(id) ? void suma(id, l, o) : C.habits.length <= MIN_HABITS ? pocos() : void guardaHabitos({ habits: C.habits.filter(([k]) => k !== id) }, { t: `«${l}» ya no está entre los hábitos. Lo registrado se conserva.` });
  const toca = async (f: Ficha) => {
    const on = activa(f); if (!on) navigator.vibrate?.(12);
    if ("r" in f) {
      const { routine, partes } = C, otra = GUIAS.find((g) => g.r === f.r && g.id === routine?.[f.r]?.guia), deshacer = () => void guarda({ routine, partes }, { t: "Se ha deshecho el cambio." });
      return guarda(ponGuia(C, f.r, on ? undefined : f.id), on ? { t: f.r === "md" ? `«${f.t}» retirada. Hoy vuelve a no tener Tarde.` : `«${f.t}» retirada. Vuelven los pasos anteriores.`, deshacer } : { t: otra ? `«${f.t}» sustituye a «${otra.t}».` : `«${f.t}» ya está en Hoy.`, ir: ["/?p=" + PARTE_DE[f.r], "Ver"], deshacer });
    }
    if ("obj" in f) {
      const l = await lee().catch(() => null); if (!l) return avisa({ t: "No se han podido leer los objetivos de esta semana." }); // se relee: Semana puede haberlos cambiado en otra pestaña
      const esta = l.some((g) => g.text === f.obj);
      if (!esta && l.length >= MAX_RETOS) { setBig(l); return avisa({ t: `Ya hay ${MAX_RETOS} objetivos disruptivos esta semana. Es necesario quitar uno para añadir otro.`, ir: ["/semana", "Ver"] }); }
      return guardaRetos(esta ? l.filter((g) => g.text !== f.obj) : [...l, { text: f.obj, done: false }], { t: esta ? `«${f.t}» retirado de esta semana.` : `«${f.t}» añadido a los objetivos disruptivos.`, ir: esta ? undefined : ["/semana", "Ver"], deshacer: () => void guardaRetos(l, { t: "Se ha deshecho el cambio." }) });
    }
    const antes = on ? [] : igualesDe(C, f).map(([, l]) => l), x = alternaTecnica(C, f);
    if (x.habits!.length < Math.min(MIN_HABITS, C.habits.length)) return pocos();
    return guardaHabitos(x, { t: on ? `«${f.t}» ya no está entre los hábitos. Lo registrado se conserva.` : antes.length ? `«${f.t}» sustituye a «${antes.join("» y «")}», que pedía lo mismo.` : `«${f.t}» ya es uno de los hábitos.`, ir: on ? undefined : ["/", "Ver"] });
  };
  const serie = deSerie(C), entero = (f: Objetivo) => delGrupo(f).every(activa);
  const cambiaGrupo = (x: Partial<AppConfig>, a: Aviso) => { setCambio(null); return guardaHabitos(x, a); };
  const pon = (f: Objetivo, sustituye = false) => { navigator.vibrate?.(12); void cambiaGrupo(ponGrupo(C, f, sustituye), { t: `Los hábitos de «${f.t}» ya están en Hoy.`, ir: ["/", "Ver"] }); };
  const quita = (f: Objetivo) => { const x = quitaGrupo(C, f);
    if (x.habits!.length < MIN_HABITS) return pocos();
    void cambiaGrupo(x, { t: `Grupo «${f.t}» retirado. Lo registrado se conserva.` }); };
  const n = (k: Parte) => LISTA[k].filter(activa).length, llenos = (f: Objetivo) => delGrupo(f).filter(activa).length / f.grupo.length, nivel = (k: Parte) => (k === "guia" ? Math.max(...[ESENCIAL, ...OBJETIVOS].map(llenos)) : "pasos" in LISTA[k][0] ? n(k) : Math.min(1, n(k) / 3));
  const espera = (f: Ficha) => "obj" in f && !big;
  const celda = (f: Ficha) => { const on = activa(f), ve = "pasos" in f ? "Ver los pasos" : "En qué consiste"; return <li key={f.id} className={"hcell" + (on ? " on" : "")}>
    <button type="button" role="switch" aria-checked={on} aria-label={`${f.t}, ${f.de}`} className="hobj" disabled={espera(f)} onClick={() => toca(f)}>
      <Objeto3D kind={f.o} level={on ? 1 : 0.22} size={92} inv={on} /><span><b>{f.t}</b>{!L && <small>{f.de}</small>}<small>{!L && fn ? `${GRADOS[f.g][1]} · ` : ""}{f.dura}</small></span></button>
    <span className={"sw" + (on ? " on" : "")} style={{ ["--p" as string]: on ? 1 : 0 }} aria-hidden><i /></span>
    <button type="button" className="b b-text cr-v" aria-haspopup="dialog" aria-label={`${ve}: ${f.t}`} onClick={() => setVer(f)}>{ve}</button></li>; };
  const objetivo = (f: Objetivo) => { const on = entero(f), url = "/crecimiento?p=guia&r=" + f.id; return <li key={f.id} className={"hcell" + (on ? " on" : "")}>
    <a href={url} className="hobj" onClick={(e) => { if (L) abre(e, url); else if (irA(e, url)) { setIr(1); scrollTo(0, 0); } }}><Objeto3D kind={f.o} level={0.22 + llenos(f) * 0.78} size={92} inv={on} /><span><b>{f.t}</b><small>{f === ESENCIAL && "Para empezar sin tener que elegir. "}{on ? "Grupo activado" : `Grupo de ${f.grupo.length} hábitos`}</small></span></a></li>; };
  const usadas = OBJETIVOS.filter((x) => LISTA[cur].some((f) => x.ids.includes(f.id))), filtro = usadas.find((x) => x.id === fil), lista = filtro ? LISTA[cur].filter((f) => filtro.ids.includes(f.id)) : LISTA[cur];

  const hojas = <>
    {ver && <Cristal key={ver.id} label={ver.t} onClose={() => setVer(null)}>
      <div className="cr-h"><Objeto3D kind={ver.o} level={activa(ver) ? 1 : 0.35} size={104} /><div><h2 className="hl">{ver.t}</h2><p className="lb">{ver.de}</p><p className="lb">{GRADOS[ver.g][1]} · {ver.dura}</p></div></div>
      <p className="bd">{ver.que}</p>
      {"pasos" in ver && <ol className="cr-p">{ver.pasos.map((s) => <li key={s.id}><Objeto3D kind={s.o} level={0.6} size={44} /><span><b>{s.t}</b><span className="lb">{s.d}</span></span></li>)}</ol>}
      {"obj" in ver && <p className="lb">Objetivo que se añade: «{ver.obj}».</p>}
      {ver.aviso && <p className="cr-a">{ver.aviso}</p>}
      <p className="lb">Fuente: <a href={ver.fuente[1]} target="_blank" rel="noopener noreferrer">{ver.fuente[0]}</a></p>
      <button type="button" className="b b-fill" disabled={espera(ver)} onClick={() => { const f = ver; setVer(null); void toca(f); }}>{activa(ver) ? "Retirar" : "r" in ver ? "Seguir esta rutina" : "obj" in ver ? "Añadir a esta semana" : "Añadir a mis hábitos"}</button>
    </Cristal>}
    {cambio && <Cristal label={cambio.t} onClose={() => setCambio(null)}>
      <h2 className="hl">{cambio.t}</h2>
      <ul className="cr-p">{delGrupo(cambio).map((h) => <li key={h.id}><Objeto3D kind={h.o} level={1} size={44} /><span><b>{h.t}</b><span className="lb">{h.dura}</span></span></li>)}</ul>
      <p className="bd"><b>{ud("Ya tiene de serie:", "Ya tienes de serie:")}</b> {serie.map(([, l]) => l).join(", ")}.</p>
      <p className="lb">Si se sustituyen, los de creación propia se quedan y lo registrado no se borra. Al cambiar los hábitos, las notas de los días anteriores se recalculan.</p>
      <button type="button" className="b b-fill" onClick={() => pon(cambio)}>Añadir a los que ya hay</button>
      <button type="button" className="b b-tonal" onClick={() => pon(cambio, true)}>Sustituir los de serie</button>
    </Cristal>}
    <div role="status">{av && <div className="cr-t cristal"><p>{av.t}</p>{av.deshacer && <button type="button" className="link" onClick={av.deshacer}>Deshacer</button>}{av.ir && <Link className="link" href={av.ir[0]}>{av.ir[1]}</Link>}</div>}</div>
  </>;
  const activos = (k: Parte) => (esRutina(k) ? MOMENTOS.reduce((a, [m]) => a + n(m), 0) : k === "habitos" ? C.habits.length : n(k)), vuelve = (e: React.MouseEvent) => void abre(e, "/crecimiento");
  const titulo = fn ? fn.t : esRutina(cur) ? "Rutinas" : LISTAS.find(([k]) => k === cur)?.[2] ?? "Crecimiento";

  if (L) return <main><div className="parte"><div key={cur + (fn?.id ?? "")} style={{ ["--ir" as string]: ult.ir }}>
      <header className="dh">{(fn || cur !== "guia") && <Volver href="/crecimiento" a="Crecimiento" onClick={vuelve} />}<div className="dh-t"><h1 className="hl">{titulo}</h1></div></header>
      {fn ? <>
        <div className="cr-g cr-u"><Objeto3D kind={fn.o} level={0.3 + llenos(fn) * 0.7} size={96} /><p className="bd">{fn.que}</p></div>
        <section aria-label="Grupo de hábitos"><button type="button" className={"b cr-s " + (entero(fn) ? "b-tonal" : "b-fill")} aria-haspopup={!entero(fn) && serie.length > 0 ? "dialog" : undefined} onClick={() => (entero(fn) ? quita(fn) : serie.length ? setCambio(fn) : pon(fn))}>{entero(fn) ? "Retirar el grupo" : llenos(fn) ? "Activar los que faltan" : `Activar los ${fn.grupo.length} hábitos`}</button><ul className="hgrid cr">{delGrupo(fn).map(celda)}</ul></section>
        {(() => { const mas = TODO.map(([t, l]) => [t, l.filter((f) => fn.ids.includes(f.id) && !fn.grupo.includes(f.id))] as const).filter(([, l]) => l.length > 0); return mas.length > 0 && <><h2 className="ti cr-t2">También puede ayudar</h2>{mas.map(([t, l]) => <details key={t} className="mas"><summary>{t}, {l.length}</summary><ul className="hgrid cr">{l.map(celda)}</ul></details>)}</>; })()}
      </> : cur === "guia" ? <>
        <h2 className="ti cr-q">{ud("¿Qué le gustaría mejorar?", "¿Qué te gustaría mejorar?")}</h2><p className="bd cr-i">{ud("Elija un objetivo y active sus hábitos de una vez.", "Elige un objetivo y activa sus hábitos de una vez.")}</p>
        <ul className="hgrid cr-o cr-e">{objetivo(ESENCIAL)}</ul><ul className="hgrid cr-o cr-ob">{OBJETIVOS.map(objetivo)}</ul>
        <h2 className="ti ya-r">Ver todo</h2>
        <div className="group">{LISTAS.map(([k, o, l, d]) => { const url = "/crecimiento?p=" + k, x = activos(k); return <Fila key={k} href={url} o={o} lv={x ? 1 : .12} t={l} d={x ? `${d}. ${x} ${esRutina(k) || k === "tecnicas" ? (x === 1 ? "activa" : "activas") : x === 1 ? "activo" : "activos"}` : d} onClick={(e) => abre(e, url)} />; })}</div>
      </> : <>
        {esRutina(cur) && <div className="ar-s cr-m" role="group" aria-label="Momento del día">{MOMENTOS.map(([k, l]) => <button key={k} type="button" aria-pressed={k === cur} onClick={(e) => abre(e, "/crecimiento?p=" + k)}>{l}</button>)}</div>}
        <p className="bd cr-i">{BREVE[cur] ?? ud("Elija una y aparecerá en Hoy, paso a paso.", "Elige una y aparecerá en Hoy, paso a paso.")}</p>
        {cur === "habitos" && <Pliegue abierto><summary><span className="cr-g"><Objeto3D kind="diana" level={0.2} size={64} /><span><b className="ti">Sencillos</b><span className="lb">Los de siempre, sin una fuente detrás.</span></span></span></summary>
          <ul className="hgrid cr">{BASICOS.filter(([, id]) => id !== "idioma" || C.features?.tutor !== false || tiene(id)).map(([o, id, l]) => { const on = tiene(id); return <li key={id} className={"hcell" + (on ? " on" : "")}><button type="button" role="switch" aria-checked={on} aria-label={l} className="hobj" onClick={() => basico(id, l, o)}><Objeto3D kind={o} level={on ? 1 : 0.22} size={92} inv={on} /><span><b>{l}</b></span></button><span className={"sw" + (on ? " on" : "")} style={{ ["--p" as string]: on ? 1 : 0 }} aria-hidden><i /></span></li>; })}</ul></Pliegue>}
        {([1, 2, 3] as Grado[]).map((g) => { const l = LISTA[cur].filter((f) => f.g === g), [o, nombre, criterio] = GRADOS[g]; return l.length > 0 && <Pliegue key={g} abierto={(g === 1 && cur !== "habitos") || l.some(activa)}>
          <summary><span className="cr-g"><Objeto3D kind={o} level={g / 3} size={64} /><span><b className="ti">{nombre}</b><span className="lb">{criterio}</span></span></span></summary>
          <ul className="hgrid cr">{l.map(celda)}</ul></Pliegue>; })}
        {cur === "habitos" && <section aria-labelledby="cr-n"><h2 className="ti cr-t2" id="cr-n">Crear un hábito propio</h2><CrearHabito onCrea={suma} /></section>}
        {["habitos", "tecnicas"].includes(cur) && <p><Link className="b b-tonal cr-s" href="/personalizar?p=habitos">Ordenar y ajustar mis hábitos</Link></p>}
      </>}
      {(fn || cur !== "guia") && <p className="lb cr-f">El grado y las duraciones orientativas los asigna Ritmia. Cada ficha enlaza la fuente en la que se basa; las personas citadas no participan en la aplicación ni la recomiendan.</p>}
    </div></div>
    {hojas}</main>;

  return <main><h1 className="hl">Crecimiento</h1>
    <Partes label="Apartados de Crecimiento" cur={cur} partes={PARTES.map(([k, o, l]) => [k, o, l, nivel(k), "/crecimiento?p=" + k] as const)} onVe={(k) => { setFil(""); setIr(Math.sign(PARTES.findIndex(([x]) => x === k) - PARTES.findIndex(([x]) => x === cur))); }} />
    <div className="parte"><div key={cur + (fn?.id ?? "")} style={{ ["--ir" as string]: ir }}>
      {fn ? <>
        <p><a className="b b-text cr-b" href="/crecimiento?p=guia" onClick={(e) => { if (irA(e, "/crecimiento?p=guia")) setIr(-1); }}>‹ Todos los objetivos</a></p>
        <div className="cr-g"><Objeto3D kind={fn.o} level={0.3 + llenos(fn) * 0.7} size={84} /><div><h2 className="hl">{fn.t}</h2><p className="lb">{fn.que}</p></div></div>
        <section aria-label="Grupo de hábitos"><button type="button" className={"b cr-s " + (entero(fn) ? "b-tonal" : "b-fill")} aria-haspopup={!entero(fn) && serie.length > 0 ? "dialog" : undefined} onClick={() => (entero(fn) ? quita(fn) : serie.length ? setCambio(fn) : pon(fn))}>{entero(fn) ? "Retirar el grupo" : llenos(fn) ? "Activar los que faltan" : `Activar los ${fn.grupo.length} hábitos`}</button><ul className="hgrid cr">{delGrupo(fn).map(celda)}</ul></section>
        {TODO.map(([t, l]) => { const x = l.filter((f) => fn.ids.includes(f.id) && !fn.grupo.includes(f.id)); return x.length > 0 && <section key={t}><h2 className="ti cr-t2">{t}</h2><ul className="hgrid cr">{x.map(celda)}</ul></section>; })}
      </> : <>
      <p className="bd cr-i">{INTRO[cur]()}</p>
      {cur === "guia" ? <><ul className="hgrid cr-o cr-e">{objetivo(ESENCIAL)}</ul><h2 className="ti cr-t2">Por objetivo</h2><ul className="hgrid cr-o">{OBJETIVOS.map(objetivo)}</ul></> : <>
      <div className="cr-c" role="group" aria-label="Filtrar por objetivo">{[["", "Todo"] as const, ...usadas.map((x) => [x.id, x.corto] as const)].map(([k, l]) => <button key={k} type="button" aria-pressed={(filtro?.id ?? "") === k} onClick={() => setFil(k)}>{l}</button>)}</div>
      {([1, 2, 3] as Grado[]).map((g) => { const l = lista.filter((f) => f.g === g), [o, nombre, criterio] = GRADOS[g]; return l.length > 0 && <section key={g} aria-labelledby={"cr-" + g}>
        <div className="cr-g"><Objeto3D kind={o} level={g / 3} size={64} /><div><h2 className="ti" id={"cr-" + g}>{nombre}</h2><p className="lb">{criterio}</p></div></div>
        <ul className="hgrid cr">{l.map(celda)}</ul></section>; })}
      {cur === "habitos" && !filtro && <><section aria-labelledby="cr-b"><h2 className="ti cr-t2" id="cr-b">Hábitos sencillos</h2><p className="lb">Para llevar la cuenta, sin una fuente detrás.</p>
        <ul className="hgrid cr">{BASICOS.filter(([, id]) => id !== "idioma" || C.features?.tutor !== false || tiene(id)).map(([o, id, l]) => { const on = tiene(id); return <li key={id} className={"hcell" + (on ? " on" : "")}><button type="button" role="switch" aria-checked={on} aria-label={l} className="hobj" onClick={() => basico(id, l, o)}><Objeto3D kind={o} level={on ? 1 : 0.22} size={92} inv={on} /><span><b>{l}</b></span></button><span className={"sw" + (on ? " on" : "")} style={{ ["--p" as string]: on ? 1 : 0 }} aria-hidden><i /></span></li>; })}</ul></section>
        <section aria-labelledby="cr-n"><h2 className="ti cr-t2" id="cr-n">Crear un hábito propio</h2><CrearHabito onCrea={suma} /></section></>}</>}</>}
      {["habitos", "tecnicas"].includes(cur) && <p><Link className="b b-tonal cr-s" href="/personalizar?p=habitos">Ordenar y ajustar mis hábitos</Link></p>}
      <p className="lb cr-f">El grado y las duraciones orientativas los asigna Ritmia. Cada ficha enlaza la fuente en la que se basa; las personas citadas no participan en la aplicación ni la recomiendan.</p>
    </div></div>
    {hojas}
  </main>;
}
export default function Page() { return <Suspense><Crecimiento /></Suspense>; }
