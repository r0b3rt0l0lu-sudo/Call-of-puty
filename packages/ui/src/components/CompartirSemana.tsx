"use client";
import { useEffect, useRef, useState } from "react";
import { Abril_Fatface, Limelight, Shrikhand } from "next/font/google";
import { ud, C, weekCard, type Days } from "@midia/core";
import { MAX_HABITOS, PALETAS, PLANTILLAS, pinta, type Formato, type Fuentes } from "../lib/tarjetas";

const vinilo = Shrikhand({ weight: "400", subsets: ["latin"], preload: false });
const ciudad = Limelight({ weight: "400", subsets: ["latin"], preload: false });
const mosaico = Abril_Fatface({ weight: "400", subsets: ["latin"], preload: false });
/** Las letras de las plantillas solo se descargan al abrir el panel; el canvas no espera por ellas, así que hay que cargarlas antes de dibujar. */
async function fuentes(): Promise<Fuentes> {
  const f = { flex: getComputedStyle(document.documentElement).getPropertyValue("--font-rf") || "sans-serif", vinilo: vinilo.style.fontFamily, ciudad: ciudad.style.fontFamily, mosaico: mosaico.style.fontFamily };
  await Promise.all([`1000 extra-condensed 40px ${f.flex}`, ...[f.vinilo, f.ciudad, f.mosaico].map((x) => `40px ${x}`)].map((x) => document.fonts.load(x.split(",")[0], "áñ0").catch(() => {}))); // sin red: letra de reserva. Solo se pide la primera familia: si falla la local de reserva, load() se rinde antes de tiempo
  return f;
}
const puedeCompartir = () => { try { return !!navigator.canShare?.({ files: [new File([""], "a.png", { type: "image/png" })] }); } catch { return false; } };

/** Botón y panel para convertir la semana en una imagen: plantilla, colores, formato y hábitos que se enseñan. */
export default function CompartirSemana({ days, end }: { days: Days; end: string }) {
  const dlg = useRef<HTMLDialogElement>(null), cv = useRef<HTMLCanvasElement>(null), mini = useRef<Record<string, HTMLCanvasElement | null>>({});
  const [open, setOpen] = useState(false), [f, setF] = useState<Fuentes | null>(null), [t, setT] = useState(PLANTILLAS[0].id), [p, setP] = useState(PALETAS[0]), [fmt, setFmt] = useState<Formato>("historia");
  const [ids, setIds] = useState<string[]>([]), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  const w = weekCard(days, C.habits.filter(([k]) => ids.includes(k)), end), peg = t === "pegatina", hay = w.total > 0, share = open && puedeCompartir();
  useEffect(() => { if (!open || !f || !hay) return; pinta(cv.current!, t, w, p, fmt, f, 720); PLANTILLAS.forEach((x) => { const m = mini.current[x.id]; if (m) pinta(m, x.id, w, p, fmt, f, 180); }); }, [open, f, t, p, fmt, ids, days, end]);
  const abre = () => { setIds(C.habits.slice(0, MAX_HABITOS).map(([k]) => k)); setMsg(""); setOpen(true); dlg.current!.showModal(); fuentes().then(setF); };
  const png = () => new Promise<Blob>((ok, no) => { const c = document.createElement("canvas"); pinta(c, t, w, p, fmt, f!); c.toBlob((b) => (b ? ok(b) : no(new Error("canvas"))), "image/png"); });
  const run = (g: () => Promise<void>, fail: string) => async () => { setBusy(true); setMsg(""); try { await g(); } catch (e) { if ((e as Error).name !== "AbortError") setMsg(fail); } finally { setBusy(false); } }; // AbortError: el usuario cerró el menú de compartir
  const nombre = `mi-semana-${end}.png`;
  const comparte = run(async () => navigator.share({ files: [new File([await png()], nombre, { type: "image/png" })] }), ud("No se ha podido abrir el menú de compartir. Guarde la imagen y súbala desde la galería.", "No se pudo abrir el menú de compartir. Guarda la imagen y súbela desde la galería."));
  const guarda = run(async () => { const u = URL.createObjectURL(await png()), a = document.createElement("a"); a.href = u; a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10_000); setMsg("Imagen guardada."); }, "No se pudo guardar la imagen.");
  const copia = run(async () => { await navigator.clipboard.write([new ClipboardItem({ "image/png": png() })]); setMsg(ud("Copiada. En su historia, mantenga pulsado y elija Pegar.", "Copiada. En tu historia, mantén pulsado y elige Pegar.")); }, ud("Este navegador no permite copiar imágenes. Guárdela y añádala desde la galería.", "Este navegador no deja copiar imágenes. Guárdala y añádela desde la galería."));
  const toggle = (k: string) => setIds((l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]));
  const bot = (l: string, on: () => void, pri: boolean) => <button key={l} type="button" className={"cs-b" + (pri ? " pri" : "")} disabled={busy || !f || !hay} onClick={on}>{l}</button>;
  return <><button type="button" className="b b-tonal cs-open" onClick={abre}>Compartir mi semana</button>
    <dialog ref={dlg} className="cs" aria-labelledby="cs-t" onClose={() => setOpen(false)}>{open && <>
      <header><h2 id="cs-t">Compartir mi semana</h2><button type="button" className="cs-x" aria-label="Cerrar" autoFocus onClick={() => dlg.current!.close()}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button></header>
      <div className={"cs-v" + (peg ? " foto" : "")}>{hay ? <canvas ref={cv} role="img" aria-label={`Vista previa: ${w.done} de ${w.total} hábitos cumplidos`} /> : <p>{ids.length ? "Aún no hay días marcados en esta semana." : ud("Elija al menos un hábito.", "Elige al menos un hábito.")}</p>}</div>
      <div className="cs-o">
        <div className="cs-t" role="group" aria-label="Plantilla">{PLANTILLAS.map((x) => <button key={x.id} type="button" aria-pressed={t === x.id} onClick={() => { setT(x.id); setMsg(""); }}><span className={x.id === "pegatina" ? "foto" : ""}>{hay && <canvas ref={(e) => { mini.current[x.id] = e; }} aria-hidden />}</span>{x.name}</button>)}</div>
        <div className="cs-p" role="group" aria-label="Colores">{PALETAS.map((x) => <button key={x.id} type="button" aria-label={x.name} aria-pressed={p.id === x.id} onClick={() => setP(x)}><i style={{ background: x.g ? `linear-gradient(150deg, ${x.g.l.join(", ")})` : `conic-gradient(from 90deg, ${x.a[0]} 25%, ${x.a[1]} 0 50%, ${x.bg} 0)` }} /></button>)}</div>
        {!peg && <div className="cs-f" role="group" aria-label="Formato">{([["historia", "Historia"], ["publicacion", "Publicación"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={fmt === k} onClick={() => setFmt(k)}>{l}</button>)}</div>}
        <details><summary>Hábitos que se ven ({ids.length})</summary><p>Solo sale lo que elijas aquí, hasta {MAX_HABITOS}.</p><div className="cs-h">{C.habits.map(([k, l]) => { const on = ids.includes(k); return <button key={k} type="button" aria-pressed={on} disabled={!on && ids.length >= MAX_HABITOS} onClick={() => toggle(k)}>{l}</button>; })}</div></details>
      </div>
      <footer><p role="status">{msg}</p><div>{peg ? [bot("Copiar pegatina", copia, true), bot("Guardar", guarda, false)] : share ? [bot("Compartir", comparte, true), bot("Guardar", guarda, false)] : bot("Guardar imagen", guarda, true)}</div></footer></>}
    </dialog></>;
}
