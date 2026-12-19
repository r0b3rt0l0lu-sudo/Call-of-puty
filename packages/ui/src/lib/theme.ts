// Tema: modo (auto/claro/oscuro) + preset de colores o color propio. Se guarda en localStorage y se aplica como variables CSS.
export type Theme = { mode: "auto" | "light" | "dark"; preset: string; custom?: string; rm?: boolean };
export const PRESETS: Record<string, { n: string; a: [string, string]; g: [[string, string, string], [string, string, string]] }> = {
  cian: { n: "Cian eléctrico", a: ["#007EA7", "#00C2FF"], g: [["#7BEFFF", "#CFF6FF", "#9EEBFF"], ["#003E5C", "#007EA7", "#002E44"]] },
  teal: { n: "Verde agua", a: ["#0E6B64", "#4FC2B5"], g: [["#7FD6C8", "#F7D29A", "#A9B9F5"], ["#0F5C57", "#4A2F66", "#1B3F73"]] },
  violeta: { n: "Violeta", a: ["#5B3FC4", "#A793FF"], g: [["#C9B8FF", "#FFC6E0", "#9FD0FF"], ["#3B2A7A", "#6B2D5C", "#1D3A73"]] },
  atardecer: { n: "Atardecer", a: ["#B5391C", "#FF9A6B"], g: [["#FFB68A", "#FFE08A", "#F59CC1"], ["#7A2E1A", "#6B4A12", "#5C1F4A"]] },
  bosque: { n: "Bosque", a: ["#2F6B2A", "#8AD16F"], g: [["#A8E08F", "#E8E39A", "#8FD1C2"], ["#1F4A1C", "#4A4A14", "#14473F"]] },
  oceano: { n: "Océano", a: ["#145C9E", "#6BB8FF"], g: [["#8FC8FF", "#BFEFE6", "#C2B8FF"], ["#123F73", "#0F5C57", "#3A2A7A"]] },
};
const hex = /^#[0-9a-fA-F]{6}$/;
export const loadTheme = (): Theme => { try { return { mode: "auto", preset: "cian", ...JSON.parse(localStorage.getItem("theme") ?? "{}") }; } catch { return { mode: "auto", preset: "cian" }; } };
export function applyTheme(t: Theme) {
  const r = document.documentElement, dark = t.mode === "dark" || (t.mode === "auto" && matchMedia("(prefers-color-scheme: dark)").matches), p = PRESETS[t.preset] ?? PRESETS.cian;
  r.setAttribute("data-theme", dark ? "dark" : "light"); if (t.rm) r.setAttribute("data-rm", "on"); else r.removeAttribute("data-rm");
  const acc = t.custom && hex.test(t.custom) ? t.custom : p.a[dark ? 1 : 0], g = p.g[dark ? 1 : 0];
  r.style.setProperty("--accent", acc); r.style.setProperty("--accent-soft", `color-mix(in srgb, ${acc} ${dark ? 22 : 18}%, ${dark ? "#10181C" : "#ffffff"})`);
  // texto sobre el acento: blanco o negro según luminancia
  const [R, G, B] = [1, 3, 5].map((i) => parseInt(acc.slice(i, i + 2), 16)); r.style.setProperty("--on-accent", 0.299 * R + 0.587 * G + 0.114 * B > 150 ? "#10181C" : "#fff");
  ["--g1", "--g2", "--g3"].forEach((k, i) => r.style.setProperty(k, g[i]));
}
export const saveTheme = (t: Theme) => { localStorage.setItem("theme", JSON.stringify(t)); applyTheme(t); };
