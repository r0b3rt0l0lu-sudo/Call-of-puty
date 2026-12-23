// Tema: modo (auto/claro/oscuro), movimiento reducido y tamaño del texto (sin txt, normal; 1 grande; 2 muy grande). Se guarda en localStorage; los colores viven en ritmia.css.
export type Theme = { mode: "auto" | "light" | "dark"; rm?: boolean; txt?: 1 | 2 };
export const loadTheme = (): Theme => { try { return { mode: "auto", ...JSON.parse(localStorage.getItem("theme") ?? "{}") }; } catch { return { mode: "auto" }; } };
export function applyTheme(t: Theme) {
  const r = document.documentElement, dark = t.mode === "dark" || (t.mode === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  r.setAttribute("data-theme", dark ? "dark" : "light"); if (t.rm) r.setAttribute("data-rm", "on"); else r.removeAttribute("data-rm"); if (t.txt) r.setAttribute("data-txt", String(t.txt)); else r.removeAttribute("data-txt");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#000C14" : "#A6D8F1");
}
export const saveTheme = (t: Theme) => { localStorage.setItem("theme", JSON.stringify(t)); applyTheme(t); };
/** Va en línea en el <head>: fija el tema antes de pintar para que no parpadee. */
export const THEME_BOOT = `try{var t=JSON.parse(localStorage.getItem("theme")||"{}"),r=document.documentElement;r.setAttribute("data-theme",t.mode==="dark"||t.mode!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");if(t.rm)r.setAttribute("data-rm","on");if(t.txt)r.setAttribute("data-txt",t.txt)}catch(e){}`;
