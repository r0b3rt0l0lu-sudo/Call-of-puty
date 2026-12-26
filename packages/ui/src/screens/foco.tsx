"use client";
import Cabecera from "../components/Cabecera";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { conCrono, C, addDays, duracion, isoDate, mide, mondayOf, nuevoCrono, metaDia, pausa, rangeHours, sigue, sumaHoras, ud, type Crono, type Session } from "@midia/core";
import { Volver, enBarra } from "../components/Camino";
import Objeto3D from "../components/Objeto3D";
import { useDays } from "../lib/useDays";
import { loadCol } from "../lib/store";
import { cambiaHoras, cierraSesion, guardaCrono, leeCrono } from "../lib/tiempo";

const MIN = 60000, p2 = (n: number) => String(n).padStart(2, "0");
const reloj = (ms: number) => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600); return `${h ? h + ":" + p2(Math.floor(s / 60) % 60) : Math.floor(s / 60)}:${p2(s % 60)}`; };
/** Cronómetro de estudio o trabajo. Cuenta el tiempo efectivo y, aparte, el total con las pausas; ambos se suman al día al terminar. */
export default function Tiempo({ extra }: { extra?: React.ReactNode }) {
  const { days, ready, setDays } = useDays(), today = isoDate(new Date()), [c, setC] = useState<Crono | null>(null), [now, setNow] = useState(0), [tipo, setTipo] = useState<Crono["tipo"]>("estudio"), [ses, setSes] = useState<Session | null>(null), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false), [seguro, setSeguro] = useState(false);
  useEffect(() => { const x = leeCrono(); setC(x); setNow(Date.now()); if (x) return setTipo(x.tipo);
    const id = new URLSearchParams(location.search).get("s"); if (id) loadCol("sessions").then((s) => setSes(s[today]?.list?.find((z: Session) => z.id === id) ?? null)).catch(() => {}); }, []); // eslint-disable-line
  const on = c?.desde != null, m = c ? mide(c, now) : { efectivo: 0, total: 0 }, h = days[today]?.hours ?? {}, deHoy = c?.iso === today;
  useEffect(() => { if (!on) return; const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, [on]);
  useEffect(() => { document.title = on ? `${reloj(m.efectivo)} · Cronómetro` : "Cronómetro"; });
  const meta = metaDia(C.tiempo, today, h), efectivo = (h.ep ?? 0) * 60 + (deHoy ? m.efectivo / MIN : 0), total = (h.et ?? 0) * 60 + (deHoy ? m.total / MIN : 0), cumplido = meta > 0 && efectivo >= meta;
  const antes = useRef(cumplido); useEffect(() => { if (on && cumplido && !antes.current) navigator.vibrate?.([200, 100, 200]); antes.current = cumplido; }, [on, cumplido]);
  const lunes = mondayOf(today), semana = rangeHours(days, lunes, 7).ep * 60 + (c && c.iso >= lunes ? m.efectivo / MIN : 0), metaSemana = Array.from({ length: 7 }, (_, i) => metaDia(C.tiempo, addDays(lunes, i), days[addDays(lunes, i)]?.hours)).reduce((a, x) => a + x, 0);
  const pon = (x: Crono | null) => { guardaCrono(x); setC(x); setNow(Date.now()); setSeguro(false); };
  const empieza = () => { setMsg(""); pon(c ? sigue(c, Date.now()) : nuevoCrono(tipo, today, Date.now(), ses?.id, ses?.title)); };
  const termina = async () => { if (!c) return; const f = pausa(c, Date.now()), r = mide(f, f.ult), ef = r.efectivo / MIN, to = r.total / MIN; pon(f);
    if (ef < 1) { pon(null); return setMsg("No llegaba al minuto y no se ha sumado."); }
    setBusy(true);
    try { const n = await cambiaHoras(f.iso, (x) => sumaHoras(x, to / 60, ef / 60, f.tipo === "trabajo")); pon(null); setSes(null); setDays((d) => ({ ...d, [f.iso]: { ...d[f.iso], hours: n } }));
      setMsg(`Se han sumado ${duracion(ef)} de tiempo efectivo y ${duracion(to)} en total.`);
      if (f.ses) await cierraSesion(f.iso, f.ses, ef).catch(() => setMsg("El tiempo se ha sumado, pero la sesión no se ha podido marcar como hecha."));
    } catch { setMsg("No se ha podido guardar. El tiempo sigue aquí para intentarlo de nuevo."); } finally { setBusy(false); } };
  const hay = conCrono(C.features); useEffect(() => { if (ready && !hay) location.replace("/calendario?p=estudio"); }, [ready, hay]);
  if (!ready || !hay) return <main aria-busy="true"><p>Cargando…</p></main>;
  const titulo = c?.titulo ?? ses?.title, est = C.features?.examenes !== false;
  return <main className="foco">
    <Cabecera>{!enBarra("/foco") && <Volver href="/mas" a="Más" />}<h1 className="hl" style={{ flex: 1 }}>Cronómetro</h1>{C.onboarded && <Link className="b b-text" href="/personalizar?p=tiempo">Cambiar objetivo</Link>}</Cabecera>
    <div className="fobj"><Objeto3D kind="reloj" level={Math.min(1, efectivo / (meta || 60))} size={210} /></div>
    <div role="timer" aria-live="off" aria-label="Tiempo efectivo" className={"num3d fotime" + (m.efectivo >= 36e5 ? " lg" : "")}>{reloj(m.efectivo)}</div>
    <p className="lb fo-l">{c ? `${on ? "En curso" : "En pausa"} · ${c.tipo === "trabajo" ? "trabajo" : "estudio"} · ${duracion(m.total / MIN)} con pausas` : "El cronómetro cuenta solo el tiempo efectivo"}{titulo && <><br />{titulo}</>}</p>
    {!c && !ses && <div className="seg cristal" role="group" aria-label="Tipo de actividad">{([["estudio", "Estudio"], ["trabajo", "Trabajo"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={tipo === k} onClick={() => setTipo(k)}>{l}</button>)}</div>}
    <div className="fo-b">{on ? <button type="button" className="b b-tonal" onClick={() => pon(pausa(c!, Date.now()))}>Pausar</button> : <button type="button" className={"b " + (c ? "b-tonal" : "b-fill")} disabled={busy} onClick={empieza}>{c ? "Seguir" : "Empezar"}</button>}
      {c && <button type="button" className="b b-fill" disabled={busy} onClick={termina}>Terminar</button>}</div>
    {c && !on && <button type="button" className="b b-text" onClick={() => (seguro ? pon(null) : setSeguro(true))}>{seguro ? ud("Toque de nuevo para descartarlo", "Toca de nuevo para descartarlo") : "Descartar este tiempo"}</button>}
    <p className="status" role="status">{msg}</p>
    {extra}
    <section className="panel sec" aria-labelledby="ti-h"><h2 className="ti" id="ti-h">Hoy{cumplido && <span className="chip ok" style={{ marginLeft: 8 }}>Objetivo cumplido</span>}</h2>
      <dl className="dat"><div><dt>Tiempo efectivo</dt><dd>{meta > 0 && <small>de {duracion(meta)}</small>}{duracion(efectivo)}</dd></div>
        <div><dt>Tiempo total dedicado</dt><dd>{duracion(total)}</dd></div>
        <div><dt>Efectivo esta semana</dt><dd>{metaSemana > 0 && <small>de {duracion(metaSemana)}</small>}{duracion(semana)}</dd></div></dl></section>
    <p><Link className="b b-tonal cr-s" href="/calendario?p=estudio">{est ? "Ver registro y sesiones" : "Ver el registro de horas"}</Link></p>
  </main>;
}
