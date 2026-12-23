"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Cristal from "@midia/ui/components/Cristal";
import { MIN_HABITS } from "@midia/ui/components/HabitPicker";
import Objeto3D from "@midia/ui/components/Objeto3D";
import Partes from "@midia/ui/components/Partes";
import { loadCol, patchDoc } from "@midia/ui/lib/store";
import { BASE_CIENTIFICA, C, GRADOS, GUIAS, HABITOS, PARTE_DE, RETOS, TECNICAS, alternaTecnica, deSerie, idTecnica, isoDate, mondayOf, ponBase, ponGuia, ud, type AppConfig, type Grado, type Guia, type Reto, type Tecnica, type WGoal } from "@midia/core";
import { saveConfig, session } from "../../lib/account";

type Parte = "manana" | "tarde" | "noche" | "habitos" | "tecnicas" | "retos";
type Ficha = Guia | Tecnica | Reto;
type Aviso = { t: string; ir?: [string, string]; deshacer?: () => void };
const PARTES: [Parte, string, string][] = [["manana", "sol", "Mañana"], ["tarde", "ocaso", "Tarde"], ["noche", "luna", "Noche"], ["habitos", "diana", "Hábitos"], ["tecnicas", "cubos", "Técnicas"], ["retos", "puerta", "Retos"]];
const LISTA: Record<Parte, Ficha[]> = { manana: GUIAS.filter((g) => g.r === "am"), tarde: GUIAS.filter((g) => g.r === "md"), noche: GUIAS.filter((g) => g.r === "pm"), habitos: HABITOS, tecnicas: TECNICAS, retos: RETOS };
const INTRO: Record<Parte, () => string> = {
  manana: () => ud("Elija una rutina y sus pasos sustituirán a los de su mañana en Hoy. Solo cabe una; también puede no seguir ninguna.", "Elige una rutina y sus pasos sustituirán a los de tu mañana en Hoy. Solo cabe una; también puedes no seguir ninguna."),
  tarde: () => ud("Elija una rutina y Hoy tendrá también una Tarde. Solo cabe una; también puede no seguir ninguna.", "Elige una rutina y Hoy tendrá también una Tarde. Solo cabe una; también puedes no seguir ninguna."),
  noche: () => ud("Elija una rutina y sus pasos sustituirán a los de su noche en Hoy. Solo cabe una; también puede no seguir ninguna.", "Elige una rutina y sus pasos sustituirán a los de tu noche en Hoy. Solo cabe una; también puedes no seguir ninguna."),
  habitos: () => ud("Hábitos con respaldo de estudios o de especialistas. Puede añadirlos uno a uno o cambiar de una vez los que venían de serie.", "Hábitos con respaldo de estudios o de especialistas. Puedes añadirlos uno a uno o cambiar de una vez los que venían de serie."),
  tecnicas: () => "Se suman a los hábitos de cada día. No hay límite, aunque conviene empezar por una.",
  retos: () => "Se añaden a los objetivos disruptivos de esta semana, que admiten cinco.",
};
const MAX_RETOS = 5;

function Crecimiento() {
  const q = useSearchParams().get("p"), cur = PARTES.find(([k]) => k === q)?.[0] ?? "manana", mon = mondayOf(isoDate(new Date()));
  const [, pinta] = useState(0), [big, setBig] = useState<WGoal[] | null>(null), [ver, setVer] = useState<Ficha | null>(null), [av, setAv] = useState<Aviso | null>(null), [ir, setIr] = useState(0), [cambio, setCambio] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const avisa = (a: Aviso) => { clearTimeout(t.current); setAv(a); t.current = setTimeout(() => setAv(null), 9000); };
  const lee = () => loadCol("weeks").then((w): WGoal[] => w[mon]?.big ?? []);
  useEffect(() => { lee().then(setBig).catch(() => {}); return () => clearTimeout(t.current); }, []); // eslint-disable-line

  const guarda = async (x: Partial<AppConfig>, a: Aviso) => {
    try { const s = await session(); if (!s) throw 0; const p = saveConfig(s.id, { ...C, ...x }); pinta((n) => n + 1); avisa(a); await p; } catch { avisa({ t: "No se ha podido guardar. Compruebe la conexión." }); }
  };
  const activa = (f: Ficha) => ("r" in f ? C.routine?.[f.r]?.guia === f.id : "obj" in f ? !!big?.some((g) => g.text === f.obj) : C.habits.some(([k]) => k === idTecnica(f)));
  const guardaRetos = async (l: WGoal[], a: Aviso) => { const antes = big; setBig(l); avisa(a); try { await patchDoc("weeks", mon, ["big"], l); } catch { setBig(antes); avisa({ t: "No se ha podido guardar. Compruebe la conexión." }); } };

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
    if (on && C.habits.length <= MIN_HABITS) return avisa({ t: `Son necesarios al menos ${MIN_HABITS} hábitos. Añada otro antes de retirar este.`, ir: ["/personalizar?p=habitos", "Hábitos"] });
    const { habits, weights, habitIcons, habitMin, habitGoals } = C;
    return guarda(alternaTecnica(C, f), { t: on ? `«${f.t}» ya no está entre los hábitos. Lo registrado se conserva.` : `«${f.t}» ya es uno de los hábitos.`, ir: on ? undefined : ["/", "Ver"], deshacer: () => void guarda({ habits, weights, habitIcons, habitMin, habitGoals }, { t: "Se ha deshecho el cambio." }) });
  };
  const serie = deSerie(C), nuevos = HABITOS.filter((h) => BASE_CIENTIFICA.includes(h.id) && !activa(h));
  const cambia = () => { const { habits, weights, habitIcons, habitMin, habitGoals } = C; setCambio(false);
    void guarda(ponBase(C), { t: "Los hábitos nuevos ya están en Hoy. Lo registrado se conserva.", ir: ["/", "Ver"], deshacer: () => void guarda({ habits, weights, habitIcons, habitMin, habitGoals }, { t: "Se ha deshecho el cambio." }) }); };
  const n = (k: Parte) => LISTA[k].filter(activa).length, nivel = (k: Parte) => ("pasos" in LISTA[k][0] ? n(k) : Math.min(1, n(k) / 3));
  const espera = (f: Ficha) => "obj" in f && !big;

  return <main><h1 className="hl">Crecimiento</h1>
    <Partes label="Apartados de Crecimiento" cur={cur} partes={PARTES.map(([k, o, l]) => [k, o, l, nivel(k), "/crecimiento?p=" + k] as const)} onVe={(k) => setIr(Math.sign(PARTES.findIndex(([x]) => x === k) - PARTES.findIndex(([x]) => x === cur)))} />
    <div className="parte"><div key={cur} style={{ ["--ir" as string]: ir }}>
      <p className="bd cr-i">{INTRO[cur]()}</p>
      {cur === "habitos" && serie.length > 0 && <button type="button" className="b b-fill cr-s" aria-haspopup="dialog" onClick={() => setCambio(true)}>Sustituir los hábitos de serie</button>}
      {([1, 2, 3] as Grado[]).map((g) => { const l = LISTA[cur].filter((f) => f.g === g), [o, nombre, criterio] = GRADOS[g]; return l.length > 0 && <section key={g} aria-labelledby={"cr-" + g}>
        <div className="cr-g"><Objeto3D kind={o} level={g / 3} size={64} /><div><h2 className="ti" id={"cr-" + g}>{nombre}</h2><p className="lb">{criterio}</p></div></div>
        <ul className="hgrid cr">{l.map((f) => { const on = activa(f); return <li key={f.id} className={"hcell" + (on ? " on" : "")}>
          <button type="button" role="switch" aria-checked={on} aria-label={`${f.t}, ${f.de}`} className="hobj" disabled={espera(f)} onClick={() => toca(f)}>
            <Objeto3D kind={f.o} level={on ? 1 : 0.22} size={92} inv={on} /><span><b>{f.t}</b><small>{f.de}</small><small>{f.dura}</small></span></button>
          <span className={"sw" + (on ? " on" : "")} style={{ ["--p" as string]: on ? 1 : 0 }} aria-hidden><i /></span>
          <button type="button" className="b b-text cr-v" aria-haspopup="dialog" aria-label={`${"pasos" in f ? "Ver los pasos" : "En qué consiste"}: ${f.t}`} onClick={() => setVer(f)}>{"pasos" in f ? "Ver los pasos" : "En qué consiste"}</button></li>; })}</ul></section>; })}
      <p className="lb cr-f">El grado y las duraciones orientativas los asigna Ritmia. Cada ficha enlaza la fuente en la que se basa; las personas citadas no participan en la aplicación ni la recomiendan.</p>
    </div></div>
    {ver && <Cristal key={ver.id} label={ver.t} onClose={() => setVer(null)}>
      <div className="cr-h"><Objeto3D kind={ver.o} level={activa(ver) ? 1 : 0.35} size={104} /><div><h2 className="hl">{ver.t}</h2><p className="lb">{ver.de}</p><p className="lb">{GRADOS[ver.g][1]} · {ver.dura}</p></div></div>
      <p className="bd">{ver.que}</p>
      {"pasos" in ver && <ol className="cr-p">{ver.pasos.map((s) => <li key={s.id}><Objeto3D kind={s.o} level={0.6} size={44} /><span><b>{s.t}</b><span className="lb">{s.d}</span></span></li>)}</ol>}
      {"obj" in ver && <p className="lb">Objetivo que se añade: «{ver.obj}».</p>}
      {ver.aviso && <p className="cr-a">{ver.aviso}</p>}
      <p className="lb">Fuente: <a href={ver.fuente[1]} target="_blank" rel="noopener noreferrer">{ver.fuente[0]}</a></p>
      <button type="button" className="b b-fill" disabled={espera(ver)} onClick={() => { const f = ver; setVer(null); void toca(f); }}>{activa(ver) ? "Retirar" : "r" in ver ? "Seguir esta rutina" : "obj" in ver ? "Añadir a esta semana" : "Añadir a mis hábitos"}</button>
    </Cristal>}
    {cambio && <Cristal label="Sustituir los hábitos de serie" onClose={() => setCambio(false)}>
      <h2 className="hl">Sustituir los hábitos de serie</h2>
      <p className="bd"><b>Se retiran:</b> {serie.map(([, l]) => l).join(", ")}.</p>
      {nuevos.length > 0 && <><p className="bd"><b>Se añaden:</b></p><ul className="cr-p">{nuevos.map((h) => <li key={h.id}><Objeto3D kind={h.o} level={1} size={44} /><span><b>{h.t}</b><span className="lb">{h.de}</span></span></li>)}</ul></>}
      <p className="lb">Los hábitos de creación propia y los ya elegidos aquí se quedan. Lo registrado no se borra, pero las notas de los días anteriores se recalculan con los hábitos nuevos.</p>
      <button type="button" className="b b-fill" onClick={cambia}>Sustituir</button>
    </Cristal>}
    <div role="status">{av && <div className="cr-t cristal"><p>{av.t}</p>{av.deshacer && <button type="button" className="link" onClick={av.deshacer}>Deshacer</button>}{av.ir && <Link className="link" href={av.ir[0]}>{av.ir[1]}</Link>}</div>}</div>
  </main>;
}
export default function Page() { return <Suspense><Crecimiento /></Suspense>; }
