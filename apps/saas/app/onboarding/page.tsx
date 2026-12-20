"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import HabitPicker, { MIN_HABITS } from "@midia/ui/components/HabitPicker";
import { AM_STEPS, C, PROFILES, profileConfig, PM_STEPS, HABIT_SUGGESTIONS, QUESTION_SUGGESTIONS, SAAS_DEFAULT, SETUP_STEPS, TENT_NAMES, cleanConfig, newSetup, type AppConfig } from "@midia/core";
import { saveConfig, session } from "../../lib/account";

const STEPS = ["Hábitos", "Preguntas", "Tentaciones", "Semana", "Idioma y gimnasio", "IA", "Rutinas", "Listo"], TONES = ["cercano y directo", "suave y motivador", "exigente", "con humor"], LANGS = ["inglés", "alemán", "francés", "italiano", "portugués", "otro"], DAYS = ["D", "L", "M", "X", "J", "V", "S"];
type Pair = [string, string];
/** Lista editable: sugerencias marcables + añadir propios + quitar. */
function PairList({ label, list, sugg, onChange }: { label: string; list: Pair[]; sugg: Pair[]; onChange: (l: Pair[]) => void }) {
  const [t, setT] = useState(""); const has = (k: string) => list.some((x) => x[0] === k);
  return <div><fieldset style={{ border: 0, padding: 0 }}><legend className="sub">Sugerencias</legend>{sugg.map(([k, l]) => <label key={k} className="row"><input type="checkbox" checked={has(k)} onChange={(e) => onChange(e.target.checked ? [...list, [k, l]] : list.filter((x) => x[0] !== k))} /><span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="label">{l}</span></label>)}</fieldset>
    <ul>{list.filter(([k]) => !sugg.some((s) => s[0] === k)).map(([k, l]) => <li key={k} className="row"><span className="label">{l}</span><button type="button" className="del" aria-label={`Quitar ${l}`} onClick={() => onChange(list.filter((x) => x[0] !== k))}>×</button></li>)}</ul>
    <form className="add" onSubmit={(e) => { e.preventDefault(); const v = t.trim().slice(0, 80); if (v) { onChange([...list, ["c" + Date.now().toString(36), v]]); setT(""); } }}><input value={t} onChange={(e) => setT(e.target.value)} placeholder={`Añadir ${label}`} aria-label={`Añadir ${label}`} maxLength={80} /><button type="submit">Añadir</button></form></div>;
}
export default function Onboarding() {
  const r = useRouter(), [i, setI] = useState(0), [cfg, setCfg] = useState<AppConfig>(C.onboarded ? C : SAAS_DEFAULT), [uid, setUid] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState(!!C.onboarded), [only, setOnly] = useState<number | null>(null);
  useEffect(() => { session().then((s) => s && setUid(s.id)); const p = new URLSearchParams(location.search).get("paso"); if (p != null && +p >= 0 && +p < STEPS.length) { setOnly(+p); setI(+p); } }, []);
  const up = (p: Partial<AppConfig>) => setCfg((c) => ({ ...c, ...p }));
  const finish = async () => { setBusy(true); setErr(""); try {
    // entrada corta: lo demás llega como "siguiente paso" en Hoy; el asistente completo lo da todo por hecho
    const prev = cfg.setup ?? (C.onboarded ? undefined : newSetup()), st = SETUP_STEPS.find((p) => p.step === only);
    const setup = !prev ? undefined : only == null ? { ...prev, done: SETUP_STEPS.map((p) => p.id) } : st ? { ...prev, done: [...new Set([...prev.done, st.id])] } : prev;
    await saveConfig(uid, cleanConfig({ ...cfg, onboarded: true, setup })); r.replace("/"); } catch { setErr("No se pudo guardar. Inténtalo de nuevo."); setBusy(false); } };
  const tent = cfg.pepis.filter((p) => p[0] !== "liar"), setTent = (l: [string, string][]) => up({ pepis: [...l.map(([k, t]) => [k, "•", t] as [string, string, string]), ...cfg.pepis.filter((p) => p[0] === "liar")] });
  if (!picked) return <main><h1>¿Cómo es tu día?</h1><p className="sub">Elige un punto de partida. Luego podrás cambiarlo todo.</p>
    <section className="card"><ul style={{ listStyle: "none", margin: 0, padding: 12, display: "grid", gap: 8 }}>{PROFILES.map((p) => <li key={p.id}><button type="button" className="b b-tonal" style={{ width: "100%", minHeight: 64, justifyContent: "flex-start", textAlign: "left", flexDirection: "column", alignItems: "flex-start", gap: 2, padding: "10px 16px", height: "auto" }} onClick={() => { setCfg(profileConfig(p.id)); setPicked(true); setOnly(0); setI(0); }}><b>{p.emoji} {p.name}</b><br /><small>{p.desc}</small></button></li>)}</ul></section></main>;
  return <main><h1>{only === 0 && !C.onboarded ? "Tus hábitos" : only != null ? STEPS[i] : "Configura tu día"}</h1><p className="sub" role="status">{only === 0 && !C.onboarded ? "Ya hemos marcado los de tu perfil. Quita o añade los que quieras; podrás cambiarlos cuando quieras." : only != null ? "Un solo ajuste; vuelves a Hoy al guardar." : `Paso ${i + 1} de ${STEPS.length}: ${STEPS[i]}`}</p>
    <section className="card">
      {i === 0 && <><h2>¿Qué hábitos quieres seguir?</h2><HabitPicker habits={cfg.habits} icons={cfg.habitIcons} goals={cfg.habitGoals} mins={cfg.habitMin} onChange={(c) => up(c)} /></>}
      {i === 1 && <><h2>Preguntas de cada noche (sí/no)</h2><PairList label="pregunta" list={cfg.questions} sugg={QUESTION_SUGGESTIONS} onChange={(l) => up({ questions: l })} /></>}
      {i === 2 && <><h2>{cfg.tentName ?? "Tentaciones"}: lo que quieres evitar</h2>
        <div className="add" style={{ flexWrap: "wrap" }} role="group" aria-label="Cómo llamarlas">{TENT_NAMES.map((n) => <button key={n} type="button" aria-pressed={cfg.tentName === n} onClick={() => up({ tentName: n })}>{n}</button>)}</div>
        <PairList label="tentación" list={tent.map(([k, , l]) => [k, l] as Pair)} sugg={[]} onChange={setTent} />
        <label className="row"><input type="checkbox" checked={cfg.pepis.some((p) => p[0] === "liar")} onChange={(e) => up({ pepis: e.target.checked ? [...cfg.pepis, ["liar", "🤥", "Mentir"]] : cfg.pepis.filter((p) => p[0] !== "liar") })} /><span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="label">Seguir también las mentiras (con sus preguntas diarias)</span></label></>}
      {i === 3 && <><h2>Áreas de tu semana</h2><PairList label="área" list={cfg.weekCats} sugg={SAAS_DEFAULT.weekCats} onChange={(l) => up({ weekCats: l })} /></>}
      {i === 4 && <><h2>Idioma que quieres aprender</h2><div className="add" style={{ flexWrap: "wrap" }} role="group" aria-label="Idioma">{LANGS.map((l) => <button key={l} type="button" aria-pressed={cfg.lang?.name === l} onClick={() => up({ lang: { name: l } })}>{l}</button>)}</div>
        <div className="hrs"><label>Etiqueta de agradecer<input value={cfg.thanksLabel} maxLength={40} onChange={(e) => up({ thanksLabel: e.target.value })} /></label></div>
        <h2>Días de gimnasio</h2><div className="add" role="group" aria-label="Días de gimnasio">{DAYS.map((d, n) => <button key={n} type="button" aria-pressed={!!cfg.gymDays?.includes(n)} aria-label={["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][n]} onClick={() => up({ gymDays: cfg.gymDays?.includes(n) ? cfg.gymDays.filter((x) => x !== n) : [...(cfg.gymDays ?? []), n] })}>{d}</button>)}</div></>}
      {i === 5 && <><h2>Cómo quieres que te hable la IA</h2><div className="add" style={{ flexWrap: "wrap" }} role="group" aria-label="Tono">{TONES.map((t) => <button key={t} type="button" aria-pressed={cfg.ai?.tone === t} onClick={() => up({ ai: { tone: t } })}>{t}</button>)}</div>
        <label className="row"><input type="checkbox" checked={cfg.features?.tutor !== false} onChange={(e) => up({ features: { ...cfg.features, tutor: e.target.checked } })} /><span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="label">Tutor de idiomas</span></label>
        <label className="row"><input type="checkbox" checked={cfg.features?.resumen !== false} onChange={(e) => up({ features: { ...cfg.features, resumen: e.target.checked } })} /><span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="label">Resumen de hoy</span></label></>}
      {i === 6 && <><h2>Tus rutinas</h2><p className="sub">Elige qué pasos quieres en cada rutina y añade los tuyos.</p>
        {(["am", "pm"] as const).map((r) => { const rc = cfg.routine?.[r] ?? {}, setR = (v: Partial<typeof rc>) => up({ routine: { ...cfg.routine, [r]: { ...rc, ...v } } });
          return <fieldset key={r} style={{ border: 0, padding: "0 14px" }}><legend><b>{r === "am" ? "Mañana" : "Noche"}</b></legend>
            {(r === "am" ? AM_STEPS : PM_STEPS).map(([k, l]) => <label key={k} className="row"><input type="checkbox" checked={!rc.off?.includes(k)} onChange={(e) => setR({ off: e.target.checked ? (rc.off ?? []).filter((x) => x !== k) : [...(rc.off ?? []), k] })} /><span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="label">{l}</span></label>)}
            {(rc.custom ?? []).map(([k, l]) => <div key={k} className="add"><span className="label" style={{ flex: 1 }}>{l}</span><button type="button" aria-label={`Quitar ${l}`} onClick={() => setR({ custom: (rc.custom ?? []).filter((c) => c[0] !== k) })}>✕</button></div>)}
            <form className="add" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget, inp = f.elements.namedItem("n") as HTMLInputElement, t = inp.value.trim(); if (t && (rc.custom ?? []).length < 6) { setR({ custom: [...(rc.custom ?? []), ["c" + Date.now().toString(36), t.slice(0, 80)]] }); inp.value = ""; } }}>
              <input name="n" maxLength={80} aria-label={`Paso propio (${r === "am" ? "mañana" : "noche"})`} placeholder="Añadir paso propio…" /><button type="submit">Añadir</button></form></fieldset>; })}
        <div className="hrs"><label>Minutos de estiramiento<input type="number" min={1} max={30} inputMode="numeric" value={cfg.routine?.stretchMin ?? 5} onChange={(e) => up({ routine: { ...cfg.routine, stretchMin: Math.min(30, Math.max(1, +e.target.value || 5)) } })} /></label></div></>}
      {i === 7 && <><h2>Todo listo</h2><ul style={{ padding: "0 14px" }}><li>{cfg.habits.length} hábitos · {cfg.questions.length} preguntas</li><li>{tent.length} tentaciones · {cfg.weekCats.length} áreas semanales</li><li>Idioma: {cfg.lang?.name} · IA: {cfg.ai?.tone}</li></ul><p className="sub">Podrás cambiarlo cuando quieras desde Ajustes.</p></>}
      {err && <p className="msg" role="alert">{err}</p>}
      {only != null ? <div className="add" style={{ position: "sticky", bottom: 12, padding: "0 0 4px", zIndex: 2 }}><button type="button" className="b b-fill" disabled={busy || !uid || (i === 0 && cfg.habits.length < MIN_HABITS) || (i === 1 && !cfg.questions.length)} onClick={finish}>{busy ? "Guardando…" : C.onboarded ? "Guardar" : "Empezar"}</button>{C.onboarded && <button type="button" onClick={() => r.replace("/")}>Cancelar</button>}</div> :
      <div className="add"><button type="button" disabled={i === 0} onClick={() => setI(i - 1)}>Atrás</button>{i < STEPS.length - 1 ? <button type="button" disabled={(i === 0 && cfg.habits.length < MIN_HABITS) || (i === 1 && !cfg.questions.length)} onClick={() => setI(i + 1)}>Siguiente</button> : <button type="button" disabled={busy || !uid} onClick={finish}>{busy ? "Guardando…" : "Empezar"}</button>}</div>}</section></main>;
}
