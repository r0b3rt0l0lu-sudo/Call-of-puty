"use client";
import Link from "next/link";
import { useState } from "react";
import { C, CUESTIONARIO, cleanConfig, empezado, isoDate, setupState, ud, type Days, type Setup } from "@midia/core";
import { saveConfig, session } from "../lib/account";

/** Una sola propuesta en Hoy: los vídeos al empezar, «A su medida» tras unos días de uso la puesta al día de cada mes y, a los noventa días de firmar, renovar el compromiso. Todo se abre también, cuando se quiera, desde Más. */
export default function SiguientePaso({ days }: { days: Days }) {
  const [, bump] = useState(0), hoy = isoDate(new Date()), que = setupState(C, days, hoy);
  if (!que) return null;
  const guarda = (x: Partial<Setup>) => void (async () => { const u = await session(); if (!u) return; await saveConfig(u.id, cleanConfig({ ...C, setup: { ...C.setup, ...x } })); bump((n) => n + 1); })().catch(() => {});
  const n = Object.keys(C.ai?.perfil ?? {}).length, a = empezado(C);
  const [t, d, b, href] = que === "videos" ? ["Ritmia en vídeos breves", "Uno por sección, de menos de un minuto. El primero explica la nota del día.", "Ver los vídeos", "/tutoriales"]
    : que === "compromiso" && C.compromiso?.rota ? ["Falta la firma en " + ud("su compromiso", "tu compromiso"), "Se retiró al aflojar el bloqueo. " + ud("Puede firmarlo de nuevo.", "Puedes firmarlo de nuevo."), "Firmar", "/compromiso"]
    : que === "compromiso" ? [ud("Su compromiso cumple noventa días", "Tu compromiso cumple noventa días"), ud("Vea lo que ha cumplido y fírmelo de nuevo, o cámbielo.", "Mira lo que has cumplido y fírmalo de nuevo, o cámbialo."), "Ver el balance", "/compromiso"]
    : que === "al-dia" ? ["Puesta al día", "¿Ha cambiado algo este mes? Si todo sigue igual, basta un toque.", "Repasar", "/medida"]
    : [ud("Ritmia a su medida", "Ritmia a tu medida"), a ? `${n} de ${CUESTIONARIO.length} preguntas respondidas.` : ud("Ya conoce lo básico. Con unas preguntas de un toque, la aplicación se ajusta a usted.", "Ya conoces lo básico. Con unas preguntas de un toque, la aplicación se ajusta a ti."), a ? "Continuar" : "Empezar", "/medida"];
  return <section className="panel sec" aria-labelledby="sp-t"><h2 className="ti" id="sp-t">{t}</h2><p className="lb" style={{ margin: "4px 0 12px" }}>{d}</p>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><Link className="b b-fill" href={href} onClick={que === "videos" ? () => guarda({ videos: true }) : undefined}>{b}</Link>
      <button type="button" className="b b-text" onClick={() => guarda(que === "videos" ? { videos: true } : { pausa: hoy })}>{que === "videos" ? "Ahora no" : "Más adelante"}</button></div></section>;
}
