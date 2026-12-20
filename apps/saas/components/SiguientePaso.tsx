"use client";
import Link from "next/link";
import { useState } from "react";
import { C, LEVELS, cleanConfig, isoDate, setupState } from "@midia/core";
import { saveConfig, session } from "../lib/account";

/** Un solo ajuste pendiente a la vez, con su porqué. «Ahora no» lo aparca (sigue disponible en Ajustes → Personaliza). */
export default function SiguientePaso() {
  const [, bump] = useState(0), st = setupState(C.setup, isoDate(new Date()));
  if (!st?.next) return null;
  const n = st.next, later = async () => { const s = await session(); if (!s || !C.setup) return; await saveConfig(s.id, cleanConfig({ ...C, setup: { ...C.setup, done: [...C.setup.done, n.id] } })); bump((x) => x + 1); };
  return <section className="panel sec" aria-labelledby="sp-t"><p className="lb">Nivel {st.level} de 3 · {LEVELS[st.level - 1]} · {st.done} de {st.total} ajustes</p>
    <h2 className="ti" id="sp-t">{n.title}</h2><p className="lb" style={{ margin: "4px 0 12px" }}>{n.why}</p>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><Link className="b b-fill" href={`/onboarding?paso=${n.step}`}>Ajustar ahora</Link><button type="button" className="b b-text" onClick={later}>Ahora no</button></div></section>;
}
