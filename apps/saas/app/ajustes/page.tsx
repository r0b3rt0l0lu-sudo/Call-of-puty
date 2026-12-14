"use client";
import { useState } from "react";
import Link from "next/link";
import { apiFetch } from "@midia/ui/lib/api";
import Ajustes from "@midia/ui/screens/ajustes";
import { supabase } from "@midia/ui/lib/store";
export default function Page() {
  const [arm, setArm] = useState(false), [err, setErr] = useState("");
  const del = async () => { if (!arm) { setArm(true); setTimeout(() => setArm(false), 4000); return; } const r = await apiFetch("/api/account/delete", { method: "POST" }); if (!r.ok) { setErr((await r.json()).error); return; } await supabase!.auth.signOut(); location.href = "/acceso"; };
  return <><section className="card" style={{ margin: "12px 12px 0" }}><h2>Tu cuenta</h2><p style={{ padding: "0 12px" }}><Link className="btn" href="/onboarding" style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>Cambiar mis hábitos y preferencias</Link></p>
    {supabase && <p style={{ padding: "0 12px" }}><button className="btn" onClick={async () => { await supabase!.auth.signOut(); location.href = "/acceso"; }}>Cerrar sesión</button></p>}
    {supabase && <p style={{ padding: "0 12px" }}><button className="btn" onClick={del} style={{ background: "#D13B3B", color: "#fff" }}>{arm ? "Pulsa otra vez: se borra todo y no se puede deshacer" : "Borrar mi cuenta y mis datos"}</button></p>}{err && <p className="msg" role="alert">{err}</p>}</section><Ajustes /></>;
}
