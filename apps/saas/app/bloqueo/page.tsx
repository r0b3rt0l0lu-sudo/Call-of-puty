"use client";
import Cabecera from "@midia/ui/components/Cabecera";
import { useEffect, useState } from "react";
import { ud } from "@midia/core";
import Bloqueo from "@midia/ui/components/Bloqueo";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { enAndroid } from "@midia/ui/lib/barra";
import { abreBloqueo, android, useBloqueo } from "../../lib/puente";

/** Pausar Reels, Shorts y apps por horario. Solo puede hacerlo la app de Android; en otro sitio se dice. */
export default function Page() {
  const e = useBloqueo(), [tarda, setTarda] = useState(false), app = enAndroid();
  useEffect(() => { const t = setTimeout(() => setTarda(true), 4000); return () => clearTimeout(t); }, []);
  if (e) return <Bloqueo e={e} android={android} />;
  if (app && !tarda) return <main aria-busy="true"><p>Cargando…</p></main>;
  return <main><Cabecera><h1 className="hl">Bloqueo</h1></Cabecera><section className="panel sec"><Objeto3D kind="candado" level={0} size={120} />
    <p className="bd">{app ? "Android no ha contestado todavía. Bloqueo también se puede abrir sin conexión." : ud("Pausa los Reels, los Shorts y las apps que elija, a las horas que decida. Solo funciona dentro de la app de Ritmia para Android.", "Pausa los Reels, los Shorts y las apps que elijas, a las horas que decidas. Solo funciona dentro de la app de Ritmia para Android.")}</p>
    {app && <button type="button" className="b b-fill" style={{ marginTop: 14 }} onClick={abreBloqueo}>Abrir Bloqueo</button>}</section></main>;
}
