"use client";
import { useState } from "react";
/** Pregunta de sí o no. Al dar la respuesta buena (`bien`), un reflejo dorado cruza la fila. */
export default function SiNo({ q, v, dis, onChange, bien = "si", medias = false }: { /** Añade «A medias». */ medias?: boolean; q: string; v?: string; dis: boolean; /** Solo llega «medias» si se ofrece. */ onChange: (v: any) => void; bien?: "si" | "no" }) {
  const [k, setK] = useState(0), pulsa = (r: "si" | "no" | "medias") => { if (r === bien && v !== r) { setK(k + 1); navigator.vibrate?.(12); } onChange(r); };
  return <div className="yn">{k > 0 && <i key={k} className="brillo" aria-hidden />}<span className="label">{q}</span><span className="seg" role="group" aria-label={q}>
    <button type="button" aria-pressed={v === "si"} disabled={dis} onClick={() => pulsa("si")}>Sí</button>
    {medias && <button type="button" aria-pressed={v === "medias"} disabled={dis} onClick={() => pulsa("medias")}>A medias</button>}
    <button type="button" aria-pressed={v === "no"} disabled={dis} onClick={() => pulsa("no")}>No</button></span></div>;
}
