"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { C, PROFILES, TONO_BASE, TONO_TU, cleanConfig, newSetup, profileConfig, soloEsencial, type AppConfig } from "@midia/core";
import Interruptor from "@midia/ui/components/Interruptor";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { saveConfig, session } from "../../lib/account";
import { OBJ } from "../../lib/perfiles";

/** Entrada de un toque: eliges cómo es tu día y ya estás dentro. «Empezar de cero» sigue en Crecimiento, donde se eligen los hábitos. Lo demás vive en Personalizar. */
export default function Onboarding() {
  const r = useRouter(), [busy, setBusy] = useState(""), [err, setErr] = useState(""), [trato, setTrato] = useState<"usted" | "tu">("usted"), [idioma, setIdioma] = useState(false), [todo, setTodo] = useState(true);
  const de = (usted: string, tu: string) => (trato === "tu" ? tu : usted); // aún no hay configuración guardada: manda lo elegido aquí
  useEffect(() => { if (C.onboarded) r.replace("/personalizar"); }, []); // eslint-disable-line
  const entra = async (c: AppConfig, id: string) => { setBusy(id); setErr(""); try {
    const s = await session(); if (!s) { r.replace("/acceso"); return; }
    await saveConfig(s.id, cleanConfig({ ...(todo ? c : soloEsencial(c)), trato, ai: { tone: trato === "tu" ? TONO_TU : TONO_BASE }, features: { ...(todo ? c : soloEsencial(c)).features, tutor: idioma }, onboarded: true, setup: newSetup() })); r.replace(id === "libre" ? "/crecimiento" : "/");
  } catch { setErr("No se ha podido guardar. Inténtelo de nuevo."); setBusy(""); } };
  const aviso = err && <p className="msg" role="alert">{err}</p>;
  return <main><h1>{de("¿Cómo es su día?", "¿Cómo es tu día?")}</h1><p className="sub">{de("Elija lo que más se le parezca para empezar. Después podrá cambiarlo todo.", "Elige lo que más se te parezca para empezar. Después podrás cambiarlo todo.")}</p>{aviso}
    <div className="group" style={{ marginBottom: 12 }}><div className="ar"><div className="ar-t"><b>Trato</b><div className="ar-s" role="group" aria-label="Trato">{([["usted", "De usted"], ["tu", "De tú"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={trato === k} onClick={() => setTrato(k)}>{l}</button>)}</div></div></div>
      <div className="ar"><span className="ar-t"><b>Estudio un idioma</b></span><Interruptor on={idioma} onChange={setIdioma} label="Estudio un idioma" /></div>
      <div className="ar"><div className="ar-t"><b>Funciones para empezar</b><span className="lb">{todo ? "Incluye autosugestión, comunicación y exámenes." : de("Sin autosugestión ni comunicación. Los exámenes se quedan solo si estudia.", "Sin autosugestión ni comunicación. Los exámenes se quedan solo si estudias.")} Se puede cambiar después.</span>
        <div className="ar-s" role="group" aria-label="Funciones para empezar">{([[true, "Todas"], [false, "Solo lo esencial"]] as const).map(([k, l]) => <button key={l} type="button" aria-pressed={todo === k} onClick={() => setTodo(k)}>{l}</button>)}</div></div></div></div>
    <section className="card"><ul style={{ display: "grid", gap: 8 }}>{PROFILES.map((p) => <li key={p.id}><button type="button" className="op op-o" disabled={!!busy} aria-busy={busy === p.id} onClick={() => entra(profileConfig(p.id), p.id)}>
      <Objeto3D kind={OBJ[p.id] ?? "estrella"} level={busy === p.id ? 1 : 0.6} size={64} /><span><b>{p.name}</b><br /><small>{busy === p.id ? "Preparando la aplicación…" : p.desc}</small></span></button></li>)}</ul></section></main>;
}
