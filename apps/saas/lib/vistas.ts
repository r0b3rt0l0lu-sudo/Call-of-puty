/** Pantallas que ya se han abierto durante los primeros días: la guía da esos pasos por hechos. */
// shortcut: solo en este dispositivo; en otro se repetiría como mucho algún paso de la guía. Pasarlo a la cuenta si molesta.
const K = "light:vistas";
export const vistas = (): string[] => { try { const v = JSON.parse(localStorage.getItem(K) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
export const vista = (id: string) => { const l = vistas(); if (!l.includes(id)) try { localStorage.setItem(K, JSON.stringify([...l, id])); } catch { /* sin almacenamiento */ } };
export const olvidaVistas = () => { try { localStorage.removeItem(K); } catch { /* nada que borrar */ } };
