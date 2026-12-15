"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BRAND } from "@midia/core";
import { supabase } from "@midia/ui/lib/store";

export default function Acceso() {
  const r = useRouter(), [mode, setMode] = useState<"in" | "up">("in"), [email, setEmail] = useState(""), [pw, setPw] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const go = async (e: React.FormEvent) => { e.preventDefault(); if (!supabase) { r.replace("/"); return; } setBusy(true); setMsg("");
    const { data, error } = mode === "in" ? await supabase.auth.signInWithPassword({ email, password: pw }) : await supabase.auth.signUp({ email, password: pw });
    setBusy(false); if (error) { setMsg(error.message); return; }
    if (mode === "up" && !data.session) { setMsg("Te hemos enviado un correo para confirmar la cuenta."); return; } r.replace("/"); };
  return <main><h1>{BRAND.name}</h1><section className="card"><h2>{mode === "in" ? "Entrar" : "Crear cuenta"}</h2>
    <p className="sub"><a href="/legal">Privacidad y términos</a></p>
    <form onSubmit={go} className="add" style={{ flexDirection: "column" }}>
      <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Correo" aria-label="Correo" />
      <input type="password" required minLength={8} autoComplete={mode === "in" ? "current-password" : "new-password"} value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Contraseña (mín. 8)" aria-label="Contraseña" />
      <button type="submit" disabled={busy}>{busy ? "…" : mode === "in" ? "Entrar" : "Crear cuenta"}</button></form>
    {msg && <p className="msg" role="alert">{msg}</p>}
    <p style={{ padding: "0 12px" }}><button className="link" onClick={() => setMode(mode === "in" ? "up" : "in")}>{mode === "in" ? "No tengo cuenta" : "Ya tengo cuenta"}</button></p>
    {!supabase && <p className="note" style={{ padding: "0 14px" }}>Modo demo local: sin Supabase configurado los datos se guardan solo en este navegador.</p>}</section></main>;
}
