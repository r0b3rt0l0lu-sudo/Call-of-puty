"use client";
import { useEffect, useState } from "react";
import { supabase } from "@midia/ui/lib/store";
import { SHARE_KEY } from "../lib/rejilla";
import { session } from "../lib/account";

/** Crea, comparte y anula el enlace público de la rejilla. Va directo a Supabase, sin la cola sin conexión: anular tiene que ser cierto cuando se dice. */
export default function CompartirRejilla() {
  const [token, setToken] = useState<string | null>(), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  const load = async () => { const { data, error } = await supabase!.from("kv").select("data").eq("key", SHARE_KEY).maybeSingle(); if (error) throw error; setToken(data?.data?.token ?? null); };
  useEffect(() => { if (supabase) load().catch(() => {}); }, []); // sin red no se sabe si hay enlace: no se enseña nada
  if (!supabase || token === undefined) return null;
  const url = token && `${location.origin}/r/${token}`;
  const run = (f: () => Promise<void>, fail: string) => async () => { setBusy(true); setMsg(""); try { await f(); } catch { setMsg(fail); } finally { setBusy(false); } };
  const create = run(async () => {
    const s = await session(); if (!s) throw new Error("sin sesión");
    // ignoreDuplicates: si otro dispositivo ya creó uno, se conserva el suyo y se lee después
    const { error } = await supabase!.from("kv").upsert({ user_id: s.id, key: SHARE_KEY, data: { token: crypto.randomUUID() } }, { onConflict: "user_id,key", ignoreDuplicates: true }); if (error) throw error;
    await load();
  }, "No se pudo crear el enlace. Comprueba la conexión.");
  const stop = run(async () => { const { error } = await supabase!.from("kv").delete().eq("key", SHARE_KEY); if (error) throw error; setToken(null); setMsg("Has dejado de compartir. El enlace ya no funciona."); }, "No se pudo anular: el enlace sigue activo. Comprueba la conexión.");
  const send = run(async () => {
    if (navigator.share) { await navigator.share({ title: "Mi rejilla semanal", url: url! }).catch((e) => { if (e.name !== "AbortError") throw e; }); return; }
    await navigator.clipboard.writeText(url!); setMsg("Enlace copiado.");
  }, "No se pudo compartir. Copia el enlace a mano.");
  return <section className="panel sec" aria-labelledby="cr-t" style={{ marginTop: 12 }}><h2 className="ti" id="cr-t">Compartir la rejilla</h2>
    <p className="lb" style={{ margin: "4px 0 12px" }}>{url ? "Quien tenga este enlace ve" : "Con un enlace, quien tú quieras verá"} los nombres de tus hábitos y si los cumpliste en los últimos 7 días. Nada más, y no puede cambiar nada.</p>
    {url && <input type="text" readOnly value={url} aria-label="Enlace para compartir" onFocus={(e) => e.target.select()} style={{ width: "100%", marginBottom: 12 }} />}
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{url
      ? <><button type="button" className="b b-fill" disabled={busy} onClick={send}>Enviar enlace</button><button type="button" className="b b-text" disabled={busy} onClick={stop}>Dejar de compartir</button></>
      : <button type="button" className="b b-tonal" disabled={busy} onClick={create}>Crear enlace</button>}</div>
    <p className="status" role="status">{msg}</p></section>;
}
