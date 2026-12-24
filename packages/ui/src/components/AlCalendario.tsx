"use client";
import { useEffect, useState } from "react";
import { C, archivoIcs, citas, cuandoCita, enlaceGoogle, isoDate, ud, type Cita } from "@midia/core";
import Cristal from "./Cristal";
import Objeto3D from "./Objeto3D";
import { flecha } from "./Mes";
import { loadCol } from "../lib/store";

/** Botón que pasa los exámenes y los entrenos al calendario del móvil. Cada uno se abre relleno en Google Calendar; el archivo los lleva todos a la vez. */
export default function AlCalendario() {
  const [l, setL] = useState<Cita[]>(), [err, setErr] = useState(false), [vistas, setVistas] = useState<string[]>([]);
  const abre = async () => { setErr(false); try { setL(citas(C.features?.examenes !== false ? await loadCol("exams") : {}, C.entrenos ?? [], isoDate(new Date()))); } catch { setErr(true); } };
  const zona = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return <><button type="button" className="b b-tonal" onClick={() => void abre()}>Pasar al calendario del móvil</button>{err && <p className="msg" role="alert">No se han podido cargar los exámenes.</p>}
    {l && <Cristal label="Pasar al calendario del móvil" onClose={() => setL(undefined)}><h2 className="hl">Al calendario del móvil</h2>
      {!l.length ? <p className="bd">No hay exámenes por venir ni entrenos con días elegidos.</p> : <>
        <p className="bd">{ud("Toque cada uno y guárdelo en Google Calendar. Los entrenos se repiten cada semana.", "Toca cada uno y guárdalo en Google Calendar. Los entrenos se repiten cada semana.")}</p>
        <div className="group">{l.map((c) => <a key={c.id} className="ar" href={enlaceGoogle(c, zona)} target="_blank" rel="noopener noreferrer" onClick={() => setVistas((v) => [...v, c.id])}><Objeto3D kind={c.o} level={vistas.includes(c.id) ? 1 : 0.12} size={44} /><span className="ar-t"><b>{c.t}</b><span className="lb">{cuandoCita(c)}{vistas.includes(c.id) && ". Abierto"}</span></span>{flecha("m9 5 7 7-7 7")}</a>)}</div>
        <h3>Todos a la vez</h3><p className="lb">{ud("Con este archivo. En un iPhone o en un ordenador basta con abrirlo. Google Calendar solo admite archivos desde un ordenador.", "Con este archivo. En un iPhone o en un ordenador basta con abrirlo. Google Calendar solo admite archivos desde un ordenador.")}</p>
        <button type="button" className="b b-tonal" onClick={() => { const a = document.createElement("a"), u = URL.createObjectURL(new Blob([archivoIcs(l, zona, new Date())], { type: "text/calendar" })); a.href = u; a.download = "ritmia.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60_000); }}>Descargar el archivo</button>
        <p className="lb">Si después cambia una fecha en Ritmia, el calendario no se actualiza solo.</p></>}</Cristal>}</>;
}
