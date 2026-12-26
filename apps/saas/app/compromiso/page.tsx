"use client";
import Cabecera from "@midia/ui/components/Cabecera";
import { useState } from "react";
import { C, HABITO_OBJ, balance, fromIso, isoDate, renueva, renuevaDesde, ud, type Days } from "@midia/core";
import { Volver } from "@midia/ui/components/Camino";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { useDays } from "@midia/ui/lib/useDays";
import { FirmaCampo, FirmaVista, PrimeraFirma, firmaValida } from "../../components/Firma";
import { saveConfig, session } from "../../lib/account";
import { aDisruptivos } from "../../lib/disruptivos";

const fecha = (i: string) => fromIso(i).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }), dias = (n: number) => `${n} ${n === 1 ? "día" : "días"}`;
/** Firmar otra vez el mismo objetivo, o uno distinto. */
function Renovar({ days, alFirmar, cancela }: { days: Days; alFirmar: () => void; cancela: () => void }) {
  const k = C.compromiso!, h = C.habits.find(([x]) => x === HABITO_OBJ), [texto, setTexto] = useState(k.texto), [diario, setDiario] = useState(h?.[1] ?? ""), [v, setV] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(false);
  const firma = async () => { setBusy(true); setErr(false); try { const s = await session(); if (!s) throw 0; const hoy = isoDate(new Date()); if (texto.trim() !== k.texto) await aDisruptivos(texto.trim(), hoy); await saveConfig(s.id, renueva(C, days, { texto, diario, firma: v, hoy })); scrollTo(0, 0); alFirmar(); } catch { setErr(true); setBusy(false); } };
  return <section className="panel sec wi-f" aria-labelledby="re-t"><h2 className="ti" id="re-t">Renovar el compromiso</h2><p className="lb">{ud("Déjelo igual o cámbielo por el que ahora le importa.", "Déjalo igual o cámbialo por el que ahora te importa.")}</p>
    <label>Mi objetivo<textarea rows={3} maxLength={160} value={texto} onChange={(e) => setTexto(e.target.value)} /></label>
    {h && <label>Lo que haré cada día para acercarme<input value={diario} maxLength={40} onChange={(e) => setDiario(e.target.value)} /></label>}
    <FirmaCampo v={v} onChange={setV} />{err && <p className="msg" role="alert">No se ha podido guardar. {ud("Compruebe la conexión e inténtelo de nuevo.", "Comprueba la conexión e inténtalo de nuevo.")}</p>}
    <div className="gu-b"><button type="button" className="b b-fill" disabled={busy || !texto.trim() || (!!h && !diario.trim()) || !firmaValida(v)} aria-busy={busy} onClick={firma}>Firmar de nuevo</button><button type="button" className="b b-text" onClick={cancela}>Ahora no</button></div></section>;
}
/** El objetivo principal que la persona escribió y firmó, lo que ha cumplido desde entonces y, a los noventa días, renovarlo. */
export default function Compromiso() {
  const { days, ready } = useDays(), [abre, setAbre] = useState(false), [hecho, setHecho] = useState(false), hoy = isoDate(new Date());
  const c = C.compromiso, h = C.habits.find(([k]) => k === HABITO_OBJ), b = c && ready ? balance(C, days, hoy) : null, toca = !!c && (!!c.rota || hoy >= renuevaDesde(c));
  return <main><Cabecera><Volver href="/mas" a="Más" /><h1 className="hl" style={{ flex: 1 }}>Mi compromiso</h1></Cabecera>
    {!c ? <><p className="bd">{ud("Todavía no ha firmado ningún compromiso.", "Todavía no has firmado ningún compromiso.")}</p>{ready && <section className="panel sec"><PrimeraFirma alFirmar={() => setHecho(true)} /></section>}</> : <>
      {hecho && <p className="msg" role="status">Compromiso firmado por noventa días.</p>}
      <section className="panel sec"><Objeto3D kind={C.habitIcons?.[HABITO_OBJ] ?? "estrella"} level={b?.dias ? b.hechos / b.dias : hecho ? 0 : 1} size={96} />
        <p className="lb">Mi objetivo principal</p><p className="co-t">{c.texto}</p>{c.firma ? <FirmaVista v={c.firma} /> : <p className="co-r">Sin firma</p>}
        <p className="lb">Firmado el {fecha(c.fecha)}{c.rota && `. La firma se retiró el ${fecha(c.rota)}, al aflojar el bloqueo.`}</p></section>
      {b && b.dias > 0 && <section className="panel sec" aria-label="Lo cumplido"><p className="lb">Desde que lo {ud("firmó", "firmaste")}</p><p><span className="num3d" style={{ fontSize: 72 }}>{b.hechos}</span> <span className="ti">de {dias(b.dias)}</span></p>
        <p className="lb">{h ? `${h[1]}. Mejor racha: ${dias(b.racha)} sin fallar.` : "Con algo registrado en Ritmia."}{" "}Las pausas no cuentan.</p></section>}
      {toca ? abre ? <Renovar days={days} cancela={() => setAbre(false)} alFirmar={() => { setAbre(false); setHecho(true); }} /> : <section className="panel sec"><h2 className="ti">{c.rota ? ud("Puede volver a firmarlo", "Puedes volver a firmarlo") : ud("Ya puede renovarlo", "Ya puedes renovarlo")}</h2><p className="lb" style={{ margin: "4px 0 12px" }}>{c.rota ? "Empezará a contar desde hoy." : "Han pasado noventa días."} {ud("Fírmelo de nuevo tal como está, o cámbielo.", "Fírmalo de nuevo tal como está, o cámbialo.")}</p><button type="button" className="b b-fill" disabled={!ready} onClick={() => setAbre(true)}>{c.rota ? "Firmar de nuevo" : "Renovar mi compromiso"}</button></section>
        : <p className="lb">Se podrá renovar el {fecha(renuevaDesde(c))}.</p>}
      {h && !abre && <section className="panel sec"><p className="lb">Cada día</p><p className="ti">{h[1]}</p><p className="lb">Es el hábito que más pesa en la nota. Aparece el primero en Hoy.</p></section>}
      {!!c.antes?.length && <><h2 className="ti">Compromisos anteriores</h2><div className="group">{c.antes.map((x) => <div key={x.hasta + x.texto} className="li pad"><div><p className="ti">{x.texto}</p><p className="lb">Del {fecha(x.fecha)} al {fecha(x.hasta)}. {x.hechos} de {dias(x.dias)}</p></div></div>)}</div></>}</>}
  </main>;
}
