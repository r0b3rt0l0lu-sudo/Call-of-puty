"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BRAND } from "@midia/core";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { supabase } from "@midia/ui/lib/store";

const ES: [RegExp, string][] = [[/invalid login/i, "Correo o contraseña incorrectos."], [/already registered|already been registered/i, "Ese correo ya tiene cuenta. Prueba a entrar."], [/rate limit|too many/i, "Demasiados intentos. Espera un minuto."], [/email not confirmed/i, "Falta confirmar el correo: mira tu bandeja de entrada."], [/password/i, "La contraseña necesita al menos 8 caracteres."]];
const es = (m: string) => ES.find(([r]) => r.test(m))?.[1] ?? "No se pudo completar. Inténtalo de nuevo.";

/** El vaso se llena con lo que escribes: es lo primero que llenas en la app, y la misma idea que los hábitos de dentro. */
export default function Acceso() {
  const r = useRouter(), [mode, setMode] = useState<"in" | "up">("in"), [email, setEmail] = useState(""), [pw, setPw] = useState(""), [see, setSee] = useState(false), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const okMail = /^\S+@\S+\.\S+$/.test(email), level = (okMail ? 0.4 : email ? 0.1 : 0) + Math.min(pw.length / 8, 1) * 0.6, up = mode === "up";
  const go = async (e: React.FormEvent) => { e.preventDefault(); if (!supabase) { r.replace("/"); return; } setBusy(true); setMsg("");
    const { data, error } = up ? await supabase.auth.signUp({ email, password: pw }) : await supabase.auth.signInWithPassword({ email, password: pw });
    setBusy(false); if (error) { setMsg(es(error.message)); return; }
    if (up && !data.session) { setMsg("Te hemos enviado un correo para confirmar la cuenta."); return; } r.replace("/"); };
  return <div className="ac"><main>
    <div className="ac-v"><Objeto3D kind="vaso" level={level} size={132} /></div>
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
  </main>
  <style>{CSS}</style></div>;
}
const CSS = `
.r2 .ac{min-height:100svh;background:radial-gradient(90% 50% at 50% 0%,#0A5A80 0%,transparent 70%),linear-gradient(180deg,#00263D,#000C14);color:#E6F6FF;display:grid;place-items:start center;padding:32px 20px calc(32px + env(safe-area-inset-bottom));--n-front:#E4F9FF}
.r2 .ac main{width:100%;max-width:400px;display:flex;flex-direction:column;align-items:stretch;padding:0}
.r2 .ac-v{display:grid;place-items:center;height:168px;margin-bottom:4px}
.r2 .ac-n{margin:0;text-align:center;font:600 13px/18px var(--font-rf),Roboto,sans-serif;letter-spacing:.02em;color:#7BDCFF}
.r2 .ac h1{margin:6px 0 4px;text-align:center;font:700 32px/36px var(--font-rf),Roboto,sans-serif;font-variation-settings:"wdth" 112;letter-spacing:-.01em;color:#fff}
.r2 .ac-s{margin:0 0 24px;text-align:center;font:400 15px/22px var(--font-rf),Roboto,sans-serif;color:#B8E4F5}
.r2 .ac form{display:flex;flex-direction:column;gap:14px}
.r2 .ac label{display:flex;flex-direction:column;gap:6px;font:600 13px/18px var(--font-rf),Roboto,sans-serif;color:#CFEFFF}
.r2 .ac input{height:52px;border-radius:16px;border:1.5px solid #2D6C8A;background:rgba(255,255,255,.07);color:#fff;font:400 17px/24px var(--font-rf),Roboto,sans-serif;padding:0 16px;width:100%;outline:none}
.r2 .ac input:focus-visible{border-color:#35CFFF;box-shadow:0 0 0 3px rgba(53,207,255,.35)}
.r2 .ac-pw{position:relative;display:block}.ac-pw input{padding-right:76px}
.r2 .ac-pw button{position:absolute;right:4px;top:4px;height:44px;min-width:60px;border:0;border-radius:12px;background:transparent;color:#7BDCFF;font:600 14px/20px var(--font-rf),Roboto,sans-serif;cursor:pointer}
.r2 .ac-h{margin:-6px 0 0;font:400 13px/18px var(--font-rf),Roboto,sans-serif;color:#B8E4F5;min-height:18px}
.r2 .ac-go{height:56px;border:0;border-radius:28px;background:#35CFFF;color:#00182A;font:700 17px/24px var(--font-rf),Roboto,sans-serif;cursor:pointer;box-shadow:0 10px 24px -8px rgba(53,207,255,.6),inset 0 1px 0 rgba(255,255,255,.6);transition:transform .15s}
.r2 .ac-go:active{transform:scale(.98)}.ac-go:disabled{opacity:.7}
.r2 .ac-go:focus-visible,.ac-sw button:focus-visible,.ac-pw button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.r2 .ac-m{margin:14px 0 0;padding:12px 14px;border-radius:14px;background:#4A1518;color:#FFD2D4;font:500 14px/20px var(--font-rf),Roboto,sans-serif}
.r2 .ac-sw{margin:22px 0 0;text-align:center;font:400 15px/22px var(--font-rf),Roboto,sans-serif;color:#B8E4F5}
.r2 .ac-sw button{border:0;background:none;color:#7BDCFF;font:700 15px/22px var(--font-rf),Roboto,sans-serif;min-height:44px;padding:0 6px;cursor:pointer;text-decoration:underline}
.r2 .ac-l{margin:6px 0 0;text-align:center;font:400 13px/18px var(--font-rf),Roboto,sans-serif;color:#9CCFE3}.ac-l a{color:#9CCFE3}
html[data-rm=on] .r2 .ac-go{transition:none}
`;
