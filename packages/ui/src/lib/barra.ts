import { C, TABS_BASE, TABS_LIGHT, enLight } from "@midia/core";
export const BLOQUEO = "/bloqueo";
/** Dentro de la app de Android que tiene Bloqueo: ella abre Ritmia con ?app= y lib/puenteBoot.ts (SaaS) lo apunta para esta ventana. */
export const enAndroid = () => { try { return !!sessionStorage.getItem("app"); } catch { return false; } };
/** Bloqueo es de la app de Android y de la versión total: los primeros días no sale. */
export const conBloqueo = () => enAndroid() && !enLight();
/** Las secciones entre Hoy y Más. Con Bloqueo, va en el centro y la tercera elegida pasa a Más. */
export const barra = () => { const l = enLight() ? TABS_LIGHT : C.tabs ?? TABS_BASE; return conBloqueo() ? [l[0], BLOQUEO, l[1]] : l; };
/** Sin sitio en la barra, el Coach cuelga de Crecimiento. Los primeros días sigue en Más. */
export const coachEnCrecimiento = () => { const l = barra(); return !enLight() && l.includes("/crecimiento") && !l.includes("/coach"); };
