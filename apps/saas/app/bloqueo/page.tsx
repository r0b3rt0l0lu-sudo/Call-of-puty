"use client";
import { useEffect, useState } from "react";
import { C, PASES, conCrono, RESTA, RESTA_PASE, cleanConfig, isoDate, ud, type AppConfig } from "@midia/core";
import Bloqueo, { type Precio } from "@midia/ui/components/Bloqueo";
import Cabecera from "@midia/ui/components/Cabecera";
import Objeto3D from "@midia/ui/components/Objeto3D";
import { enAndroid } from "@midia/ui/lib/barra";
import { loadDays, patchDay } from "@midia/ui/lib/store";
import { FirmaVista } from "../../components/Firma";
import { TiempoRecuperado } from "../../components/ConBloqueo";
import { saveConfig, session } from "../../lib/account";
import { abreBloqueo, android, useBloqueo } from "../../lib/puente";

const guarda = async (x: Partial<AppConfig>) => { const s = await session(); if (!s) throw new Error("sin sesión"); await saveConfig(s.id, cleanConfig({ ...C, ...x })); };
const resta = async (n: number) => { const hoy = isoDate(new Date()), d = (await loadDays())[hoy] ?? {}; await patchDay(hoy, d, ["menos"], (d.menos ?? 0) + n); };
/** Lo que cuesta aflojar, según la cuenta. */
function precio(): Precio {
  const k = C.compromiso, b = C.bloqueo, usados = b?.pases ?? 0;
  return { duro: !!b?.duro, pases: PASES - usados, objetivo: k?.texto ?? "", firma: k?.firma ? <FirmaVista v={k.firma} /> : null, pon: (duro) => guarda({ bloqueo: { ...b, duro: duro || undefined } }),
    cobra: async (como) => { if (como === "firma") return guarda({ compromiso: { ...k!, rota: isoDate(new Date()) } }); if (como === "pase") await guarda({ bloqueo: { ...b, pases: usados + 1 } }); await resta(como === "pase" ? RESTA_PASE : RESTA); } };
}
/** Cerrar al estudiar depende del cronómetro, que es opcional: se activa con él. */
const conEstudio: typeof android = { ...android, estudio: (l, on) => { android.estudio(l, on); if (on && !conCrono(C.features)) void guarda({ features: { ...C.features, crono: true, horas: true } }).catch(() => {}); } };
/** Pausar Reels, Shorts y apps por horario o por tiempo de uso. Solo puede hacerlo la app de Android; en otro sitio se dice. */
export default function Page() {
  const [, pinta] = useState(0), e = useBloqueo(), [tarda, setTarda] = useState(false), app = enAndroid();
  useEffect(() => { const t = setTimeout(() => setTarda(true), 4000); return () => clearTimeout(t); }, []);
  useEffect(() => { const f = () => pinta((n) => n + 1); addEventListener("cfg", f); return () => removeEventListener("cfg", f); }, []);
  if (e) return <Bloqueo e={e} android={conEstudio} precio={precio()} pie={<TiempoRecuperado />} />;
  if (app && !tarda) return <main aria-busy="true"><p>Cargando…</p></main>;
  return <main><Cabecera><h1 className="hl">Bloqueo</h1></Cabecera><section className="panel sec"><Objeto3D kind="candado" level={0} size={120} />
    <p className="bd">{app ? "Android no ha contestado todavía. Bloqueo también se puede abrir sin conexión." : ud("Pausa los Reels, los Shorts y las apps que elija, por horario o por tiempo de uso. Solo funciona dentro de la app de Ritmia para Android.", "Pausa los Reels, los Shorts y las apps que elijas, por horario o por tiempo de uso. Solo funciona dentro de la app de Ritmia para Android.")}</p>
    {app && <button type="button" className="b b-fill" style={{ marginTop: 14 }} onClick={abreBloqueo}>Abrir Bloqueo</button>}</section></main>;
}
