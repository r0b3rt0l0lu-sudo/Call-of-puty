"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import HabitPicker, { MIN_HABITS } from "@midia/ui/components/HabitPicker";
import { C, PROFILES, cleanConfig, newSetup, profileConfig, type AppConfig } from "@midia/core";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { saveConfig, session } from "../../lib/account";
import { OBJ } from "../../lib/perfiles";

/** Entrada de un toque: eliges cómo es tu día y ya estás dentro. Solo «Empezar de cero» pide los hábitos. Lo demás vive en Personalizar. */
export default function Onboarding() {
  const r = useRouter(), [cfg, setCfg] = useState<AppConfig | null>(null), [busy, setBusy] = useState(""), [err, setErr] = useState("");
  useEffect(() => { if (C.onboarded) r.replace("/personalizar"); }, []); // eslint-disable-line
  const entra = async (c: AppConfig, id: string) => { setBusy(id); setErr(""); try {
    const s = await session(); if (!s) { r.replace("/acceso"); return; }
    await saveConfig(s.id, cleanConfig({ ...c, onboarded: true, setup: newSetup() })); r.replace("/");
  } catch { setErr("No se pudo guardar. Inténtalo de nuevo."); setBusy(""); } };
  const aviso = err && <p className="msg" role="alert">{err}</p>;
  if (cfg) return <main><h1>Tus hábitos</h1><p className="sub">Quita o añade los que quieras. Podrás cambiarlos siempre.</p>
    <section className="card"><HabitPicker habits={cfg.habits} icons={cfg.habitIcons} goals={cfg.habitGoals} mins={cfg.habitMin} onChange={(x) => setCfg({ ...cfg, ...x })} />{aviso}
      <div className="add" style={{ position: "sticky", bottom: 12, zIndex: 2 }}><button type="button" className="b b-fill" disabled={!!busy || cfg.habits.length < MIN_HABITS} onClick={() => entra(cfg, "libre")}>{busy ? "Guardando…" : "Empezar"}</button><button type="button" disabled={!!busy} onClick={() => setCfg(null)}>Volver</button></div></section></main>;
  return <main><h1>¿Cómo es tu día?</h1><p className="sub">Elige lo que más se parezca y entras. Después podrás cambiarlo todo o sumar otro perfil.</p>{aviso}
    <section className="card"><ul style={{ display: "grid", gap: 8 }}>{PROFILES.map((p) => <li key={p.id}><button type="button" className="op op-o" disabled={!!busy} aria-busy={busy === p.id} onClick={() => (p.id === "libre" ? setCfg(profileConfig(p.id)) : entra(profileConfig(p.id), p.id))}>
      <Objeto3D kind={OBJ[p.id] ?? "estrella"} level={busy === p.id ? 1 : 0.6} size={64} /><span><b>{p.name}</b><br /><small>{busy === p.id ? "Preparando tu día…" : p.desc}</small></span></button></li>)}</ul></section></main>;
}
