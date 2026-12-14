"use client";
import { useEffect } from "react";
// Inclinación 3D de las tarjetas con el puntero/dedo. Se desactiva con prefers-reduced-motion.
export default function Tilt() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let el: HTMLElement | null = null;
    const reset = () => { el?.style.removeProperty("--rx"); el?.style.removeProperty("--ry"); el = null; };
    const move = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest?.(".tilt") as HTMLElement | null;
      if (t !== el) { reset(); el = t; }
      if (!t) return;
      const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      t.style.setProperty("--ry", `${(x * 6).toFixed(2)}deg`); t.style.setProperty("--rx", `${(-y * 4).toFixed(2)}deg`);
    };
    document.addEventListener("pointermove", move); document.addEventListener("pointerleave", reset); document.addEventListener("pointerup", reset);
    return () => { document.removeEventListener("pointermove", move); document.removeEventListener("pointerleave", reset); document.removeEventListener("pointerup", reset); };
  }, []);
  return null;
}
