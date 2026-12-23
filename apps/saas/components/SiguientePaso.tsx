"use client";
import Link from "next/link";
import { useState } from "react";
import { C, cleanConfig, cleanSetup, isoDate, pasosDe, setupState, ud, type Days, type Setup } from "@midia/core";
import { saveConfig, session } from "../lib/account";

/** Una sola propuesta en Hoy: los vídeos al empezar, el onboarding completo tras unos días de uso y la puesta al día de cada mes. Todo sigue disponible en Más y en Personalizar. */
export default function SiguientePaso({ days }: { days: Days }) {
  const [, bump] = useState(0), hoy = isoDate(new Date()), que = setupState(C, days, hoy);
  if (!que) return null;
  const s = cleanSetup(C.setup), guarda = async (x: Partial<Setup>) => { const u = await session(); if (!u) return; await saveConfig(u.id, cleanConfig({ ...C, setup: { ...s, ...x } })); bump((n) => n + 1); };
  const videos = { done: [...s.done, "tutoriales"] }, modo = que === "al-dia" ? que : "completo", l = pasosDe(C, modo), quedan = l.filter((p) => !s.done.includes(p)), a = que === "completo" && quedan.length < l.length;
  const [t, d, b, href] = que === "tutoriales" ? ["Ritmia en vídeos breves", "Uno por sección, de menos de un minuto. El primero explica la nota del día.", "Ver los vídeos", "/tutoriales"]
    : que === "al-dia" ? ["Puesta al día", ud("Ha pasado un mes desde la última. Repase si han cambiado sus objetivos, su horario o sus hábitos.", "Ha pasado un mes desde la última. Repasa si han cambiado tus objetivos, tu horario o tus hábitos."), "Repasar", `/personalizar?p=${l[0]}&g=al-dia`]
    : [ud("Ritmia a su medida", "Ritmia a tu medida"), a ? `Quedan ${quedan.length} de ${l.length} pasos.` : ud(`Ya conoce lo básico. En ${l.length} pasos opcionales puede adaptar el resto, y dejarlo a medias cuando quiera.`, `Ya conoces lo básico. En ${l.length} pasos opcionales puedes adaptar el resto, y dejarlo a medias cuando quieras.`), a ? "Continuar" : "Empezar", `/personalizar?p=${quedan[0]}&g=completo`];
  return <section className="panel sec" aria-labelledby="sp-t"><h2 className="ti" id="sp-t">{t}</h2><p className="lb" style={{ margin: "4px 0 12px" }}>{d}</p>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><Link className="b b-fill" href={href} onClick={que === "tutoriales" ? () => void guarda(videos).catch(() => {}) : undefined}>{b}</Link>
      <button type="button" className="b b-text" onClick={() => void guarda(que === "tutoriales" ? videos : { pausa: hoy }).catch(() => {})}>{que === "tutoriales" ? "Ahora no" : "Más adelante"}</button></div></section>;
}
