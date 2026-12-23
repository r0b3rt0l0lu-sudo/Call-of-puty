"use client";
import Link from "next/link";
import { useState } from "react";
import { C, cleanConfig, isoDate, setupState } from "@midia/core";
import { saveConfig, session } from "../lib/account";

/** Un solo ajuste pendiente a la vez, con su porqué. Abrirlo o «Ahora no» lo dan por visto (sigue disponible en Personalizar y en Más). */
export default function SiguientePaso() {
  const [, bump] = useState(0), st = setupState(C, isoDate(new Date()));
  if (!st?.next) return null;
  const n = st.next, visto = async () => { const s = await session(); if (!s || !C.setup) return; await saveConfig(s.id, cleanConfig({ ...C, setup: { ...C.setup, done: [...C.setup.done, n.id] } })); bump((x) => x + 1); };
  return <section className="panel sec" aria-labelledby="sp-t"><p className="lb">Opcional · {st.done + 1} de {st.total}</p>
    <h2 className="ti" id="sp-t">{n.title}</h2><p className="lb" style={{ margin: "4px 0 12px" }}>{n.why}</p>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><Link className="b b-fill" href={n.href ?? `/personalizar?p=${n.id}`} onClick={n.href ? () => void visto().catch(() => {}) : undefined}>{n.boton ?? "Ajustar ahora"}</Link><button type="button" className="b b-text" onClick={visto}>Ahora no</button></div></section>;
}
