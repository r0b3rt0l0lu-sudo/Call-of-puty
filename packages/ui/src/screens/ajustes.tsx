"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Interruptor from "../components/Interruptor";
import { C, COLLECTIONS, importExport } from "@midia/core";
import { loadCol, putDoc } from "../lib/store";
import { loadTheme, saveTheme, type Theme } from "../lib/theme";
export default function Ajustes({ top, bottom }: { top?: React.ReactNode; bottom?: React.ReactNode } = {}) {
  const [msg, setMsg] = useState<string[]>([]), [th, setTh] = useState<Theme>({ mode: "auto" });
  useEffect(() => setTh(loadTheme()), []);
  const up = (n: Partial<Theme>) => { const t = { ...th, ...n }; setTh(t); saveTheme(t); };
  const exportar = async () => {
    const out: Record<string, any> = { perfil: C }; // hábitos, cuestionario, objetivo, firma y permisos; al importar no se toca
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
  return <main><header className="dh"><Link className="ib" href="/mas" aria-label="Volver a Más"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M19 12H5M11 6l-6 6 6 6" /></svg></Link><h1 className="hl" style={{ flex: 1 }}>Ajustes</h1></header>
    {top}
    <p className="lb">Apariencia</p>
    <div className="group">
      <div className="ar"><svg className="ic" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9Z" /></svg><div className="ar-t"><b>Tema</b><div className="ar-s" role="group" aria-label="Modo">{([["auto", "Automático"], ["light", "Claro"], ["dark", "Oscuro"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={th.mode === k} onClick={() => up({ mode: k })}>{l}</button>)}</div></div></div>
      <div className="ar"><svg className="ic" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 18 8 6l5 12M4.700 14h6.600M15 18l3-7 3 7M16 16h4" /></svg><div className="ar-t"><b>Tamaño del texto</b><div className="ar-s" role="group" aria-label="Tamaño del texto">{([[undefined, "Normal"], [1, "Grande"], [2, "Muy grande"]] as const).map(([k, l]) => <button key={l} type="button" aria-pressed={th.txt === k} onClick={() => up({ txt: k })}>{l}</button>)}</div></div></div>
      <div className="ar"><svg className="ic" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 12h4l3-8 4 16 3-8h4" /></svg><div className="ar-t"><b>Reducir movimiento</b><span className="lb">Sin animaciones</span></div><Interruptor on={!!th.rm} onChange={(v) => up({ rm: v })} label="Reducir movimiento" /></div>
    </div>
    <p className="lb">Datos</p>
    <div className="group">
      <button className="ar" onClick={exportar}><svg className="ic" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 4v11m-4-4 4 4 4-4M5 20h14" /></svg><span className="ar-t"><b>Exportar datos</b><span className="lb">Una copia de todo en un archivo</span></span></button>
      <label className="ar"><svg className="ic" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 15V4m-4 4 4-4 4 4M5 20h14" /></svg><span className="ar-t"><b>Importar datos</b><span className="lb">Desde una copia exportada antes. Lo que coincida se sustituye por lo de la copia</span></span><input type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && importar(e.target.files[0])} /></label>
    </div>
    {msg.map((m, i) => <p key={i} className="chip" role="status" style={{ whiteSpace: "normal", padding: "8px 0" }}>{m}</p>)}
    {bottom}
  </main>;
}
