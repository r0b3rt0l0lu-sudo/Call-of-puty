"use client";
import { C, HABITO_OBJ, fromIso, ud } from "@midia/core";
import { Volver } from "@midia/ui/components/Camino";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { FirmaVista } from "../../components/Firma";

/** El objetivo principal que la persona escribió y firmó al entrar. */
export default function Compromiso() {
  const c = C.compromiso, h = C.habits.find(([k]) => k === HABITO_OBJ);
  return <main><header className="dh"><Volver href="/mas" a="Más" /><h1 className="hl" style={{ flex: 1 }}>Mi compromiso</h1></header>
    {!c ? <p className="bd">{ud("Todavía no ha firmado ningún compromiso.", "Todavía no has firmado ningún compromiso.")}</p> : <>
      <section className="panel sec"><Objeto3D kind={C.habitIcons?.[HABITO_OBJ] ?? "estrella"} level={1} size={96} />
        <p className="lb">Mi objetivo principal</p><p className="co-t">{c.texto}</p><FirmaVista v={c.firma} />
        <p className="lb">Firmado el {fromIso(c.fecha).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}</p></section>
      {h && <section className="panel sec"><p className="lb">Cada día</p><p className="ti">{h[1]}</p><p className="lb">Es el hábito que más pesa en la nota. Aparece el primero en Hoy.</p></section>}</>}
  </main>;
}
