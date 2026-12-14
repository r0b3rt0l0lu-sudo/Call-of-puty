"use client";
import { useEffect } from "react";
import { applyTheme, loadTheme } from "../lib/theme";
export default function ThemeApply() {
  useEffect(() => { applyTheme(loadTheme()); const m = matchMedia("(prefers-color-scheme: dark)"), f = () => applyTheme(loadTheme()); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  return null;
}
