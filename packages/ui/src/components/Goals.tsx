import { useState } from "react";
import type { WGoal } from "@midia/core";

/** Lista de objetivos tickable con alta y baja. */
export default function Goals({ title, list, locked, onChange }: { title: string; list: WGoal[]; locked: boolean; onChange: (l: WGoal[]) => void }) {
  const [t, setT] = useState("");
  return <div>
    <ul>{list.map((g, i) => <li key={i}><label className="row"><input type="checkbox" checked={!!g.done} disabled={locked} onChange={(e) => onChange(list.map((x, j) => (j === i ? { ...x, done: e.target.checked } : x)))} />
      <span className="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span><span className="label">{g.text}</span>
      {!locked && <button type="button" className="del" aria-label={`Borrar ${g.text}`} onClick={(e) => { e.preventDefault(); onChange(list.filter((_, j) => j !== i)); }}>×</button>}</label></li>)}</ul>
    {!locked && <form className="add obj" onSubmit={(e) => { e.preventDefault(); const v = t.trim(); if (v) { onChange([...list, { text: v.slice(0, 140), done: false }]); setT(""); } }}>
      <input value={t} onChange={(e) => setT(e.target.value)} maxLength={140} placeholder="Añadir objetivo" aria-label={`Nuevo objetivo: ${title}`} /><button type="submit">Añadir</button></form>}
  </div>;
}
