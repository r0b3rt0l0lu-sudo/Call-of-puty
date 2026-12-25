"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { C, PERMISO_V, SAAS_DEFAULT, isoDate, ud } from "@midia/core";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { Permitir } from "../../components/Permitir";
import { saveConfig, session } from "../../lib/account";

/** Antes de guardar nada: mayoría de edad, permiso expreso para los datos que pueden revelar la salud y, aparte y opcional, la IA. Todo empieza apagado. */
export default function PermisoPage() {
  const r = useRouter(), [edad, setEdad] = useState(false), [datos, setDatos] = useState(false), [ia, setIa] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const sigue = async () => { setBusy(true); setErr(""); try {
    const s = await session(); if (!s) { r.replace("/acceso"); return; }
    const hoy = isoDate(new Date()); await saveConfig(s.id, { ...(C.onboarded ? C : SAAS_DEFAULT), permiso: { v: PERMISO_V, at: hoy, ...(ia && { ia: hoy }) } }); r.replace("/");
  } catch { setErr("No se ha podido guardar. Compruebe la conexión e inténtelo de nuevo."); setBusy(false); } };
  return <main className="en"><div className="en-c"><Objeto3D kind="maleta" level={1} size={96} />
      <h1 className="hl">{ud("Sus datos, con su permiso", "Tus datos, con tu permiso")}</h1>
      <p className="bd">{ud("Lo que apunta sobre su ánimo, su sueño, su ejercicio o su diario puede decir algo de su salud o de su vida íntima. Por eso la ley exige que lo autorice expresamente.", "Lo que apuntas sobre tu ánimo, tu sueño, tu ejercicio o tu diario puede decir algo de tu salud o de tu vida íntima. Por eso la ley exige que lo autorices expresamente.")}</p>
      <div className="group">
        <Permitir on={edad} onChange={setEdad} t="Tengo 18 años o más" s="Ritmia es solo para mayores de edad" />
        <Permitir on={datos} onChange={setDatos} t="Permito guardar y usar mis registros, también los que hablen de mi salud, mi vida íntima o mis creencias" s={ud("Para mostrarle su día y su evolución. Sin esto la aplicación no puede funcionar", "Para mostrarte tu día y tu evolución. Sin esto la aplicación no puede funcionar")} />
        <Permitir on={ia} onChange={setIa} t="Permito usar la IA con mis registros" s={ud("Opcional. Al pedir un consejo o un análisis se envía a Claude, de Anthropic, lo necesario de sus últimos días, su diario y su cuestionario", "Opcional. Al pedir un consejo o un análisis se envía a Claude, de Anthropic, lo necesario de tus últimos días, tu diario y tu cuestionario")} /></div>
      <p className="lb">{ud("Puede cambiar de idea en Ajustes. Al continuar acepta las", "Puedes cambiar de idea en Ajustes. Al continuar aceptas las")} <Link href="/legal">condiciones y la política de privacidad</Link>.</p></div>
    <div className="en-f">{err && <p className="msg" role="alert">{err}</p>}<button type="button" className="b b-fill" disabled={!edad || !datos || busy} aria-busy={busy} onClick={sigue}>{busy ? "Guardando…" : "Continuar"}</button>
      <Link className="b b-text" href="/ajustes">No doy permiso: exportar o borrar mis datos</Link></div></main>;
}
