"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { C, PROFILES, cleanConfig, profileConfig, soloEsencial } from "@midia/core";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { saveConfig, session } from "../../lib/account";
import { OBJ, olvidaPerfil, perfilVisto } from "../../lib/perfiles";

/** Entrada de una sola pregunta: eliges cómo es tu día y ya estás dentro, con lo esencial. «Empezar de cero» sigue en Crecimiento, donde se eligen los hábitos. El resto llega con el onboarding completo (config/setup.ts). */
export default function Onboarding() {
  const r = useRouter(), [busy, setBusy] = useState(""), [err, setErr] = useState(""), [visto, setVisto] = useState("");
  useEffect(() => { if (C.onboarded) r.replace("/personalizar"); setVisto(perfilVisto()); }, []); // eslint-disable-line
  const entra = async (id: string) => { setBusy(id); setErr(""); try {
    const s = await session(); if (!s) { r.replace("/acceso"); return; }
    const c = soloEsencial(profileConfig(id));
    await saveConfig(s.id, cleanConfig({ ...c, features: { ...c.features, tutor: false }, onboarded: true }));
    olvidaPerfil(); try { localStorage.removeItem("hwPref"); } catch { /* sin almacenamiento */ } // los pesos cambiados en este navegador con otra cuenta no pasan a la nueva
    r.replace(id === "libre" ? "/crecimiento" : "/");
  } catch { setErr("No se ha podido guardar. Inténtelo de nuevo."); setBusy(""); } };
  return <main><h1>¿Cómo es su día?</h1><p className="sub">Toque lo que más se le parezca y entrará en la aplicación. Todo se puede cambiar después.</p>{err && <p className="msg" role="alert">{err}</p>}
    <section className="card"><ul style={{ display: "grid", gap: 8 }}>{[...PROFILES].sort((a, b) => +(b.id === visto) - +(a.id === visto)).map((p) => <li key={p.id}><button type="button" className="op op-o" disabled={!!busy} aria-busy={busy === p.id} onClick={() => entra(p.id)}>
      <Objeto3D kind={OBJ[p.id] ?? "estrella"} level={busy === p.id ? 1 : 0.6} size={64} /><span><b>{p.name}</b><br /><small>{busy === p.id ? "Preparando la aplicación…" : p.id === visto ? "El que probó en la portada. " + p.desc : p.desc}</small></span></button></li>)}</ul></section></main>;
}
