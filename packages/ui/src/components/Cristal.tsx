"use client";
import { useEffect, useRef } from "react";
import { refracta } from "../lib/refraccion";
/** Hoja de cristal líquido sobre la pantalla. <dialog> nativo: foco dentro, Escape y toque fuera la cierran. */
export default function Cristal({ label, onClose, cierra = "Cerrar", children }: { label: string; cierra?: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; d.showModal(); return refracta(d); }, []);
  return <dialog ref={ref} className="hoja cristal" aria-label={label} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()}><div>{children}
    <form method="dialog"><button className="b b-tonal">{cierra}</button></form></div></dialog>;
}
