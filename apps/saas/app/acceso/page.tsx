"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BRAND } from "@midia/core";
import Logo3D from "@midia/ui/components/Logo3D";
import { conGoogle, supabase } from "@midia/ui/lib/store";

const ES: [RegExp, string][] = [[/invalid login/i, "Correo o contraseña incorrectos."], [/already registered|already been registered/i, "Ese correo ya tiene una cuenta. Inicie sesión."], [/rate limit|too many/i, "Demasiados intentos. Espere un minuto."], [/email not confirmed/i, "Falta confirmar el correo. Revise su bandeja de entrada."], [/password/i, "La contraseña necesita al menos 8 caracteres."]];
const es = (m: string) => ES.find(([r]) => r.test(m))?.[1] ?? "No se ha podido completar. Inténtelo de nuevo.";

/** Marca primero; Google de un toque (si está activado) y formulario de dos campos. */
export default function Acceso() {
  const r = useRouter(), [mode, setMode] = useState<"in" | "up">("in"), [email, setEmail] = useState(""), [pw, setPw] = useState(""), [see, setSee] = useState(false), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const [google, setGoogle] = useState(false), up = mode === "up";
  useEffect(() => { if (new URLSearchParams(location.search).has("alta")) setMode("up"); conGoogle().then(setGoogle); }, []);
  const conG = async () => { setBusy(true); setMsg(""); const { error } = await supabase!.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + "/" } }); if (error) { setMsg(es(error.message)); setBusy(false); } };
  const go = async (e: React.FormEvent) => { e.preventDefault(); if (!supabase) { r.replace("/"); return; } setBusy(true); setMsg("");
    const { data, error } = up ? await supabase.auth.signUp({ email, password: pw }) : await supabase.auth.signInWithPassword({ email, password: pw });
    setBusy(false); if (error) { setMsg(es(error.message)); return; }
    if (up && !data.session) { if (data.user && !data.user.identities?.length) { setMsg("Ese correo ya tiene una cuenta. Inicie sesión."); return; } // Supabase no da error en este caso, y el correo de confirmación nunca llegaría
      setMsg("Le hemos enviado un correo para confirmar la cuenta."); return; } r.replace("/"); };
  return <div className="ac"><main>
    <div className="ac-v"><Logo3D size={170} /></div>
    <p className="ac-n">{BRAND.name}</p>
    <h1>{up ? "Cree su cuenta" : "Le damos la bienvenida"}</h1>
    <p className="ac-s">{up ? google ? "Con Google o con correo y contraseña." : "Solo correo y contraseña. El resto se ajusta después." : "Sus hábitos siguen tal como los dejó."}</p>
    {google && <><button type="button" className="ac-go ac-g" disabled={busy} onClick={conG}><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden><path fill="#EA4335" d="M24 9.5c3.5 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z" /><path fill="#4285F4" d="M47 24.600c0-1.600-.2-3.100-.4-4.600H24v9h12.900c-.6 3-2.300 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.600z" /><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600l8-6.200z" /><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z" /></svg>Continuar con Google</button><p className="ac-o">o con su correo</p></>}
    <form onSubmit={go} noValidate={false}>
      <label>Correo<input type="email" required autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label>Contraseña<span className="ac-pw"><input type={see ? "text" : "password"} required minLength={8} autoComplete={up ? "new-password" : "current-password"} value={pw} onChange={(e) => setPw(e.target.value)} aria-describedby="ac-h" />
        <button type="button" onClick={() => setSee(!see)} aria-pressed={see}>{see ? "Ocultar" : "Ver"}</button></span></label>
      <p id="ac-h" className="ac-h" aria-live="polite">{up ? (pw.length >= 8 ? "Contraseña lista." : `Mínimo 8 caracteres: lleva ${pw.length}.`) : "\u00a0"}</p>
      <button type="submit" className="ac-go" disabled={busy}>{busy ? "Un momento, por favor…" : up ? "Crear cuenta" : "Iniciar sesión"}</button>
    </form>
    {msg && <p className="ac-m" role="alert">{msg}</p>}
    <p className="ac-sw">{up ? "¿Ya tiene cuenta?" : "¿Aún no tiene cuenta?"} <button type="button" onClick={() => { setMode(up ? "in" : "up"); setMsg(""); }}>{up ? "Iniciar sesión" : "Crear cuenta"}</button></p>
    <p className="ac-l"><a href="/legal">Privacidad y términos</a></p>
    {!supabase && <p className="ac-l">Modo demo local: sin Supabase los datos se guardan solo en este navegador.</p>}
  </main></div>;
}
