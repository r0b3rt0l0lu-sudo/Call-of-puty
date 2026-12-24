"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { C } from "@midia/core";
import { supabase } from "@midia/ui/lib/store";
import { borra, enciende } from "../lib/puente";

export default function PuenteWidgets() {
  const path = usePathname(), listo = !!C.onboarded && path !== "/acceso";
  useEffect(() => (listo ? enciende() : undefined), [listo]);
  useEffect(() => { const s = supabase?.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT") borra(); }); return () => s?.data.subscription.unsubscribe(); }, []);
  return null;
}
