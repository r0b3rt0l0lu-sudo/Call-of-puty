export type Task = { text: string; done: boolean; imp?: 1 | 2 | 3; from?: string; q?: string };
export type Day = {
  habits?: Record<string, boolean>; tasks?: Task[]; answers?: Record<string, "si" | "no">;
  saved?: Record<string, boolean>; carried?: boolean; carriedKeys?: string[]; hw?: Record<string, number>;
  hours?: { et?: number; ep?: number; at?: number; ap?: number };
  edits?: { on: string; at: number; reason: string }[];
  [k: string]: unknown;
};
export type Days = Record<string, Day>;
export const DEFAULT_HABIT_WEIGHTS: Record<string, number> = { estudio: 3, deporte: 3, aleman: 2, lectura: 2, comunicacion: 2, skincare: 1, agua: 1 };
export const RANKS: [number, string][] = [[9, "Día legendario 🏆"], [7.5, "Gran día 🔥"], [6, "Buen día 💪"], [4, "Día a medias 🌱"], [2, "Día flojo 🌧️"], [0, "Día de arranque 🚀"]];
