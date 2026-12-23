"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BRAND } from "@midia/core";
import Logo3D from "@midia/ui/components/Logo3D";
import { supabase } from "@midia/ui/lib/store";

const ES: [RegExp, string][] = [[/invalid login/i, "Correo o contraseña incorrectos."], [/already registered|already been registered/i, "Ese correo ya tiene cuenta. Prueba a entrar."], [/rate limit|too many/i, "Demasiados intentos. Espera un minuto."], [/email not confirmed/i, "Falta confirmar el correo: mira tu bandeja de entrada."], [/password/i, "La contraseña necesita al menos 8 caracteres."]];
const es = (m: string) => ES.find(([r]) => r.test(m))?.[1] ?? "No se pudo completar. Inténtalo de nuevo.";

/** Logo sobre azul eléctrico: marca primero, formulario de dos campos después. */
export default function Acceso() {
  const r = useRouter(), [mode, setMode] = useState<"in" | "up">("in"), [email, setEmail] = useState(""), [pw, setPw] = useState(""), [see, setSee] = useState(false), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const up = mode === "up";
  const go = async (e: React.FormEvent) => { e.preventDefault(); if (!supabase) { r.replace("/"); return; } setBusy(true); setMsg("");
    const { data, error } = up ? await supabase.auth.signUp({ email, password: pw }) : await supabase.auth.signInWithPassword({ email, password: pw });
    setBusy(false); if (error) { setMsg(es(error.message)); return; }
    if (up && !data.session) { setMsg("Te hemos enviado un correo para confirmar la cuenta."); return; } r.replace("/"); };
  return <div className="ac"><main>
    <div className="ac-v"><Logo3D size={170} /></div>
    <p className="ac-n">{BRAND.name}</p>
    <h1>{up ? "Crea tu cuenta" : "Hola otra vez"}</h1>
    <p className="ac-s">{up ? "Son dos campos. Lo demás lo ajustas ya dentro, poco a poco." : "Tus hábitos siguen como los dejaste."}</p>
    <form onSubmit={go} noValidate={false}>
      <label>Correo<input type="email" required autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label>Contraseña<span className="ac-pw"><input type={see ? "text" : "password"} required minLength={8} autoComplete={up ? "new-password" : "current-password"} value={pw} onChange={(e) => setPw(e.target.value)} aria-describedby="ac-h" />
        <button type="button" onClick={() => setSee(!see)} aria-pressed={see}>{see ? "Ocultar" : "Ver"}</button></span></label>
      <p id="ac-h" className="ac-h" aria-live="polite">{up ? (pw.length >= 8 ? "Contraseña lista." : `Mínimo 8 caracteres: llevas ${pw.length}.`) : "\u00a0"}</p>
      <button type="submit" className="ac-go" disabled={busy}>{busy ? "Un momento…" : up ? "Crear cuenta" : "Entrar"}</button>
    </form>
    {msg && <p className="ac-m" role="alert">{msg}</p>}
    <p className="ac-sw">{up ? "¿Ya tienes cuenta?" : "¿Primera vez?"} <button type="button" onClick={() => { setMode(up ? "in" : "up"); setMsg(""); }}>{up ? "Entrar" : "Crear cuenta"}</button></p>
    <p className="ac-l"><a href="/legal">Privacidad y términos</a></p>
    {!supabase && <p className="ac-l">Modo demo local: sin Supabase los datos se guardan solo en este navegador.</p>}
  </main></div>;
}
