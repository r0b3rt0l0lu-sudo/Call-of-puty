"use client";
import { useEffect, useRef, useState } from "react";
import { ud, C, weekCard, type Days } from "@midia/core";
import { AMBIENTES, MAX_HABITOS, PLANTILLAS, pinta, type Formato, type Fuentes } from "../lib/tarjetas";

/** El canvas no espera por las letras: hay que cargarlas antes de dibujar. */
async function fuentes(): Promise<Fuentes> {
  const e = getComputedStyle(document.documentElement), f = { flex: e.getPropertyValue("--font-rf") || "sans-serif", disp: e.getPropertyValue("--font-d") || "sans-serif" };
  await Promise.all([f.flex, f.disp].map((x) => document.fonts.load(`750 40px ${x.split(",")[0]}`, "áñ0").catch(() => {}))); // solo la primera familia: si falla la local de reserva, load() se rinde antes de tiempo
  return f;
}
const puedeCompartir = () => { try { return !!navigator.canShare?.({ files: [new File([""], "a.png", { type: "image/png" })] }); } catch { return false; } };

/** Botón y panel para convertir la semana en una imagen: plantilla, colores, formato y hábitos que se enseñan. */
export default function CompartirSemana({ days, end }: { days: Days; end: string }) {
  const dlg = useRef<HTMLDialogElement>(null), cv = useRef<HTMLCanvasElement>(null), mini = useRef<Record<string, HTMLCanvasElement | null>>({});
  const [open, setOpen] = useState(false), [f, setF] = useState<Fuentes | null>(null), [t, setT] = useState(PLANTILLAS[0].id), [a, setA] = useState(AMBIENTES[0]), [fmt, setFmt] = useState<Formato>("historia"), [datos, setDatos] = useState(false);
  const [ids, setIds] = useState<string[]>([]), [busy, setBusy] = useState(false), [foto, setFoto] = useState<Blob | null>(null), [msg, setMsg] = useState("");
  const w = weekCard(days, C.habits.filter(([k]) => ids.includes(k)), end), peg = t === "pegatina", hay = w.total > 0, share = open && puedeCompartir();
  const plantilla = PLANTILLAS.find((x) => x.id === t)!, hechas = useRef("");
  // Primero una prueba rápida; luego la imagen final, que queda lista para compartir (el menú del móvil exige abrirse justo tras el toque); al final, las miniaturas.
  useEffect(() => { if (!open || !f || !hay) return; let vale = true; const sigue = () => vale; setFoto(null); setMsg("Preparando la imagen…");
    (async () => { const c = document.createElement("canvas"); if (!(await pinta(cv.current!, plantilla, w, a, fmt, datos, f, 540, 4, sigue)) || !(await pinta(c, plantilla, w, a, fmt, datos, f, 1080, 24, sigue))) return;
      const v = cv.current!; v.width = c.width; v.height = c.height; v.getContext("2d")!.drawImage(c, 0, 0); const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/png")); if (!vale) return; if (!b) throw new Error("canvas"); setFoto(b); setMsg("");
      const k = [a.id, datos, ids, end].join(); if (hechas.current === k) return; for (const x of PLANTILLAS) { const m = mini.current[x.id]; if (m && !(await pinta(m, x, w, a, "historia", datos, f, 160, 6, sigue))) return; } hechas.current = k;
    })().catch(() => vale && setMsg("Este navegador no puede crear la imagen.")); return () => { vale = false; }; }, [open, f, t, a, fmt, datos, ids, days, end]);
  const abre = () => { hechas.current = ""; setIds(C.habits.slice(0, MAX_HABITOS).map(([k]) => k)); setMsg(""); setOpen(true); dlg.current!.showModal(); fuentes().then(setF); };
  const run = (g: () => Promise<void>, fail: string) => async () => { setBusy(true); setMsg(""); try { await g(); } catch (e) { if ((e as Error).name !== "AbortError") setMsg(fail); } finally { setBusy(false); } }; // AbortError: el usuario cerró el menú de compartir
  const nombre = `mi-semana-${end}.png`;
  const comparte = run(async () => navigator.share({ files: [new File([foto!], nombre, { type: "image/png" })] }), ud("No se ha podido abrir el menú de compartir. Guarde la imagen y súbala desde la galería.", "No se pudo abrir el menú de compartir. Guarda la imagen y súbela desde la galería."));
  const guarda = run(async () => { const u = URL.createObjectURL(foto!), a = document.createElement("a"); a.href = u; a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10_000); setMsg("Imagen guardada."); }, "No se pudo guardar la imagen.");
  const copia = run(async () => { await navigator.clipboard.write([new ClipboardItem({ "image/png": foto! })]); setMsg(ud("Copiada. En su historia, mantenga pulsado y elija Pegar.", "Copiada. En tu historia, mantén pulsado y elige Pegar.")); }, ud("Este navegador no permite copiar imágenes. Guárdela y añádala desde la galería.", "Este navegador no deja copiar imágenes. Guárdala y añádela desde la galería."));
  const toggle = (k: string) => setIds((l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]));
  const bot = (l: string, on: () => void, pri: boolean) => <button key={l} type="button" className={"cs-b" + (pri ? " pri" : "")} disabled={busy || !foto || !hay} onClick={on}>{l}</button>;
  return <><button type="button" className="b b-tonal cs-open" onClick={abre}>Compartir mi semana</button>
    <dialog ref={dlg} className="cs" aria-labelledby="cs-t" onClose={() => { setOpen(false); import("../lib/estudio3d").then((m) => m.cierra()); }}>{open && <>
      <header className="cristal"><h2 id="cs-t">Compartir mi semana</h2><button type="button" className="cs-x" aria-label="Cerrar" autoFocus onClick={() => dlg.current!.close()}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button></header>
      <div className={"cs-v" + (peg ? " foto" : "")}>{hay ? <canvas ref={cv} role="img" aria-label={`Vista previa: ${w.done} de ${w.total} hábitos cumplidos`} /> : <p>{ids.length ? "Aún no hay días marcados en esta semana." : ud("Elija al menos un hábito.", "Elige al menos un hábito.")}</p>}</div>
      <div className="cs-m cristal"><div className="cs-o">
        <div className="cs-t" role="group" aria-label="Plantilla">{PLANTILLAS.map((x) => <button key={x.id} type="button" aria-pressed={t === x.id} onClick={() => setT(x.id)}><span className={x.id === "pegatina" ? "foto" : ""}>{hay && <canvas ref={(e) => { mini.current[x.id] = e; }} aria-hidden />}</span>{x.name}</button>)}</div>
        <div className="cs-p" role="group" aria-label="Ambiente">{AMBIENTES.map((x) => <button key={x.id} type="button" aria-label={x.name} aria-pressed={a.id === x.id} onClick={() => setA(x)}><i style={{ background: `linear-gradient(165deg, ${x.muestra.join(", ")})` }} /></button>)}</div>
        {!peg && <div className="cs-f" role="group" aria-label="Formato">{([["historia", "Historia"], ["publicacion", "Publicación"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={fmt === k} onClick={() => setFmt(k)}>{l}</button>)}</div>}
        <div className="cs-f" role="group" aria-label="Datos">{([[false, "Sin datos"], [true, "Con datos"]] as const).map(([k, l]) => <button key={l} type="button" aria-pressed={datos === k} onClick={() => setDatos(k)}>{l}</button>)}</div>
        <details><summary>Hábitos que se ven ({ids.length})</summary><p>{ud("Solo sale lo que elija aquí", "Solo sale lo que elijas aquí")}, hasta {MAX_HABITOS}.</p><div className="cs-h">{C.habits.map(([k, l]) => { const on = ids.includes(k); return <button key={k} type="button" aria-pressed={on} disabled={!on && ids.length >= MAX_HABITOS} onClick={() => toggle(k)}>{l}</button>; })}</div></details>
      </div>
      <footer><p role="status">{msg}</p><div>{peg ? [bot("Copiar pegatina", copia, true), bot("Guardar", guarda, false)] : share ? [bot("Compartir", comparte, true), bot("Guardar", guarda, false)] : bot("Guardar imagen", guarda, true)}</div></footer></div></>}
    </dialog></>;
}
