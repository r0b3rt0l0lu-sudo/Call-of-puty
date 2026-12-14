"use client";
import Link from "next/link";
import Ajustes from "@midia/ui/screens/ajustes";
import { supabase } from "@midia/ui/lib/store";
export default function Page() {
  return <><section className="card" style={{ margin: "12px 12px 0" }}><h2>Tu cuenta</h2><p style={{ padding: "0 12px" }}><Link className="btn" href="/onboarding" style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>Cambiar mis hábitos y preferencias</Link></p>
    {supabase && <p style={{ padding: "0 12px" }}><button className="btn" onClick={async () => { await supabase!.auth.signOut(); location.href = "/acceso"; }}>Cerrar sesión</button></p>}</section><Ajustes /></>;
}
