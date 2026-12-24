"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { C, OBJETIVOS, PROFILES, configEntrada, habitosEntrada, iconFor, isoDate, mondayOf, type WGoal } from "@midia/core";
import Interruptor from "@midia/ui/components/Interruptor";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { loadCol, patchDoc } from "@midia/ui/lib/store";
import { FirmaVista, Firmar } from "../../components/Firma";
import PasoTotal from "../../components/PasoTotal";
import { saveConfig, session } from "../../lib/account";
import { OBJ, olvidaPerfil, perfilVisto } from "../../lib/perfiles";
import { olvidaVistas } from "../../lib/vistas";

/** Lo que trae a la persona, dicho por ella; un ejemplo de objetivo y la acción diaria que se propone. Los ids son los de OBJETIVOS. */
const MOTIVO: Record<string, [string, string, string]> = {
  sueno: ["Quiero dormir mejor", "Levantarme con energía todos los días", "Acostarme a mi hora"],
  calma: ["Vivo con demasiado estrés", "Que el trabajo deje de quitarme la calma", "Reservar diez minutos de calma"],
  movimiento: ["Quiero ponerme fuerte", "Correr diez kilómetros antes del verano", "Entrenar treinta minutos"],
  cuidado: ["Quiero cuidarme más", "Sentirme bien con mi cuerpo", "Comer bien en las tres comidas"],
  foco: ["Quiero concentrarme", "Terminar el proyecto que llevo años aplazando", "Una hora sin distracciones"],
  relaciones: ["Quiero estar más con los míos", "Recuperar el tiempo con mi familia", "Un rato de atención plena a alguien"],
  animo: ["Quiero sentirme mejor", "Volver a disfrutar de mis días", "Hacer algo que disfrute"],
  metas: ["No cumplo lo que me propongo", "Abrir mi propio negocio este año", "Dar un paso hacia mi meta"],
  otro: ["Es otra cosa", "Eso que llevo tiempo queriendo cambiar", "Dar un paso hacia mi meta"],
};
const BORRADOR = "entrada", enUrl = () => Math.min(4, +location.hash.slice(1) || 0);
type Paso = "dia" | "motivo" | "objetivo" | "habitos" | "firma" | "hecho";
/** Entrada: qué le trae, su objetivo principal escrito por la persona, los primeros hábitos y una firma simbólica. Quien ya eligió su tipo de día en la portada no lo repite. */
export default function Onboarding() {
  const r = useRouter(), [pasos, setPasos] = useState<Paso[]>([]), [n, setN] = useState(0), [perfil, setPerfil] = useState(""), [motivo, setMotivo] = useState(""), [texto, setTexto] = useState(""), [diario, setDiario] = useState("");
  const [hab, setHab] = useState<string[]>([]), [firma, setFirma] = useState(""), [escribe, setEscribe] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [total, setTotal] = useState(false), h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (C.onboarded) { r.replace("/"); return; } const v = perfilVisto(), hay = PROFILES.some((p) => p.id === v); if (hay) setPerfil(v); setPasos([...(hay ? [] : ["dia" as const]), "motivo", "objetivo", "habitos", "firma", "hecho"]);
    try { const b = JSON.parse(sessionStorage.getItem(BORRADOR) ?? "null"); if (b) { if (!hay) setPerfil(b.perfil); setMotivo(b.motivo); setTexto(b.texto); setDiario(b.diario); setHab(b.hab); if (b.motivo) setN(enUrl()); } } catch { /* sin almacenamiento */ }
    // Cada paso es una entrada del historial: el botón Atrás del móvil vuelve al paso anterior en vez de salir y perder lo escrito
    const atras = () => { if (!C.onboarded) { setN(enUrl()); setErr(""); } }; addEventListener("popstate", atras); return () => removeEventListener("popstate", atras); }, []); // eslint-disable-line
  useEffect(() => { if (pasos.length && !C.onboarded) try { sessionStorage.setItem(BORRADOR, JSON.stringify({ perfil, motivo, texto, diario, hab })); } catch { /* sin almacenamiento */ } }, [pasos, perfil, motivo, texto, diario, hab]);
  const ve = (k: number) => { history.pushState(null, "", "#" + k); setN(k); setErr(""); };
  useEffect(() => { if (n) { scrollTo(0, 0); h1.current?.focus({ preventScroll: true }); } }, [n]);
  if (!pasos.length) return <main aria-busy="true"><p>Cargando…</p></main>;
  const paso = pasos[n], sig = () => ve(n + 1), M = MOTIVO[motivo] ?? MOTIVO.otro, o = OBJETIVOS.find((x) => x.id === motivo)?.o ?? "estrella", lista = perfil ? habitosEntrada(perfil, motivo) : [];
  const eligeMotivo = (id: string) => { if (id !== motivo) { setMotivo(id); setDiario(MOTIVO[id][2]); const l = habitosEntrada(perfil, id); setHab([...l.slice(0, 2), ...l.filter(([k]) => !k.startsWith("cr-")).slice(0, 1)].map(([k]) => k)); } sig(); };
  const sella = async () => { setBusy(true); setErr(""); try {
    const s = await session(); if (!s) { r.replace("/acceso"); return; }
    const hoy = isoDate(new Date()), mon = mondayOf(hoy), t = texto.trim(), big: WGoal[] = (await loadCol("weeks"))[mon]?.big ?? [];
    if (big.length < 5 && !big.some((g) => g.text === t)) await patchDoc("weeks", mon, ["big"], [...big, { text: t, done: false }]); // también es el objetivo disruptivo de la semana
    await saveConfig(s.id, configEntrada({ perfil, objetivo: motivo, texto, diario, habitos: hab, firma, hoy }));
    olvidaPerfil(); olvidaVistas(); try { localStorage.removeItem("hwPref"); } catch { /* sin almacenamiento */ } // los pesos cambiados en este navegador con otra cuenta no pasan a la nueva
    try { sessionStorage.removeItem(BORRADOR); } catch { /* sin almacenamiento */ }
    setN(n + 1); history.go(-n); // sellado: los pasos salen del historial
  } catch { setErr("No se ha podido guardar. Compruebe la conexión e inténtelo de nuevo."); } setBusy(false); };
  const Hl = (t: string) => <h1 className="hl" ref={h1} tabIndex={-1}>{t}</h1>, valida = firma.startsWith("t:") ? firma.trim().length > 3 : firma.length > 40;
  const pie = (b: string, ok: boolean, f: () => void) => <div className="en-f">{err && <p className="msg" role="alert">{err}</p>}<button type="button" className="b b-fill" disabled={!ok || busy} aria-busy={busy} onClick={f}>{b}</button></div>;
  if (paso === "hecho") return <main className="en"><div className="en-c en-s"><Objeto3D kind={o} level={1} size={150} />{Hl("Compromiso sellado")}<p className="co-t">{texto.trim()}</p><FirmaVista v={firma} />
      <p className="bd">Durante tres días la aplicación se muestra en su versión sencilla y le descubre una parte cada vez. Después se pasa a la versión total.</p></div>
    <div className="en-f"><button type="button" className="b b-fill" onClick={() => r.replace("/")}>Empezar mi primer día</button><button type="button" className="b b-text" onClick={() => setTotal(true)}>Ir ya a la versión total</button></div>
    {total && <PasoTotal onClose={() => setTotal(false)} />}</main>;
  return <main className="en">
    <div className="en-p">{n > 0 && <button type="button" className="ib" aria-label="Volver al paso anterior" onClick={() => history.back()}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M19 12H5M11 6l-6 6 6 6" /></svg></button>}<div role="progressbar" aria-label="Pasos de la entrada" aria-valuemin={1} aria-valuemax={pasos.length - 1} aria-valuenow={n + 1}><i style={{ width: `${((n + 1) / (pasos.length - 1)) * 100}%` }} /></div></div>
    <div key={paso} className="en-c">
      {paso === "dia" && <>{Hl("¿Cómo es su día?")}<p className="bd">Con esto se preparan las rutinas. Todo se puede cambiar después.</p>
        {PROFILES.map((p) => <button key={p.id} type="button" className="op op-o" onClick={() => { if (p.id !== perfil) { setPerfil(p.id); setMotivo(""); } sig(); }}><Objeto3D kind={OBJ[p.id] ?? "estrella"} level={perfil === p.id ? 1 : 0.6} size={60} /><span><b>{p.name}</b><br /><small>{p.desc}</small></span></button>)}</>}
      {paso === "motivo" && <>{Hl("¿Qué le preocupa o qué quiere mejorar?")}<p className="bd">La razón por la que ha abierto Ritmia.</p>
        {Object.entries(MOTIVO).map(([id, [t]]) => <button key={id} type="button" className="op op-o" onClick={() => eligeMotivo(id)}><Objeto3D kind={OBJETIVOS.find((x) => x.id === id)?.o ?? "estrella"} level={motivo === id ? 1 : 0.6} size={60} /><b>{t}</b></button>)}</>}
      {paso === "objetivo" && <>{Hl("Escriba su objetivo principal")}<p className="bd">Uno solo, y que importe de verdad, aunque hoy parezca demasiado.</p>
        <label>Mi objetivo<textarea rows={3} maxLength={160} value={texto} placeholder={M[1]} onChange={(e) => setTexto(e.target.value)} /></label><p className="lb voz-h">Para decirlo con la voz, toque el micrófono.</p>
        <label>Lo que haré cada día para acercarme<span className="lb">Cada día recibirá una nota de 0 a 10. Este hábito será el que más cuente.</span><input value={diario} maxLength={40} onChange={(e) => setDiario(e.target.value)} /></label><p className="lb" style={{ marginTop: 16 }}>Si permite usar la IA, el Coach, que funciona con Claude, tendrá en cuenta el objetivo en cada consulta.</p></>}
      {paso === "habitos" && <>{Hl("Sus primeros hábitos")}<p className="bd">Acompañan a su objetivo. Bastan dos o tres para empezar.</p>
        <div className="group">{lista.map(([k, ob, l]) => { const on = hab.includes(k); return <div key={k} className="ar"><Objeto3D kind={ob || iconFor(k, l)} level={on ? 1 : 0.15} size={44} /><span className="ar-t"><b>{l}</b></span><Interruptor on={on} label={l} onChange={(v) => setHab(v ? [...hab, k] : hab.filter((x) => x !== k))} /></div>; })}</div>
        {hab.length < 2 && <p className="lb" role="status">Elija al menos dos.</p>}</>}
      {paso === "firma" && <>{Hl("Selle su compromiso")}<p className="co-t">{texto.trim()}</p><p className="bd">Cada día: {diario.trim()}</p>
        {escribe ? <label>Su nombre, como firma<input autoFocus value={firma.slice(2)} maxLength={40} autoComplete="name" onChange={(e) => setFirma("t:" + e.target.value)} /></label> : <Firmar v={firma} onChange={setFirma} />}
        <div className="gu-b">{!escribe && firma && <button type="button" className="b b-text" onClick={() => setFirma("")}>Borrar</button>}<button type="button" className="b b-text" onClick={() => { setEscribe(!escribe); setFirma(escribe ? "" : "t:"); }}>{escribe ? "Prefiero dibujarla" : "Prefiero escribir mi nombre"}</button></div>
        <p className="lb">Es una firma simbólica, sin valor legal.</p></>}
    </div>
    {paso === "objetivo" && pie("Continuar", !!texto.trim() && !!diario.trim(), sig)}{paso === "habitos" && pie("Continuar", hab.length >= 2, sig)}{paso === "firma" && pie(busy ? "Sellando…" : "Sellar mi compromiso", valida, sella)}
  </main>;
}
