"use client";
import Link from "next/link";
import { useState } from "react";
import { C, cleanConfig, isoDate, retira, setupState, sobra, type AppConfig, type Sobra as S } from "@midia/core";
import { useDays } from "@midia/ui/lib/useDays";
import { saveConfig, session } from "../lib/account";
import SiguientePaso from "./SiguientePaso";

const TXT = { parte: (t: string) => `La parte «${t}» lleva diez días sin usarse`, paso: (t: string) => `El paso «${t}» lleva diez días sin usarse`, pregunta: (t: string) => `«${t}» lleva diez días sin respuesta` };
/** Una sola tarjeta en Hoy: ofrece retirar lo que nadie toca y, si no hay nada, el siguiente ajuste pendiente. */
export default function Sobra() {
  const { days, ready } = useDays(), [hecho, setHecho] = useState<{ s: S; antes: AppConfig } | null>(null), [err, setErr] = useState(false);
  const guarda = async (c: AppConfig) => { setErr(false); try { const s = await session(); if (!s) throw 0; await saveConfig(s.id, cleanConfig(c)); } catch { setErr(true); } };
  if (!ready) return null;
  const aviso = err && <p className="msg" role="alert">No se ha podido guardar.</p>;
  if (hecho) return <section className="panel sec" role="status"><p>«{hecho.s.t}» se ha retirado. Se recupera en <Link className="link" href="/personalizar">Personalizar</Link>.</p>{aviso}
    <button type="button" className="b b-text" onClick={() => { guarda(hecho.antes); setHecho(null); }}>Deshacer</button></section>;
  const hoy = isoDate(new Date()), s = sobra(C, days, hoy);
  if (!s || setupState(C, days, hoy) === "compromiso") return <>{aviso}<SiguientePaso days={days} /></>;
  const antes = { ...C }, quita = () => { setHecho({ s, antes }); guarda(retira(antes, s.id)); };
  return <section className="panel sec" aria-labelledby="sb-t"><h2 className="ti" id="sb-t">{TXT[s.tipo](s.t)}</h2>
    <p className="lb" style={{ margin: "4px 0 12px" }}>{s.tipo === "pregunta" ? "Al retirarla deja de contar en la nota, también en la de los días anteriores." : "Se puede retirar para dejar solo lo que sirve. Lo registrado se conserva."}</p>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><button type="button" className="b b-fill" onClick={quita}>Retirar</button>{s.tipo === "pregunta" && <Link className="b b-tonal" href="/personalizar?p=preguntas">Cambiarla</Link>}<button type="button" className="b b-text" onClick={() => guarda({ ...antes, vistos: [...(antes.vistos ?? []), s.id] })}>Conservar</button></div>{aviso}</section>;
}
