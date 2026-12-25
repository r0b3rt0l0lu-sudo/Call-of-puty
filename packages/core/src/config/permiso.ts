import { C, type AppConfig } from "./runtime";

/** Permiso expreso para guardar datos que pueden revelar la salud (RGPD, art. 9) y mayoría de edad. `ia` = día en que se permitió enviar datos a la IA; sin él no se envía nada. */
export type Permiso = { v: string; at: string; ia?: string };
/** Versión del texto aceptado. Cambiarla vuelve a pedir el permiso a todos: solo si cambia para qué se usan los datos o quién los recibe. */
export const PERMISO_V = "2026-12-25";
const dia = (x: unknown) => (/^\d{4}-\d{2}-\d{2}$/.test(String(x)) ? String(x) : undefined);
export const cleanPermiso = (x: any): Permiso | undefined => (dia(x?.v) && dia(x?.at) ? { v: x.v, at: x.at, ...(dia(x.ia) && { ia: x.ia }) } : undefined);
export const hayPermiso = (c: Partial<AppConfig> | null = C) => c?.permiso?.v === PERMISO_V;
export const hayPermisoIA = (c: Partial<AppConfig> | null = C) => hayPermiso(c) && !!c!.permiso!.ia;
