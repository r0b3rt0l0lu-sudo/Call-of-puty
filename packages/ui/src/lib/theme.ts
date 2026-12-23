// Tema: modo (auto/claro/oscuro) y movimiento reducido. Se guarda en localStorage; los colores viven en ritmia.css.
export type Theme = { mode: "auto" | "light" | "dark"; rm?: boolean };
export const loadTheme = (): Theme => { try { return { mode: "auto", ...JSON.parse(localStorage.getItem("theme") ?? "{}") }; } catch { return { mode: "auto" }; } };
export function applyTheme(t: Theme) {
  const r = document.documentElement, dark = t.mode === "dark" || (t.mode === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  r.setAttribute("data-theme", dark ? "dark" : "light"); if (t.rm) r.setAttribute("data-rm", "on"); else r.removeAttribute("data-rm");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#000A3A" : "#0033FF");
}
export const saveTheme = (t: Theme) => { localStorage.setItem("theme", JSON.stringify(t)); applyTheme(t); };
/** Va en línea en el <head>: fija el tema antes de pintar para que no parpadee. */
export const THEME_BOOT = `try{var t=JSON.parse(localStorage.getItem("theme")||"{}"),r=document.documentElement;r.setAttribute("data-theme",t.mode==="dark"||t.mode!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");if(t.rm)r.setAttribute("data-rm","on")}catch(e){}`;
