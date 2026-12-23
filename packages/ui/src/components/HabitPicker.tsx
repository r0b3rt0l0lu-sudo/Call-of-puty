"use client";
import { useState } from "react";
import { ud, ICON_AREAS, iconFor, type AppConfig } from "@midia/core";
import Objeto3D from "./Objeto3D";
// Los hábitos que ya se siguen: orden, nombre, icono, meta y mínimo. Se eligen y se crean en Crecimiento.
export const MIN_HABITS = 3;
type Cfg = Pick<AppConfig, "habits" | "habitIcons" | "habitGoals" | "habitMin">;
const slug = () => "h" + Math.random().toString(36).slice(2, 9).padEnd(7, "0"); // deSerie reconoce los propios por esta forma
/** Reduce la imagen subida a 96×96 PNG (cabe de sobra en el límite de 16 KB). */
async function shrink(f: File): Promise<string | null> {
  if (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 4_000_000) return null;
  const bmp = await createImageBitmap(f), c = document.createElement("canvas"); c.width = c.height = 96;
  const x = c.getContext("2d")!, s = Math.min(bmp.width, bmp.height); x.drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, 96, 96);
  const u = c.toDataURL("image/png"); return u.length <= 15000 ? "img:" + u : "img:" + c.toDataURL("image/webp", 0.8);
}
const MAL = "La imagen debe ser PNG, JPG o WebP y ocupar menos de 4 MB.";
const Iconos = ({ v, elige, falla }: { v: string; elige: (k: string) => void; falla: (e: string) => void }) => {
  const sube = async (f?: File) => { if (!f) return; const u = await shrink(f).catch(() => null); if (u) { falla(""); elige(u); } else falla(MAL); };
  return <><div className="pick" style={{ width: "100%" }}>{ICON_AREAS.flatMap(([, k]) => k).map((k) => <button key={k} type="button" aria-pressed={v === k} aria-label={`Icono ${k}`} onClick={() => elige(k)}><Objeto3D kind={k} level={v === k ? 1 : 0.5} size={52} inv={v === k} /></button>)}</div>
    <label className="btn" style={{ display: "inline-flex", alignItems: "center", cursor: "pointer" }}>Subir imagen<input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => sube(e.target.files?.[0])} /></label></>;
};
/** Un hábito propio: nombre e icono del catálogo o imagen subida. */
export function CrearHabito({ onCrea }: { onCrea: (id: string, nombre: string, icono: string) => void }) {
  const [name, setName] = useState(""), [icon, setIcon] = useState("estrella"), [err, setErr] = useState("");
  const add = () => { const l = name.trim().slice(0, 80); if (l) { onCrea(slug(), l, icon); setName(""); setIcon("estrella"); } };
  return <><form className="hsel" onSubmit={(e) => { e.preventDefault(); add(); }}><Objeto3D kind={icon} level={0.7} size={56} /><input type="text" value={name} maxLength={80} placeholder="Nombre del hábito" aria-label="Nombre del hábito propio" onChange={(e) => setName(e.target.value)} /><button type="submit" className="btn" disabled={!name.trim()}>Crear</button></form>
    <details><summary style={{ minHeight: 44, display: "flex", alignItems: "center", cursor: "pointer" }}>Elegir icono o subir uno propio</summary><Iconos v={icon} elige={setIcon} falla={setErr} /></details>
    {err && <p className="msg" role="alert">{err}</p>}</>;
}
export default function HabitPicker({ habits, icons = {}, goals = {}, mins = {}, onChange }: { mins?: Record<string, string>; habits: [string, string][]; icons?: Record<string, string>; goals?: Record<string, { n: number; unit: string }>; onChange: (c: Cfg) => void }) {
  const [err, setErr] = useState(""), [editing, setEditing] = useState<string | null>(null);
  const set = (h: [string, string][], ic: Record<string, string>, g = goals) => onChange({ habits: h, habitIcons: ic, habitGoals: g });
  const setMin = (id: string, v: string) => onChange({ habits, habitIcons: icons, habitGoals: goals, habitMin: { ...mins, [id]: v.slice(0, 30) } });
  const setGoal = (id: string, n: number, unit: string) => { const { [id]: _, ...rest } = goals; set(habits, icons, n >= 2 ? { ...rest, [id]: { n: Math.min(999, n), unit } } : rest); };
  return <div>
    {habits.length < MIN_HABITS && <p className="sub" role="status">{ud(`Son necesarios al menos ${MIN_HABITS} (lleva ${habits.length}).`, `Son necesarios al menos ${MIN_HABITS} (llevas ${habits.length}).`)}</p>}
    <ul>{habits.map(([id, l], i) => <li key={id} className="hsel">
        <button type="button" className="hobj" style={{ width: 56 }} aria-label={`Cambiar icono de ${l}`} onClick={() => setEditing(editing === id ? null : id)}><Objeto3D kind={iconFor(id, l, icons)} level={1} size={52} /></button>
        <input type="text" value={l} maxLength={80} aria-label={`Nombre de ${id}`} onChange={(e) => set(habits.map(([k, v]) => (k === id ? [k, e.target.value] : [k, v])), icons)} />
        {i > 0 && <button type="button" className="ib" aria-label={`Subir ${l}`} onClick={() => { const h = [...habits]; [h[i - 1], h[i]] = [h[i], h[i - 1]]; set(h, icons); }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 19V5M6 11l6-6 6 6" /></svg></button>}
        <button type="button" className="del" aria-label={`Quitar ${l}`} onClick={() => { const { [id]: _, ...rest } = icons, { [id]: __, ...g } = goals; set(habits.filter(([k]) => k !== id), rest, g); }}>×</button>
        <details className="hs-m"><summary>{goals[id] ? `Meta: ${goals[id].n} ${goals[id].unit}` : mins[id] ? `Mínimo: ${mins[id]}` : "Añadir meta o versión mínima"}</summary>
        <span className="row" style={{ width: "100%", gap: 6 }}><input type="number" inputMode="numeric" min={2} max={999} style={{ width: 84 }} placeholder="Meta" aria-label={`Meta numérica de ${l} (vacío: hecho o no hecho)`} value={goals[id]?.n ?? ""} onChange={(e) => setGoal(id, +e.target.value, goals[id]?.unit ?? "")} />
          <input type="text" maxLength={12} style={{ flex: 1 }} placeholder="Unidad (min, páginas…)" aria-label={`Unidad de ${l}`} disabled={!goals[id]} value={goals[id]?.unit ?? ""} onChange={(e) => setGoal(id, goals[id].n, e.target.value)} /></span>
        <input type="text" maxLength={30} placeholder="Mínimo aceptable (5 minutos)" aria-label={`Versión mínima de ${l}`} disabled={!!goals[id]} value={mins[id] ?? ""} onChange={(e) => setMin(id, e.target.value)} /></details>
        {editing === id && <Iconos v={iconFor(id, l, icons)} elige={(k) => { set(habits, { ...icons, [id]: k }); setEditing(null); }} falla={setErr} />}
      </li>)}</ul>
    {err && <p className="msg" role="alert">{err}</p>}
  </div>;
}
