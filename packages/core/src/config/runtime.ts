import { PERSONAL } from "./personal";
export type AppConfig = typeof PERSONAL;
/** Configuración viva de la app. En personal es el preset fijo; en la SaaS se sustituye por la del usuario (setConfig) antes de pintar. */
export const C: AppConfig = { ...PERSONAL };
/** Listas de ids con identidad estable: se mutan en sitio para que los `const H = habitIds` de nivel de módulo sigan vigentes. */
export const habitIds: string[] = [], questionIds: string[] = [], catIds: string[] = [];
const sync = () => { habitIds.splice(0, Infinity, ...C.habits.map(([k]) => k)); questionIds.splice(0, Infinity, ...C.questions.map(([k]) => k)); catIds.splice(0, Infinity, ...C.weekCats.map(([k]) => k)); };
sync();
export const setConfig = (c: Partial<AppConfig>) => { Object.assign(C, c); sync(); };
