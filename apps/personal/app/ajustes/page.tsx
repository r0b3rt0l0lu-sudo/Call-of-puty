"use client";
import { useState } from "react";
import { COLLECTIONS, importExport } from "@midia/core";
import { loadCol, putDoc } from "../../lib/store";
export default function Ajustes() {
  const [msg, setMsg] = useState<string[]>([]);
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
    <section className="card"><h2>Tus datos</h2>
      <p className="sub">Exporta todo a un JSON o importa el de la versión anterior. Importar sustituye los documentos con el mismo id (día/semana).</p>
      <p style={{ padding: "0 12px" }}><button className="btn" onClick={exportar}>Exportar JSON</button></p>
      <p style={{ padding: "0 12px" }}><label className="btn" style={{ display: "inline-flex", alignItems: "center" }}>Importar JSON<input type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && importar(e.target.files[0])} /></label></p>
      {msg.map((m, i) => <p key={i} className="msg" role="status">{m}</p>)}</section></main>;
}
