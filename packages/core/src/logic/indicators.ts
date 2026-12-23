export type IndCfg = { on: string[] };
export const IND_ALL: [string, string][] = [["pesa", "Pesa (entrenamientos)"], ["libro", "Libro (páginas)"], ["pasaporte", "Pasaporte (idioma)"], ["escudo", "Escudo (días limpios)"], ["planta", "Planta (días buenos)"]];
export const IND_DEFAULT: IndCfg = { on: IND_ALL.map(([k]) => k) };
export const cleanInd = (x: any): IndCfg => ({ on: Array.isArray(x?.on) ? x.on.filter((k: unknown) => IND_ALL.some(([i]) => i === k)) : IND_DEFAULT.on });
