"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { enLight } from "@midia/core";
import Progreso from "@midia/ui/screens/progreso";
/** En la versión sencilla, las rachas son una pantalla dentro de Progreso. En la total, dirección antigua que sigue en marcadores. */
export default function Page() { const r = useRouter(), L = enLight(); useEffect(() => { if (!L) r.replace("/progreso"); }, [L, r]); return L ? <Progreso /> : <main aria-busy="true"><p>Cargando…</p></main>; }
