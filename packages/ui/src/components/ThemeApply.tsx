"use client";
import { useEffect } from "react";
import { applyTheme, loadTheme } from "../lib/theme";
export default function ThemeApply() {
  // Los elementos [data-refract] aparecen tras la sesión o al cambiar de pantalla: se vuelve a escanear con calma.
  useEffect(() => { import("../lib/refraction"); }, []); // solo en el navegador: toca window al cargarse
  useEffect(() => { let t: any; const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => (window as any).LiquidGlassRefraction?.refresh(), 250); }); mo.observe(document.body, { childList: true, subtree: true }); return () => { mo.disconnect(); clearTimeout(t); }; }, []);
  useEffect(() => { applyTheme(loadTheme()); const m = matchMedia("(prefers-color-scheme: dark)"), f = () => applyTheme(loadTheme()); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  return null;
}
