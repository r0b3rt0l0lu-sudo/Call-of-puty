"use client";
import { useState } from "react";
import { C, aTotal, ud } from "@midia/core";
import Cristal from "@midia/ui/components/Cristal";
import { saveConfig, session } from "../lib/account";

/** Paso a la versión total, sin vuelta atrás. `auto`: lo propone la aplicación al cumplirse los tres días. */
export default function PasoTotal({ auto, onClose }: { auto?: boolean; onClose: () => void }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState(false);
  const pasa = async () => { setBusy(true); setErr(false); try { const s = await session(); if (!s) throw 0; await saveConfig(s.id, aTotal(C)); location.href = "/"; } catch { setErr(true); setBusy(false); } };
  return <Cristal label="Pasar a la versión total" cierra="Seguir con la versión sencilla" onClose={onClose}>
    <h2 className="hl">{auto ? ud("Ya se ha adaptado", "Ya te has adaptado") : ud("¿Se siente preparado para la siguiente fase?", "¿Te sientes preparado para la siguiente fase?")}</h2>
    <p className="bd">{auto ? ud("Creemos que ya ha usado lo suficiente la aplicación. Le recomendamos pasar a la versión total.", "Creemos que ya has usado lo suficiente la aplicación. Te recomendamos pasar a la versión total.") : ud("Si siente que ya se maneja bien, puede pasar hoy mismo a la versión total.", "Si sientes que ya te manejas bien, puedes pasar hoy mismo a la versión total.")}</p>
    <p className="bd">Muestra todo a la vez: las partes del día en una barra, el peso de cada hábito, las gráficas, los indicadores y una barra inferior que se puede elegir. {ud("Sus hábitos, lo que ha registrado y su compromiso se conservan.", "Tus hábitos, lo que has registrado y tu compromiso se conservan.")}</p>
    <p className="ti">Después no se puede volver a la versión sencilla.</p>
    {err && <p className="msg" role="alert">No se ha podido guardar. {ud("Compruebe la conexión e inténtelo de nuevo.", "Comprueba la conexión e inténtalo de nuevo.")}</p>}
    <button type="button" className="b b-fill" disabled={busy} aria-busy={busy} onClick={pasa}>{busy ? "Preparando la versión total…" : "Pasar a la versión total"}</button>
  </Cristal>;
}
