"use client";
import { useEffect, useState } from "react";
import Home from "@midia/ui/screens/home";
import { C, enLight } from "@midia/core";
import { Fila } from "@midia/ui/components/Camino";
import Guia from "../components/Guia";
import BloqueoHoy from "../components/BloqueoHoy";
import Sobra from "../components/Sobra";
export default function Page() {
  const [, pinta] = useState(0); // al retirar algo desde Hoy, la pantalla se repinta con los ajustes nuevos
  useEffect(() => { const f = () => pinta((n) => n + 1); addEventListener("cfg", f); return () => removeEventListener("cfg", f); }, []);
  return <Home extra={<Sobra />} guia={(days, esHoy) => <>{esHoy && <BloqueoHoy />}{enLight() && <Guia days={days} />}</>} {...(enLight() && { fila: C.compromiso && <Fila href="/compromiso" o="bandera" lv={1} t="Mi compromiso" d={C.compromiso.texto} /> })} />;
}
