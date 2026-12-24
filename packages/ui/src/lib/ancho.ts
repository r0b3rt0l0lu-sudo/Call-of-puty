import { useSyncExternalStore } from "react";
const mq = () => matchMedia("(min-width:1000px)"); // el mismo corte que «Ordenador» en ritmia.css
/** Pantalla de ordenador: las secciones van a un lado y Hoy enseña el día y la parte abierta a la vez. */
export const useAncho = () => useSyncExternalStore((f) => { const m = mq(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, () => mq().matches, () => false);
