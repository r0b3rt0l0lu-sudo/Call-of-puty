"use client";
import { useState } from "react";
import Link from "next/link";
import { apiFetch } from "@midia/ui/lib/api";
import Recordatorios from "../../components/Recordatorios";
import Ajustes from "@midia/ui/screens/ajustes";
import { supabase } from "@midia/ui/lib/store";
import { C, LEVELS, SETUP_STEPS, setupState, isoDate } from "@midia/core";
export default function Page() {
  const [arm, setArm] = useState(false), [err, setErr] = useState("");
  const del = async () => { if (!arm) { setArm(true); setTimeout(() => setArm(false), 4000); return; } const r = await apiFetch("/api/account/delete", { method: "POST" }); if (!r.ok) { setErr((await r.json()).error); return; } await supabase!.auth.signOut(); location.href = "/acceso"; };
  const st = setupState(C.setup, isoDate(new Date()));
  const pers = <><p className="lb" style={{ margin: "18px 4px 8px" }}>Personaliza{st ? ` · Nivel ${st.level} de 3, ${LEVELS[st.level - 1]}` : ""}</p><div className="group">
    {SETUP_STEPS.map((p) => <Link key={p.id} className="ar" href={`/onboarding?paso=${p.step}`}><span className="label" style={{ flex: 1 }}>{p.title}</span><span className="lb">{C.setup?.done.includes(p.id) ? "✓" : "Pendiente"}</span></Link>)}</div></>;
  const acct = <><Recordatorios /><p className="lb" style={{ margin: "18px 4px 8px" }}>Tu cuenta</p><div className="group">
    <Link className="ar" href="/onboarding"><svg className="ic" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg><span className="ar-t"><b>Cambiar mis hábitos y preferencias</b><span className="lb">Elige hábitos, rutinas y objetivos</span></span></Link>
    {supabase && <button className="ar" onClick={async () => { await supabase!.auth.signOut(); location.href = "/acceso"; }}><svg className="ic" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg><span className="ar-t"><b>Cerrar sesión</b></span></button>}
    {supabase && <button className="ar danger" onClick={del}><svg className="ic" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" /></svg><span className="ar-t"><b>{arm ? "Pulsa otra vez: se borra todo y no se puede deshacer" : "Borrar mi cuenta y mis datos"}</b></span></button>}</div>{err && <p className="chip err" role="alert" style={{ margin: "8px 4px" }}>{err}</p>}</>;
  return <Ajustes top={pers} bottom={acct} />;
}
