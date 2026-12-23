"use client";
import { useEffect } from "react";
import { applyTheme, loadTheme } from "../lib/theme";
export default function ThemeApply() {
  useEffect(() => { const f = () => applyTheme(loadTheme()), m = matchMedia("(prefers-color-scheme: dark)"); f(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  return null;
}
