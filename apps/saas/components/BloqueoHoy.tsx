"use client";
import { Fila } from "@midia/ui/components/Camino";
import { resumen } from "@midia/ui/components/Bloqueo";
import { BLOQUEO, conBloqueo } from "@midia/ui/lib/barra";
import { useBloqueo } from "../lib/puente";
/** En Hoy: qué está en pausa ahora y hasta cuándo. */
export default function BloqueoHoy() {
  const e = useBloqueo(); if (!e || !conBloqueo()) return null;
  const r = resumen(e); return <section className="group bq-hoy" aria-label="Bloqueo"><Fila href={BLOQUEO} o="candado" lv={r.lv} t={r.t} d={r.d} /></section>;
}
