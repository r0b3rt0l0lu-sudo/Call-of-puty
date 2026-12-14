"use client";
import { useEffect, useState } from "react";
import { COLLECTIONS, importExport } from "@midia/core";
import { loadCol, putDoc } from "../../lib/store";
import { PRESETS, loadTheme, saveTheme, type Theme } from "../../lib/theme";
export default function Ajustes() {
  const [msg, setMsg] = useState<string[]>([]), [th, setTh] = useState<Theme>({ mode: "auto", preset: "teal" });
  useEffect(() => setTh(loadTheme()), []);
  const up = (n: Partial<Theme>) => { const t = { ...th, ...n }; setTh(t); saveTheme(t); };
  const exportar = async () => {
    const out: Record<string, any> = {};
    for (const c of COLLECTIONS) { try { const v = await loadCol(c); if (Object.keys(v).length) out[c] = v; } catch { /* colección aún sin tabla */ } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: "application/json" }));
    a.download = `mi-dia-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(a.href);
  };
  const importar = async (f: File) => {
    try {
      const { data, counts, warnings } = importExport(JSON.parse(await f.text()));
      for (const [c, docs] of Object.entries(data)) for (const [id, doc] of Object.entries(docs as object)) await putDoc(c, id, doc);
      setMsg([`Importado: ${Object.entries(counts).map(([c, n]) => `${n} ${c}`).join(", ")}.`, ...warnings]);
    } catch (e) { setMsg(["Error: " + (e as Error).message]); }
  };
  return <main><h1>Ajustes</h1>
    <section className="card"><h2>Apariencia</h2>
      <div className="add" role="group" aria-label="Modo">{([["auto", "Auto"], ["light", "Claro"], ["dark", "Oscuro"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={th.mode === k} onClick={() => up({ mode: k })}>{l}</button>)}</div>
      <div className="add" style={{ flexWrap: "wrap" }} role="group" aria-label="Colores">{Object.entries(PRESETS).map(([k, p]) => <button key={k} type="button" aria-pressed={th.preset === k && !th.custom} onClick={() => up({ preset: k, custom: undefined })} style={{ borderLeft: `10px solid ${p.a[0]}` }}>{p.n}</button>)}</div>
      <div className="hrs"><label>Color propio<input type="color" value={th.custom ?? PRESETS[th.preset]?.a[0] ?? "#0E6B64"} onChange={(e) => up({ custom: e.target.value })} /></label></div></section>
    <section className="card"><h2>Tus datos</h2>
      <p className="sub">Exporta todo a un JSON o importa el de la versión anterior. Importar sustituye los documentos con el mismo id (día/semana).</p>
      <p style={{ padding: "0 12px" }}><button className="btn" onClick={exportar}>Exportar JSON</button></p>
      <p style={{ padding: "0 12px" }}><label className="btn" style={{ display: "inline-flex", alignItems: "center" }}>Importar JSON<input type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && importar(e.target.files[0])} /></label></p>
      {msg.map((m, i) => <p key={i} className="msg" role="status">{m}</p>)}</section></main>;
}
