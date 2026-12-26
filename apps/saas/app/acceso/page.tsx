"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BRAND } from "@midia/core";
import Logo3D from "@midia/ui/components/Logo3D";
import { conGoogle, enlace, supabase } from "@midia/ui/lib/store";

const ES: [RegExp, string][] = [[/not authorized/i, "Ahora mismo no podemos enviar correos a esa dirección. Avise a quien le ha invitado."], [/different from the old/i, "Esa ya era su contraseña. Elija otra distinta."], [/invalid login/i, "Correo o contraseña incorrectos."], [/already registered|already been registered/i, "Ese correo ya tiene una cuenta. Inicie sesión."], [/rate limit|too many|security purposes/i, "Demasiados intentos seguidos. Espere un poco y vuelva a probar."], [/email not confirmed/i, "Falta confirmar el correo. Revise su bandeja de entrada."], [/password/i, "La contraseña necesita al menos 8 caracteres."]];
const es = (m: string) => ES.find(([r]) => r.test(m))?.[1] ?? "No se ha podido completar. Inténtelo de nuevo.";

const CADUCADO = "Ese enlace ha caducado o ya se ha usado.";
const TXT = { in: ["Le damos la bienvenida", "Sus hábitos siguen tal como los dejó.", "Iniciar sesión"], up: ["Cree su cuenta", "Solo correo y contraseña. El resto se ajusta después.", "Crear cuenta"], olvido: ["Recupere el acceso", "Escriba el correo de su cuenta y le enviaremos un enlace para elegir otra contraseña.", "Enviar el enlace"], nueva: ["Elija otra contraseña", "La anterior dejará de funcionar. Sus datos no cambian.", "Guardar y entrar"] };
/** Marca primero; Google de un toque (si está activado) y formulario de dos campos. También pide el enlace de recuperación y, al abrirlo, la contraseña nueva. */
export default function Acceso() {
  const r = useRouter(), [mode, setMode] = useState<keyof typeof TXT>(enlace === "nueva" ? "nueva" : "in"), [email, setEmail] = useState(""), [pw, setPw] = useState(""), [see, setSee] = useState(false), [msg, setMsg] = useState(enlace === "caducado" ? `${CADUCADO} Inicie sesión o, si quería cambiar la contraseña, pida otro enlace.` : ""), [bien, setBien] = useState(false), [busy, setBusy] = useState(false);
  const [google, setGoogle] = useState(false), up = mode === "up", crea = up || mode === "nueva", entra = up || mode === "in", [titulo, sub, boton] = TXT[mode];
  const cambia = (m: typeof mode) => { setMode(m); setMsg(""); setBien(false); };
  useEffect(() => { if (new URLSearchParams(location.search).has("alta")) setMode("up"); conGoogle().then(setGoogle); }, []);
  const conG = async () => { setBusy(true); setMsg(""); const { error } = await supabase!.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + "/" } }); if (error) { setMsg(es(error.message)); setBusy(false); } };
  const go = async (e: React.FormEvent) => { e.preventDefault(); if (!supabase) { r.replace("/"); return; } setBusy(true); setMsg(""); setBien(false);
    if (mode === "olvido") { const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: location.origin + "/" }); // la raíz ya está entre las direcciones permitidas de Supabase
      setBusy(false); setBien(!error); setMsg(error ? es(error.message) : "Si hay una cuenta con ese correo, recibirá el enlace en unos minutos. Mire también en el correo no deseado."); return; }
    if (mode === "nueva") { const { error } = await supabase.auth.updateUser({ password: pw }); if (!error) { location.replace("/"); return; }
      setBusy(false); if (/session/i.test(error.message)) { setMode("olvido"); setMsg(`${CADUCADO} Pida otro aquí.`); } else setMsg(es(error.message)); return; }
    const { data, error } = up ? await supabase.auth.signUp({ email, password: pw }) : await supabase.auth.signInWithPassword({ email, password: pw });
    setBusy(false); if (error) { setMsg(es(error.message)); return; }
    if (up && !data.session) { if (data.user && !data.user.identities?.length) { setMsg("Ese correo ya tiene una cuenta. Inicie sesión."); return; } // Supabase no da error en este caso, y el correo de confirmación nunca llegaría
      setBien(true); setMsg("Le hemos enviado un correo para confirmar la cuenta."); return; } r.replace("/"); };
  return <div className="ac"><main>
    <div className="ac-v"><Logo3D size={170} /></div>
    <p className="ac-n">{BRAND.name}</p>
    <h1>{titulo}</h1>
    <p className="ac-s">{up && google ? "Con Google o con correo y contraseña." : sub}</p>
    {google && entra && <><button type="button" className="ac-go ac-g" disabled={busy} onClick={conG}><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden><path fill="#EA4335" d="M24 9.5c3.5 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z" /><path fill="#4285F4" d="M47 24.600c0-1.600-.2-3.100-.4-4.600H24v9h12.900c-.6 3-2.300 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.600z" /><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600l8-6.200z" /><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z" /></svg>Continuar con Google</button><p className="ac-o">o con su correo</p></>}
    <form className="cristal" onSubmit={go} noValidate={false}>
      {mode !== "nueva" && <label>Correo<input type="email" required autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>}
      {mode !== "olvido" && <label>{mode === "nueva" ? "Contraseña nueva" : "Contraseña"}<span className="ac-pw"><input type={see ? "text" : "password"} required minLength={8} autoComplete={crea ? "new-password" : "current-password"} value={pw} onChange={(e) => setPw(e.target.value)} aria-describedby={crea ? "ac-h" : undefined} />
        <button type="button" onClick={() => setSee(!see)} aria-pressed={see}>{see ? "Ocultar" : "Ver"}</button></span></label>}
      {crea && <p id="ac-h" className="ac-h" aria-live="polite">{pw.length >= 8 ? "Contraseña lista." : `Mínimo 8 caracteres: lleva ${pw.length}.`}</p>}
      {mode === "in" && supabase && <button type="button" className="ac-ol" onClick={() => cambia("olvido")}>He olvidado mi contraseña</button>}
      <button type="submit" className="ac-go" disabled={busy}>{busy ? "Un momento, por favor…" : boton}</button>
    </form>
    {msg && <p className={bien ? "ac-m ac-bien" : "ac-m"} role={bien ? "status" : "alert"}>{msg}</p>}
    {mode !== "nueva" && <p className="ac-sw">{up ? "¿Ya tiene cuenta?" : mode === "in" ? "¿Aún no tiene cuenta?" : "¿La ha recordado?"} <button type="button" onClick={() => cambia(mode === "in" ? "up" : "in")}>{mode === "in" ? "Crear cuenta" : "Iniciar sesión"}</button></p>}
    <p className="ac-l"><a href="/legal">Privacidad y términos</a></p>
    {!supabase && <p className="ac-l">Modo demo local: sin Supabase los datos se guardan solo en este navegador.</p>}
  </main></div>;
}
