"use client";
import { useState } from "react";
import { C, adaptaRutina, completa, fromIso, habitosQueFaltan, importExport, ud, type Imported } from "@midia/core";
import Cristal from "./Cristal";
import Interruptor from "./Interruptor";
import { loadCol, putDoc } from "../lib/store";

type Copia = { data: Imported; avisos: string[]; faltan: [string, string][]; mios: Record<string, Record<string, any>>; coinciden: number };
/** El aviso sale bajo la fila, que suele quedar detrás de la barra: se lleva al centro. */
const aLaVista = (p: HTMLElement | null) => { p?.scrollIntoView({ block: "center" }); };
const NOMBRE: Record<string, [string, string]> = { days: ["día", "días"], weeks: ["semana", "semanas"], exams: ["examen", "exámenes"], sessions: ["día con sesiones de estudio", "días con sesiones de estudio"], commweek: ["semana de comunicación", "semanas de comunicación"] };
/** Trae una copia en JSON: la de Ritmia o la de la rutina anterior. Antes de guardar nada enseña qué trae y qué pasa con lo que ya existe. */
export default function Importar({ children, anade }: { children: React.ReactNode; /** Añade hábitos a los de la persona; sin él, no se ofrecen. */ anade?: (l: [string, string][]) => Promise<void> }) {
  const [c, setC] = useState<Copia>(), [msg, setMsg] = useState<string[]>([]), [mal, setMal] = useState(""), [con, setCon] = useState(true), [sustituye, setSustituye] = useState(false), [n, setN] = useState(-1);
  const lee = async (f: File) => { setMsg([]); setMal(""); setN(-1); setSustituye(false); setCon(true); try {
    let raw: any; try { raw = JSON.parse((await f.text()).replace(/^\uFEFF/, "")); } catch { throw new Error("El archivo no es un JSON válido o está incompleto."); }
    const r = importExport(raw), ids = C.habits.map(([k]) => k), data = adaptaRutina(r.data, { habits: ids, questions: C.questions.map(([k]) => k), pepis: C.pepis.map(([k]) => k) });
    const mios = Object.fromEntries(await Promise.all(Object.keys(data).map(async (k) => [k, await loadCol(k)] as const)));
    const suyos = (Array.isArray(raw.perfil?.habits) ? raw.perfil.habits : []).filter((x: any) => typeof x?.[0] === "string" && typeof x?.[1] === "string");
    setC({ data, avisos: r.warnings, faltan: anade ? habitosQueFaltan(data, ids, suyos) : [], mios, coinciden: Object.entries(data).reduce((a, [k, d]) => a + Object.keys(d as object).filter((id) => mios[k][id]).length, 0) });
  } catch (e) { setMal((e as Error).message); } };
  const total = c ? Object.values(c.data).reduce((a, d) => a + Object.keys(d as object).length, 0) : 0;
  const guarda = async () => { if (!c) return; setMal(""); setN(0); try {
    const l = Object.entries(c.data).flatMap(([k, d]) => Object.entries(d as object).map(([id, doc]) => [k, id, sustituye ? doc : completa(c.mios[k][id], doc)] as const));
    for (let i = 0; i < l.length; i += 8) { await Promise.all(l.slice(i, i + 8).map((x) => putDoc(...x))); setN(Math.min(l.length, i + 8)); }
    if (con && c.faltan.length) await anade!(c.faltan);
    setMsg([`Copia importada: ${trae(c)}.`, ...c.avisos]); setC(undefined);
  } catch { setMal("No se ha podido guardar todo. Lo que falta se puede importar de nuevo con el mismo archivo."); setN(-1); } };
  const trae = (x: Copia) => Object.entries(x.data).filter(([k]) => NOMBRE[k]).map(([k, d]) => { const m = Object.keys(d as object).length; return `${m} ${NOMBRE[k][m === 1 ? 0 : 1]}`; }).join(", ") || "otros datos";
  const fechas = Object.keys(c?.data.days ?? {}).sort(), f = (i: string) => fromIso(i).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }), guardando = n >= 0;
  return <><label className="ar">{children}<input type="file" accept="application/json,.json,text/plain" hidden onChange={(e) => { const x = e.target.files?.[0]; e.target.value = ""; if (x) void lee(x); }} /></label>
    {mal && !c && <p ref={aLaVista} className="msg" role="alert">{mal}</p>}{msg.map((m, i) => <p key={i} ref={i ? undefined : aLaVista} className="msg" role="status">{m}</p>)}
    {c && <Cristal label="Importar datos" cierra={guardando ? "Cerrar" : "Cancelar"} onClose={() => setC(undefined)}><h2 className="hl">Esto trae la copia</h2>
      <p className="bd">{trae(c).replace(/^./, (x) => x.toUpperCase())}.{fechas.length > 0 && ` ${fechas.length > 1 ? `Del ${f(fechas[0])} al ${f(fechas[fechas.length - 1])}` : f(fechas[0])}.`}</p>
      {c.faltan.length > 0 && <div className="ar"><span className="ar-t"><b>{ud("Añadir los hábitos que no tiene", "Añadir los hábitos que no tienes")}</b><span className="lb">{c.faltan.map(([, l]) => l).join(", ")}. Sin ellos, sus rachas no se ven y no cuentan en la nota.</span></span><Interruptor on={con} label="Añadir los hábitos que faltan" onChange={setCon} /></div>}
      {c.coinciden > 0 && <><p className="ti">{c.coinciden === 1 ? "Una fecha ya tiene datos en Ritmia" : `${c.coinciden} fechas o elementos ya tienen datos en Ritmia`}</p>
        <div className="add" role="group" aria-label="Qué hacer con lo que coincide"><button type="button" aria-pressed={!sustituye} onClick={() => setSustituye(false)}>Completar lo que falte</button><button type="button" aria-pressed={sustituye} onClick={() => setSustituye(true)}>Sustituir por la copia</button></div>
        <p className="lb">{sustituye ? "Lo que haya en Ritmia esos días se pierde." : "Lo escrito en Ritmia se conserva y la copia rellena los huecos."}</p></>}
      {mal && <p className="msg" role="alert">{mal}</p>}
      <button type="button" className="b b-fill" disabled={guardando} aria-busy={guardando} onClick={() => void guarda()}>{guardando ? `Guardando ${n} de ${total}` : "Importar"}</button></Cristal>}</>;
}
