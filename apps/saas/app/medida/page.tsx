"use client";
import Cabecera from "@midia/ui/components/Cabecera";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { empezado, CUESTIONARIO, FUNCIONES, LANGS, MUDAN, NIVELES, TONO_BASE, TONO_TU, ajustes, isoDate, textoDe, ud } from "@midia/core";
import Interruptor from "@midia/ui/components/Interruptor";
import { Encaja, Preguntas } from "../../components/Cuestionario";
import { useConfig } from "../../lib/useConfig";

/** «A su medida» la primera vez y puesta al día después. Se abre cuando se quiera; Hoy solo lo ofrece (config/setup.ts). */
export default function Medida() {
  const r = useRouter(), { cfg, up, st, guarda } = useConfig(), R = cfg.ai?.perfil ?? {}, falta = CUESTIONARIO.filter((p) => !R[p.id]).map((p) => p.id);
  const [dia] = useState(() => !!cfg.setup?.revisado), [paso, setPaso] = useState<"basico" | "preguntas" | "propuesta">(() => (empezado(cfg) ? (falta.length ? "preguntas" : "propuesta") : "basico")), [abre, setAbre] = useState(""), [toco, setToco] = useState(false);
  useEffect(() => { scrollTo(0, 0); }, [paso, abre]);
  const fin = () => { up({ setup: { ...cfg.setup, revisado: isoDate(new Date()), pausa: undefined } }); r.push("/"); };
  const hay = ajustes(cfg).length > 0, trato = cfg.trato === "tu" ? "tu" : "usted", idioma = cfg.features?.tutor !== false;
  const cierre = <div className="cq-f"><span />{!hay ? <button type="button" className="b b-fill" onClick={fin}>{dia && !toco ? "Todo sigue igual" : "Terminar"}</button> : <button type="button" className="b b-text" onClick={() => { up({ vistos: [...(cfg.vistos ?? []), ...ajustes(cfg).map((a) => "a:" + a.id)] }); fin(); }}>Terminar sin aplicar</button>}</div>;
  const seg = <T extends string>(label: string, v: T, ops: readonly (readonly [T, string])[], pon: (k: T) => void) => <div className="ar"><div className="ar-t"><b>{label}</b><div className="ar-s" role="group" aria-label={label}>{ops.map(([k, l]) => <button key={k} type="button" aria-pressed={v === k} onClick={() => pon(k)}>{l}</button>)}</div></div></div>;
  return <main><Cabecera><Link className="ib" href="/" aria-label="Dejarlo y volver a Hoy"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M19 12H5M11 6l-6 6 6 6" /></svg></Link><h1 className="hl" style={{ flex: 1 }}>{dia ? "Puesta al día" : ud("Ritmia a su medida", "Ritmia a tu medida")}</h1></Cabecera>
    {st === "error" && <p className="msg" role="alert">No se ha podido guardar. <button type="button" className="link" onClick={guarda}>Reintentar</button></p>}
    {dia ? abre ? <Preguntas key={abre} cfg={cfg} up={up} ids={[abre]} fin={() => { setAbre(""); setToco(true); }} /> : <>
      <p className="bd cr-i">{ud("¿Ha cambiado algo? Toque solo lo que ya no sea así.", "¿Ha cambiado algo? Toca solo lo que ya no sea así.")}</p>
      <div className="group">{CUESTIONARIO.filter((p) => MUDAN.includes(p.id)).map((p) => <button key={p.id} type="button" className="ar" onClick={() => setAbre(p.id)}><span className="ar-t"><b>{p.t}</b><span className="lb">{textoDe(p, R[p.id]) || "Sin responder"}</span></span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 5 7 7-7 7" /></svg></button>)}</div>
      <Encaja cfg={cfg} up={up} fin={fin} />{cierre}</>
    : paso === "basico" ? <>
      <p className="bd cr-i">Primero, lo básico. Después, preguntas de un toque: con ellas se ajusta el resto.</p>
      <div className="group">{seg("Trato", trato, [["usted", "De usted"], ["tu", "De tú"]], (k) => up({ trato: k, ...([TONO_BASE, TONO_TU].includes(cfg.ai?.tone ?? "") && { ai: { ...cfg.ai, tone: k === "tu" ? TONO_TU : TONO_BASE } }) }))}
        {FUNCIONES.filter((f) => !f.propia).map((f) => <div key={f.id} className="ar"><span className="ar-t"><b>{f.t}</b><span className="lb">{f.de}</span></span><Interruptor on={f.on(cfg)} label={f.t} onChange={(v) => up(f.pon(cfg, v))} /></div>)}
        <div className="ar"><span className="ar-t"><b>Estudio un idioma</b><span className="lb">Tutor con palabras y ejercicios</span></span><Interruptor on={idioma} label="Estudio un idioma" onChange={(tutor) => up({ features: { ...cfg.features, tutor } })} /></div>
        {idioma && <>{seg("Nivel", cfg.lang!.nivel!, NIVELES.map((n) => [n, n] as const), (nivel) => up({ lang: { ...cfg.lang!, nivel } }))}
          <div className="ar"><div className="ar-t"><b>Idioma</b><div className="add" role="group" aria-label="Idioma">{LANGS.map((o) => <button key={o} type="button" aria-pressed={cfg.lang?.name === o} onClick={() => up({ lang: { ...cfg.lang, name: o } })}>{o}</button>)}</div></div></div></>}</div>
      <div className="cq-f"><span /><button type="button" className="b b-fill" onClick={() => setPaso(falta.length ? "preguntas" : "propuesta")}>Seguir</button></div></>
    : paso === "preguntas" ? <><Preguntas cfg={cfg} up={up} ids={falta} fin={() => setPaso("propuesta")} />
      <p style={{ textAlign: "center" }}><button type="button" className="b b-text" onClick={() => setPaso("propuesta")}>Es suficiente, ver la propuesta</button></p></>
    : <>{!hay && <p className="bd cr-i">{ud("No hay nada más que ajustar. El Coach ya tiene en cuenta sus respuestas.", "No hay nada más que ajustar. El Coach ya tiene en cuenta tus respuestas.")}</p>}<Encaja cfg={cfg} up={up} fin={fin} />
      <p className="lb">{ud("Los hábitos, las rutinas y todo lo demás se cambian cuando quiera en", "Los hábitos, las rutinas y todo lo demás se cambian cuando quieras en")} <Link className="link" href="/personalizar">Personalizar</Link>.</p>{cierre}</>}
  </main>;
}
