"use client";
import { C, claveSesion, duracion, isoDate, RATING, ud, type Color, type Day, type Exam, type Session } from "@midia/core";
import { useEffect, useState } from "react";
import { loadCol, loadDays, patchDoc } from "../lib/store";
import { acredita, valora } from "../lib/tiempo";
import { VALORA } from "../lib/texto";
import Cristal from "./Cristal";

/** Apuntar de una vez lo que se acaba de estudiar: queda como sesión hecha, valorada y sumada a las horas del día. */
export default function Apuntar({ iso, alGuardar }: { iso: string; alGuardar: (d: Day) => void }) {
  const [abierto, setAbierto] = useState(false), [list, setList] = useState<Session[]>([]), [ex, setEx] = useState<Record<string, Exam>>({}), [asigs, setAsigs] = useState<string[]>([]);
  const VACIO = { exam: "", topic: "", subj: "", tema: "", min: "", color: null as Color | null, note: "" }, [f, setF] = useState(VACIO), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const lee = () => Promise.all([loadCol("sessions"), loadCol("exams")]).then(([s, e]) => { setList(s[iso]?.list ?? []); setEx(e);
    setAsigs([...new Set([...Object.values(e as Record<string, Exam>).map((x) => x.subject), ...Object.values(s as Record<string, { list?: Session[] }>).flatMap((x) => (x.list ?? []).map((y) => y.subj ?? ""))])].filter(Boolean)); });
  useEffect(() => { void lee().catch(() => {}); }, [iso]); // eslint-disable-line
  const e = ex[f.exam], hoy = isoDate(new Date()), titulo = (f.topic || f.tema || e?.subject || f.subj).trim().slice(0, 80), min = Math.round(+f.min), falta = !titulo ? "Falta decir qué ha estudiado." : !(min >= 1 && min <= 600) ? "Faltan los minutos, entre 1 y 600." : "";
  const guarda = async (ev: React.FormEvent) => { ev.preventDefault(); if (busy) return; if (falta) return setErr(ud(falta, falta.replace("ha estudiado", "has estudiado"))); setBusy(true); setErr("");
    const s: Session = { id: "s" + Date.now().toString(36), title: titulo, min, done: true, exam: f.exam || undefined, topic: f.topic || undefined, subj: e?.subject ?? (f.subj.trim() || undefined) };
    try { const previas: Session[] = (await loadCol("sessions"))[iso]?.list ?? []; s.credit = await acredita(s, iso, 1);
      try { await patchDoc("sessions", iso, ["list"], [...previas, await valora(s, iso, f.color, f.note.trim())]); } catch (x) { await acredita(s, iso, -1); throw x; } // sin la sesión guardada, sus minutos no se quedan sumados
      await lee(); alGuardar((await loadDays())[iso] ?? {}); setF(VACIO); setAbierto(false); }
    catch { setErr("No se ha podido guardar."); } finally { setBusy(false); } };
  const hechas = list.filter((s) => s.done), examenes = Object.entries(ex).filter(([id, x]) => x.date >= hoy || id === f.exam);
  return <>{hechas.length > 0 && <ul className="apt">{hechas.map((s) => { const c = s.fb?.ratings?.[claveSesion(s)], a = (s.exam && ex[s.exam]?.subject) || s.subj;
      return <li key={s.id}><span><b>{s.title}</b>{a && a !== s.title && <small>{a}</small>}{s.fb?.note && <small>{s.fb.note}</small>}</span><span className="lb">{duracion(s.min)}{c && VALORA[c] && <> · {VALORA[c][0]}</>}</span></li>; })}</ul>}
    <button type="button" className="b b-tonal" onClick={() => setAbierto(true)}>Apuntar lo estudiado</button>
    {abierto && <Cristal label="Apuntar lo estudiado" cierra="Cancelar" onClose={() => { setAbierto(false); setErr(""); }}><h2 className="hl">{ud("Qué ha estudiado", "Qué has estudiado")}</h2>
      <form className="apunta" onSubmit={guarda}><div className="hrs">
        {C.features?.examenes !== false && examenes.length > 0 && <label>Examen<select value={f.exam} onChange={(x) => setF({ ...f, exam: x.target.value, topic: "" })}><option value="">Sin examen</option>{examenes.map(([id, x]) => <option key={id} value={id}>{x.subject} · {x.title}</option>)}</select></label>}
        {f.exam && (e?.topics?.length ?? 0) > 0 ? <label>Tema<select value={f.topic} onChange={(x) => setF({ ...f, topic: x.target.value })}><option value="">Otro o ninguno</option>{e!.topics!.map((t) => <option key={t.name}>{t.name}</option>)}</select></label>
          : !f.exam && <label>Asignatura<input value={f.subj} list="apt-a" maxLength={60} onChange={(x) => setF({ ...f, subj: x.target.value })} /></label>}
        {!f.topic && <label>Tema{f.exam || f.subj ? " (opcional)" : ""}<input value={f.tema} maxLength={80} onChange={(x) => setF({ ...f, tema: x.target.value })} /></label>}
        <label>Minutos<input type="number" min={1} max={600} inputMode="numeric" value={f.min} onChange={(x) => setF({ ...f, min: x.target.value })} /></label></div>
        <datalist id="apt-a">{asigs.map((a) => <option key={a} value={a} />)}</datalist>
        <p className="mini" id="apt-c">{ud("Cómo lo lleva", "Cómo lo llevas")}</p><div className="pg" role="radiogroup" aria-labelledby="apt-c">{RATING.map((c) => <button key={c} type="button" role="radio" aria-checked={f.color === c} onClick={() => setF({ ...f, color: c })}>{VALORA[c][0]}</button>)}</div>
        <label className="mini">{ud("Qué ha hecho y cómo le ha salido", "Qué has hecho y cómo te ha salido")}<textarea value={f.note} maxLength={400} rows={3} placeholder={ud("Puede dictarlo.", "Puedes dictarlo.")} onChange={(x) => setF({ ...f, note: x.target.value })} /></label>
        {err && <p className="msg" role="alert">{err}</p>}
        <button type="submit" className="b b-fill" disabled={busy}>{busy ? "Guardando…" : "Guardar"}</button></form></Cristal>}</>;
}
