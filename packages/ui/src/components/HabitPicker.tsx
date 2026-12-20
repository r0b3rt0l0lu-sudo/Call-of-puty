"use client";
import { useState } from "react";
import { ICON_AREAS, ICON_DEFAULTS, iconFor, type AppConfig } from "@midia/core";
import Objeto3D from "./Objeto3D";
// Elegir hábitos: mínimo 3, sin máximo. Se parte del catálogo de 35 objetos o se crea uno propio (nombre + icono del catálogo o imagen subida).
export const MIN_HABITS = 3;
type Cfg = Pick<AppConfig, "habits" | "habitIcons" | "habitGoals" | "habitMin">;
const slug = () => "h" + Math.random().toString(36).slice(2, 9);
/** Reduce la imagen subida a 96×96 PNG (cabe de sobra en el límite de 16 KB). */
async function shrink(f: File): Promise<string | null> {
  if (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 4_000_000) return null;
  const bmp = await createImageBitmap(f), c = document.createElement("canvas"); c.width = c.height = 96;
  const x = c.getContext("2d")!, s = Math.min(bmp.width, bmp.height); x.drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, 96, 96);
  const u = c.toDataURL("image/png"); return u.length <= 15000 ? "img:" + u : "img:" + c.toDataURL("image/webp", 0.8);
}
export default function HabitPicker({ habits, icons = {}, goals = {}, mins = {}, onChange }: { mins?: Record<string, string>; habits: [string, string][]; icons?: Record<string, string>; goals?: Record<string, { n: number; unit: string }>; onChange: (c: Cfg) => void }) {
  const [name, setName] = useState(""), [icon, setIcon] = useState("estrella"), [err, setErr] = useState(""), [editing, setEditing] = useState<string | null>(null);
  const has = (id: string) => habits.some(([k]) => k === id), set = (h: [string, string][], ic: Record<string, string>, g = goals) => onChange({ habits: h, habitIcons: ic, habitGoals: g });
  const setMin = (id: string, v: string) => onChange({ habits, habitIcons: icons, habitGoals: goals, habitMin: { ...mins, [id]: v.slice(0, 30) } });
  const setGoal = (id: string, n: number, unit: string) => { const { [id]: _, ...rest } = goals; set(habits, icons, n >= 2 ? { ...rest, [id]: { n: Math.min(999, n), unit } } : rest); };
  const toggle = (kind: string) => { const [id, l] = ICON_DEFAULTS[kind]; if (has(id)) { const { [id]: _, ...rest } = icons; set(habits.filter(([k]) => k !== id), rest); } else set([...habits, [id, l]], { ...icons, [id]: kind }); };
  const add = () => { const l = name.trim().slice(0, 80); if (!l) return; const id = slug(); set([...habits, [id, l]], { ...icons, [id]: icon }); setName(""); setIcon("estrella"); };
  const upload = async (f?: File, id?: string) => { if (!f) return; setErr(""); const u = await shrink(f).catch(() => null); if (!u) return setErr("Usa una imagen PNG, JPG o WebP de menos de 4 MB."); id ? set(habits, { ...icons, [id]: u }) : setIcon(u); };
  const ok = habits.length >= MIN_HABITS;
  return <div>
    <p className="sub" role="status" style={{ color: ok ? "var(--ok)" : undefined }}>{ok ? `✓ ${habits.length} hábitos elegidos. Puedes añadir todos los que quieras.` : `Elige al menos ${MIN_HABITS} (llevas ${habits.length}). No hay máximo.`}</p>
    {ICON_AREAS.map(([area, kinds]) => <section key={area}><h3 style={{ margin: "10px 12px 0", fontSize: 15 }}>{area}</h3>
      <div className="pick">{kinds.map((k) => <button key={k} type="button" aria-pressed={has(ICON_DEFAULTS[k][0])} onClick={() => toggle(k)}><Objeto3D kind={k} level={has(ICON_DEFAULTS[k][0]) ? 1 : 0.6} size={52} />{ICON_DEFAULTS[k][1]}</button>)}</div></section>)}
    <h3 style={{ margin: "14px 12px 0", fontSize: 15 }}>Crear el mío</h3>
    <div className="hsel"><Objeto3D kind={icon} level={0.7} size={44} /><input type="text" value={name} maxLength={80} placeholder="Nombre del hábito" aria-label="Nombre del hábito propio" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} /><button type="button" className="btn" disabled={!name.trim()} onClick={add}>Añadir</button></div>
    <details style={{ margin: "0 12px" }}><summary style={{ minHeight: 44, display: "flex", alignItems: "center", cursor: "pointer" }}>Elegir icono o subir el mío</summary>
      <div className="pick">{ICON_AREAS.flatMap(([, k]) => k).map((k) => <button key={k} type="button" aria-pressed={icon === k} aria-label={`Icono ${k}`} onClick={() => setIcon(k)}><Objeto3D kind={k} level={0.7} size={40} /></button>)}</div>
      <label className="btn" style={{ display: "inline-flex", alignItems: "center", cursor: "pointer" }}>Subir imagen<input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => upload(e.target.files?.[0])} /></label></details>
    {err && <p className="msg" role="alert" style={{ color: "var(--err)", margin: "6px 12px" }}>{err}</p>}
    {habits.length > 0 && <><h3 style={{ margin: "14px 12px 0", fontSize: 15 }}>Mis hábitos ({habits.length})</h3>
      <ul>{habits.map(([id, l]) => <li key={id} className="hsel">
        <button type="button" className="hobj" style={{ width: 56 }} aria-label={`Cambiar icono de ${l}`} onClick={() => setEditing(editing === id ? null : id)}><Objeto3D kind={iconFor(id, l, icons)} level={1} size={36} /></button>
        <input type="text" value={l} maxLength={80} aria-label={`Nombre de ${id}`} onChange={(e) => set(habits.map(([k, v]) => (k === id ? [k, e.target.value] : [k, v])), icons)} />
        <button type="button" className="del" aria-label={`Quitar ${l}`} onClick={() => { const { [id]: _, ...rest } = icons, { [id]: __, ...g } = goals; set(habits.filter(([k]) => k !== id), rest, g); }}>×</button>
        <span className="row" style={{ width: "100%", gap: 6 }}><input type="number" inputMode="numeric" min={2} max={999} style={{ width: 84 }} placeholder="Meta" aria-label={`Meta numérica de ${l} (vacío: hecho o no hecho)`} value={goals[id]?.n ?? ""} onChange={(e) => setGoal(id, +e.target.value, goals[id]?.unit ?? "")} />
          <input type="text" maxLength={12} style={{ flex: 1 }} placeholder="Unidad (min, páginas…)" aria-label={`Unidad de ${l}`} disabled={!goals[id]} value={goals[id]?.unit ?? ""} onChange={(e) => setGoal(id, goals[id].n, e.target.value)} /></span>
        <input type="text" maxLength={30} style={{ width: "100%" }} placeholder="Versión mínima: si no llegas, ¿qué cuenta? (p. ej. 5 minutos)" aria-label={`Versión mínima de ${l}`} disabled={!!goals[id]} value={mins[id] ?? ""} onChange={(e) => setMin(id, e.target.value)} />
        {editing === id && <div className="pick" style={{ position: "static", width: "100%" }}>{ICON_AREAS.flatMap(([, k]) => k).map((k) => <button key={k} type="button" aria-pressed={iconFor(id, l, icons) === k} aria-label={`Icono ${k}`} onClick={() => { set(habits, { ...icons, [id]: k }); setEditing(null); }}><Objeto3D kind={k} level={0.7} size={36} /></button>)}
          <label className="btn" style={{ display: "inline-flex", alignItems: "center", cursor: "pointer" }}>Subir imagen<input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => upload(e.target.files?.[0], id)} /></label></div>}
      </li>)}</ul></>}
  </div>;
}
