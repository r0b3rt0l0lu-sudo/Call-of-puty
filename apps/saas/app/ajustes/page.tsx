"use client";
import { C, cleanConfig, hayPermiso, isoDate, ud } from "@midia/core";
import { useState } from "react";
import Link from "next/link";
import { apiFetch } from "@midia/ui/lib/api";
import { saveConfig, session } from "../../lib/account";
import Recordatorios from "../../components/Recordatorios";
import Ajustes from "@midia/ui/screens/ajustes";
import { supabase } from "@midia/ui/lib/store";
import { Permitir } from "../../components/Permitir";
const anade = async (l: [string, string][]) => { const s = await session(); if (!s) throw new Error("sesión"); await saveConfig(s.id, cleanConfig({ ...C, habits: [...C.habits, ...l] })); };
export default function Page() {
  const [arm, setArm] = useState(false), [err, setErr] = useState(""), [ia, setIa] = useState(!!C.permiso?.ia);
  const permiteIa = async (v: boolean) => { setErr(""); setIa(v); try { const s = await session(); if (!s) throw 0; await saveConfig(s.id, { ...C, permiso: { ...C.permiso!, ia: v ? isoDate(new Date()) : undefined } }); } catch { setIa(!v); setErr("No se ha podido guardar el permiso. Compruebe la conexión e inténtelo de nuevo."); } };
  const del = async () => { if (!arm) { setArm(true); setTimeout(() => setArm(false), 4000); return; } const r = await apiFetch("/api/account/delete", { method: "POST" }).catch(() => null); if (!r?.ok) { setErr((await r?.json().catch(() => null))?.error ?? "No se ha podido borrar la cuenta. Compruebe la conexión e inténtelo de nuevo."); return; } await supabase!.auth.signOut(); location.href = "/acceso"; };
  const pers = <div className="group"><Link className="ar" href="/personalizar"><svg className="ic" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 7h9M17 7h3M4 17h3M11 17h9M17 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM11 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" /></svg><span className="ar-t"><b>Personalizar</b><span className="lb">Hábitos, horario, rutinas, pantalla de Hoy, barra y Coach</span></span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 5 7 7-7 7" /></svg></Link><Link className="ar" href="/tutoriales"><svg className="ic" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM10 8.500v7l6-3.500Z" /></svg><span className="ar-t"><b>Tutoriales</b><span className="lb">Un vídeo breve por cada sección</span></span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 5 7 7-7 7" /></svg></Link></div>;
  const acct = <><p className="lb" id="privacidad">Privacidad</p><div className="group">
      {hayPermiso() && <Permitir on={ia} onChange={permiteIa} t="Permitir la IA" s={ud("El Coach y los análisis envían a Claude lo necesario de sus registros. Puede retirarlo cuando quiera", "El Coach y los análisis envían a Claude lo necesario de tus registros. Puedes retirarlo cuando quieras")} />}
      <Link className="ar" href="/legal"><span className="ar-t"><b>Privacidad y condiciones</b><span className="lb">{ud("Qué se guarda, quién lo recibe y cuáles son sus derechos", "Qué se guarda, quién lo recibe y cuáles son tus derechos")}</span></span></Link></div>
    {hayPermiso() && <p className="lb">{ud("Para retirar el permiso de guardar sus datos, borre la cuenta: se elimina todo.", "Para retirar el permiso de guardar tus datos, borra la cuenta: se elimina todo.")}</p>}
    <Recordatorios />{supabase && <><p className="lb">{ud("Su cuenta", "Tu cuenta")}</p><div className="group">
    {supabase && <button className="ar" onClick={async () => { await supabase!.auth.signOut(); location.href = "/acceso"; }}><svg className="ic" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg><span className="ar-t"><b>Cerrar sesión</b></span></button>}
    {supabase && <button className="ar danger" onClick={del}><svg className="ic" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" /></svg><span className="ar-t"><b>{arm ? ud("Pulse de nuevo: se borra todo y no se puede deshacer", "Pulsa otra vez: se borra todo y no se puede deshacer") : "Borrar mi cuenta y mis datos"}</b></span></button>}</div></>}{err && <p className="chip err" role="alert" style={{ margin: "8px 4px" }}>{err}</p>}</>;
  return <Ajustes anade={anade} top={pers} bottom={acct} />;
}
