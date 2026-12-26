"use client";
import Cabecera from "../components/Cabecera";
import { useEffect, useState } from "react";
import { habitIds, questionIds, C, CHESTS, HAIRC, HAIRS, ITEMS, RARITY, SKINS, SLOTS, earned, newAvatar, openChest, type Avatar, type Item, type Slot } from "@midia/core";
import { useDays } from "../lib/useDays";
import { loadCol, putDoc } from "../lib/store";

const H = habitIds, Q = questionIds, byId = (id?: string) => ITEMS.find((i) => i.id === id);
const col = (av: Avatar, s: Slot) => { const c = byId(av.eq[s])?.c; return c && c !== "none" ? c : null; };
function Fig({ av, mood }: { av: Avatar; mood?: number }) {
  const skin = SKINS[av.base.skin] ?? SKINS[1], hc = HAIRC[av.base.hairc] ?? HAIRC[0], bg = col(av, "fondo") ?? "#CDEFE3", sm = (mood ?? 3) >= 3;
  return <svg viewBox="0 0 120 160" role="img" aria-label="Tu personaje" style={{ width: 160, height: 213 }}>
    <rect width="120" height="160" rx="16" fill={bg} />
    {col(av, "accesorio") && byId(av.eq.accesorio)?.name === "Alas" && <path d="M20 70 Q0 40 25 30 Q35 55 45 70Z M100 70 Q120 40 95 30 Q85 55 75 70Z" fill="#fff" opacity=".9" />}
    {col(av, "accesorio") && byId(av.eq.accesorio)?.name === "Capa" && <path d="M38 62 L82 62 L92 130 L28 130Z" fill={col(av, "accesorio")!} />}
    <rect x="42" y="112" width="14" height="30" fill={col(av, "pantalon") ?? "#34527E"} /><rect x="64" y="112" width="14" height="30" fill={col(av, "pantalon") ?? "#34527E"} />
    <rect x="38" y="140" width="20" height="9" rx="4" fill={col(av, "calzado") ?? "#EFEFEF"} /><rect x="62" y="140" width="20" height="9" rx="4" fill={col(av, "calzado") ?? "#EFEFEF"} />
    <rect x="36" y="62" width="48" height="54" rx="10" fill={col(av, "camiseta") ?? "#F4F4F4"} />
    <rect x="22" y="64" width="14" height="40" rx="7" fill={skin} /><rect x="84" y="64" width="14" height="40" rx="7" fill={skin} />
    {byId(av.eq.accesorio)?.name === "Bufanda" && <rect x="42" y="56" width="36" height="9" rx="4" fill={col(av, "accesorio")!} />}
    {byId(av.eq.accesorio)?.name === "Collar" && <circle cx="60" cy="68" r="4" fill={col(av, "accesorio")!} />}
    <circle cx="60" cy="40" r="24" fill={skin} />
    {av.base.hair !== "ninguno" && av.base.hair !== "rapado" && <path d={av.base.hair === "largo" ? "M34 40 Q34 12 60 12 Q86 12 86 40 L86 70 L78 70 L78 34 L42 34 L42 70 L34 70Z" : av.base.hair === "rizado" ? "M34 36 Q30 10 60 12 Q90 10 86 36 Q76 24 60 26 Q44 24 34 36Z" : "M35 36 Q36 12 60 12 Q84 12 85 36 Q72 26 60 28 Q48 26 35 36Z"} fill={hc} />}
    {byId(av.eq.cabeza)?.name !== "Sin nada" && col(av, "cabeza") && <path d="M34 28 Q60 4 86 28 L86 32 L34 32Z" fill={col(av, "cabeza")!} />}
    <circle cx="51" cy="42" r="3" fill="#222" /><circle cx="69" cy="42" r="3" fill="#222" />
    {byId(av.eq.cara)?.name?.startsWith("Gafas") && <g stroke={col(av, "cara")!} strokeWidth="2.5" fill={byId(av.eq.cara)?.name === "Gafas de sol" ? "#111" : "none"}><circle cx="51" cy="42" r="7" /><circle cx="69" cy="42" r="7" /><path d="M58 42h4" /></g>}
    {byId(av.eq.cara)?.name === "Antifaz" && <rect x="40" y="36" width="40" height="11" rx="5" fill={col(av, "cara")!} />}
    <path d={sm ? "M50 54 Q60 63 70 54" : "M50 60 Q60 52 70 60"} stroke="#7A2E2E" strokeWidth="2.5" fill="none" strokeLinecap="round" /></svg>;
}
export default function Personaje() {
  const { days, ready } = useDays(), [av, setAv] = useState<Avatar>(newAvatar()), [wd, setWd] = useState(0), [res, setRes] = useState(""), [anim, setAnim] = useState(false), [err, setErr] = useState("");
  useEffect(() => { loadCol("avatar").then((a) => a.me && setAv({ ...newAvatar(), ...a.me })).catch(() => {}); loadCol("weeks").then((w) => setWd(Object.values(w as Record<string, any>).reduce((n, x) => n + Object.values(x.cats ?? {}).flat().filter((g: any) => g.done).length + (x.big ?? []).filter((g: any) => g.done).length, 0))).catch(() => {}); }, []);
  const save = (n: Avatar) => { setAv(n); putDoc("avatar", "me", n).then(() => setErr(""), () => setErr("No se pudo guardar.")); };
  const coins = earned(days, H, Q, wd) - av.spent, today = new Date().toISOString().slice(0, 10);
  const open = (k: keyof typeof CHESTS) => { if (coins < CHESTS[k].cost || anim) return; setAnim(true); setRes("");
    setTimeout(() => { const r = openChest(av, k); save(r.av); setRes(`${r.item.name} · ${RARITY[r.item.r]}${r.dup ? ` · repetida, +${r.refund} monedas` : " · nueva"}`); setAnim(false); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 700); };
  if (!ready) return <main aria-busy="true"><p>Cargando…</p></main>;
  const owned = ITEMS.filter((i) => av.inv[i.id]);
  return <main><Cabecera><h1 className="hl">Personaje</h1></Cabecera>
    <section className="card" style={{ textAlign: "center" }}><div className={anim ? "shake" : ""} style={{ display: "inline-block", padding: 10 }}><Fig av={av} mood={(days[today] as any)?.mood} /></div>
      <p><b>{coins}</b> monedas</p>
      <div className="add" style={{ flexWrap: "wrap", justifyContent: "center" }}>{(Object.entries(CHESTS) as [keyof typeof CHESTS, (typeof CHESTS)[keyof typeof CHESTS]][]).map(([k, c]) => <button key={k} disabled={coins < c.cost || anim} onClick={() => open(k)}>Cofre {({ comun: "común", raro: "raro", epico: "épico" } as Record<string, string>)[k]} · {c.cost}</button>)}</div>
      <p role="status" aria-live="polite">{res}</p>{err && <p className="msg" role="alert">{err}</p>}</section>
    <section className="card"><h2>Aspecto</h2><div className="add">
      <select aria-label="Piel" value={av.base.skin} onChange={(e) => save({ ...av, base: { ...av.base, skin: +e.target.value } })}>{SKINS.map((_, i) => <option key={i} value={i}>Piel {i + 1}</option>)}</select>
      <select aria-label="Pelo" value={av.base.hair} onChange={(e) => save({ ...av, base: { ...av.base, hair: e.target.value } })}>{HAIRS.map((h) => <option key={h}>{h}</option>)}</select>
      <select aria-label="Color de pelo" value={av.base.hairc} onChange={(e) => save({ ...av, base: { ...av.base, hairc: +e.target.value } })}>{HAIRC.map((_, i) => <option key={i} value={i}>Color {i + 1}</option>)}</select></div></section>
    <section className="card"><h2>Armario</h2>{SLOTS.map((s) => <div key={s} className="add" style={{ alignItems: "center" }}><span style={{ minWidth: 86, textTransform: "capitalize" }}>{s}</span>
      <select aria-label={`Elegir ${s}`} value={av.eq[s] ?? ""} onChange={(e) => save({ ...av, eq: { ...av.eq, [s]: e.target.value || undefined } })}><option value="">—</option>{owned.filter((i) => i.slot === s).map((i: Item) => <option key={i.id} value={i.id}>{i.name} ({RARITY[i.r]}){av.inv[i.id] > 1 ? ` ×${av.inv[i.id]}` : ""}</option>)}</select></div>)}</section>
    {av.log.length > 0 && <section className="card"><h2>Registro</h2><ul>{av.log.slice(0, 10).map((l, i) => <li key={i} style={{ padding: "2px 0" }}>{l}</li>)}</ul></section>}</main>;
}
