import type { Days } from "../types";
import { notaOf } from "./nota";

export const SLOTS = ["fondo", "camiseta", "pantalon", "calzado", "cabeza", "cara", "accesorio"] as const;
export type Slot = (typeof SLOTS)[number];
export type Rarity = 0 | 1 | 2 | 3; // común, rara, épica, legendaria
export const RARITY = ["Común", "Rara", "Épica", "Legendaria"];
export type Item = { id: string; slot: Slot; name: string; r: Rarity; c: string };
const mk = (slot: Slot, rows: [string, Rarity, string][]): Item[] => rows.map(([name, r, c]) => ({ id: `${slot}:${name.toLowerCase().replace(/\W+/g, "-")}`, slot, name, r, c }));
export const ITEMS: Item[] = [
  ...mk("fondo", [["Cielo", 0, "#BFE3F7"], ["Atardecer", 1, "#F6B58A"], ["Noche", 2, "#2B2D5C"], ["Aurora", 3, "#7AF0C9"], ["Menta", 0, "#CDEFE3"]]),
  ...mk("camiseta", [["Blanca", 0, "#F4F4F4"], ["Azul", 0, "#3B7BD1"], ["Roja", 0, "#D1423B"], ["Verde bosque", 1, "#2F7D4B"], ["Violeta", 1, "#7A4FD1"], ["Dorada", 3, "#E0B22E"]]),
  ...mk("pantalon", [["Vaquero", 0, "#34527E"], ["Negro", 0, "#232323"], ["Caqui", 1, "#B79A63"], ["Granate", 2, "#7A1F3B"], ["Plata", 3, "#B8C2CC"]]),
  ...mk("calzado", [["Blancas", 0, "#EFEFEF"], ["Negras", 0, "#2A2A2A"], ["Rojas", 1, "#C93B3B"], ["Neón", 2, "#40F0A8"], ["Doradas", 3, "#E0B22E"]]),
  ...mk("cabeza", [["Sin nada", 0, "none"], ["Gorra", 0, "#C93B3B"], ["Gorro", 1, "#3B7BD1"], ["Sombrero", 2, "#6B4B2A"], ["Corona", 3, "#E0B22E"]]),
  ...mk("cara", [["Normal", 0, "none"], ["Gafas", 0, "#222"], ["Gafas de sol", 1, "#111"], ["Antifaz", 2, "#6A2DA8"], ["Monóculo", 3, "#E0B22E"]]),
  ...mk("accesorio", [["Nada", 0, "none"], ["Bufanda", 0, "#D1423B"], ["Collar", 1, "#3BB0D1"], ["Capa", 2, "#7A1F3B"], ["Alas", 3, "#FFFFFF"]]),
];
export const CHESTS = { comun: { cost: 100, odds: [75, 22, 3, 0] }, raro: { cost: 250, odds: [40, 45, 13, 2] }, epico: { cost: 600, odds: [0, 40, 45, 15] } } as const;
export const DUP = [20, 50, 120, 300];
export type Avatar = { spent: number; inv: Record<string, number>; eq: Partial<Record<Slot, string>>; base: { skin: number; hair: string; hairc: number }; opened: number; log: string[] };
export const SKINS = ["#F6D7B8", "#E8B98F", "#C98F63", "#9B6A44", "#6B4528"], HAIRC = ["#2A1B10", "#6B4528", "#C9A04B", "#B5391C", "#8A8A8A", "#2E5BD1"], HAIRS = ["corto", "largo", "rizado", "rapado", "ninguno"];
export const newAvatar = (): Avatar => ({ spent: 0, inv: {}, eq: {}, base: { skin: 1, hair: "corto", hairc: 0 }, opened: 0, log: [] });

/** Monedas de un día respondido: round(nota×10) + 2×(hábitos+tareas hechas) + 20 si nota≥9. */
export const dayCoins = (d: Days[string], habits: string[], qs: string[]): number => {
  const n = notaOf(d, habits, qs), done = habits.filter((h) => d.habits?.[h]).length + (d.tasks ?? []).filter((t) => t.done).length;
  return Math.round(n * 10) + 2 * done + (n >= 9 ? 20 : 0);
};
/** Total ganado = días con cuestionario respondido (las 11) + 10 por objetivo semanal cumplido. */
export const earned = (days: Days, habits: string[], qs: string[], weekGoalsDone = 0): number =>
  Object.values(days).filter((d) => qs.every((q) => d.answers?.[q])).reduce((a, d) => a + dayCoins(d, habits, qs), 0) + 10 * weekGoalsDone;
/** Abre un cofre con rng inyectable (0..1). Devuelve el objeto y si era repetido (devuelve monedas). */
export function openChest(av: Avatar, chest: keyof typeof CHESTS, rng: () => number = Math.random): { av: Avatar; item: Item; dup: boolean; refund: number } {
  const { cost, odds } = CHESTS[chest]; let x = rng() * 100, r = 0; for (; r < 3; r++) { if (x < odds[r]) break; x -= odds[r]; }
  const pool = ITEMS.filter((i) => i.r === r && i.c !== "none" && i.name !== "Nada"), item = pool[Math.floor(rng() * pool.length) % pool.length] ?? ITEMS[0];
  const dup = (av.inv[item.id] ?? 0) > 0, refund = dup ? DUP[item.r] : 0;
  return { item, dup, refund, av: { ...av, spent: av.spent + cost - refund, inv: { ...av.inv, [item.id]: (av.inv[item.id] ?? 0) + 1 }, opened: av.opened + 1, log: [`${item.name} (${RARITY[item.r]})${dup ? " repetida" : ""}`, ...av.log].slice(0, 30) } };
}
