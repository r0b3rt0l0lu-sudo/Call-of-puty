"use client";
import { useEffect, useRef, useState } from "react";
import { C, cleanConfig, type AppConfig } from "@midia/core";
import { MIN_HABITS } from "@midia/ui/components/HabitPicker";
import { saveConfig, session } from "./account";

export type Up = (p: Partial<AppConfig>) => void;
export type P = { cfg: AppConfig; up: Up };
/** Configuración editable que se guarda sola, medio segundo después del último cambio, y al salir de la pantalla o cerrar la app. */
export function useConfig() {
  const [cfg, setCfg] = useState<AppConfig>(() => cleanConfig(C)), [st, setSt] = useState(""), pend = useRef<AppConfig | null>(null), t = useRef<ReturnType<typeof setTimeout>>(undefined), uid = useRef("");
  const guarda = useRef(async () => { clearTimeout(t.current); const c = pend.current; if (!c) return; pend.current = null;
    try { uid.current ||= (await session())?.id ?? ""; if (!uid.current) throw 0; await saveConfig(uid.current, c); if (!pend.current) setSt("Guardado"); } catch { pend.current ??= c; setSt("error"); } }).current;
  const ult = useRef(cfg), up: Up = (x) => { const s = (ult.current = { ...ult.current, ...x }); if (x.trato) C.trato = x.trato; setCfg(s); clearTimeout(t.current);
    if (s.habits.length < MIN_HABITS) { pend.current = null; return; } pend.current = s; setSt("Guardando…"); t.current = setTimeout(guarda, 500); };
  // La sesión se pide al entrar: así, al salir, el cambio queda apuntado antes de que la pantalla siguiente lea la configuración.
  useEffect(() => { session().then((s) => { uid.current = s?.id ?? ""; }).catch(() => {}); addEventListener("pagehide", guarda); return () => { removeEventListener("pagehide", guarda); guarda(); }; }, [guarda]);
  return { cfg, up, st, setSt, guarda };
}
