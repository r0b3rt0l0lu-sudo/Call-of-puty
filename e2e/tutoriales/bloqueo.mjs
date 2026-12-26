// Hace de app de Android para grabar y probar Bloqueo: contesta por el puerto como Inicio.java y sirve en /__parada la pantalla «en pausa», que va dentro de la app (compilada antes con `gradle pantallas`).
import { existsSync, readFileSync } from "node:fs";
import { ICONOS } from "./iconos.mjs";
const PANTALLA = new URL("../../apps/android/src/main/assets/bloqueo.html", import.meta.url);

/** En todas las páginas. `/__parada?app=id&lista=apps` enseña la pausa de esa app; con `&nav`, la de su web. */
function deAndroid([ini, ICONOS]) {
  const DIA = 1440, SEM = 7 * DIA, mod = (a, n) => ((a % n) + n) % n, q = new URLSearchParams(location.search), CLAVE = "bloqueo-tuto";
  sessionStorage.setItem("app", "prueba");
  const icono = ([f, c, d]) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'><linearGradient id='g' x1='0' y1='1' x2='1' y2='0'><stop stop-color='#FEDA75'/><stop offset='.3' stop-color='#FA7E1E'/><stop offset='.55' stop-color='#D62976'/><stop offset='.8' stop-color='#962FBF'/><stop offset='1' stop-color='#4F5BD5'/></linearGradient><rect x='1' y='1' width='94' height='94' rx='24' fill='${f === "ig" ? "url(#g)" : f}' stroke='#00263D' stroke-opacity='.14' stroke-width='2'/><path transform='translate(21 21) scale(2.25)' fill='${c}' d='${d}'/></svg>`);
  const APPS = [["cal", "Calendario"], ["fb", "Facebook", "facebook.com"], ["juego", "Juego de cartas"], ["mapas", "Mapas"], ["nf", "Netflix", "netflix.com"], ["tk", "TikTok", "tiktok.com"], ["x", "X", "x.com"], ["com.instagram.android", "Instagram"], ["com.google.android.youtube", "YouTube"]].map(([id, n, web]) => ({ id, n, i: icono(ICONOS[id]), web }));
  const franja = (s) => s.split(",").map(Number), hora = (m) => `${(m % DIA / 60) | 0}:${String(m % 60).padStart(2, "0")}`;
  const cubre = (l, m) => l.some((s) => { const [d, de, a] = franja(s), dura = a > de ? a - de : a - de + DIA; return [0, 1, 2, 3, 4, 5, 6].some((i) => d >> i & 1 && mod(m - i * DIA - de, SEM) < dura); });
  const G = JSON.parse(sessionStorage.getItem(CLAVE)) ?? { permiso: true, reels: ["com.instagram.android", "com.google.android.youtube"], apps: [], horas: { reels: ["31,540,840", "127,1320,420"], apps: ["31,540,840", "127,1320,420"] }, topes: {}, uso: {}, estudio: {}, sesion: 0, voz: 0, ...ini };
  const conSesion = (k) => !!G.estudio[k] && G.sesion > 0;
  const lista = (k, m) => {
    const h = G.horas[k], on = G[k].map((id) => ({ ...(APPS.find((a) => a.id === id) ?? { id, n: id }) })); let hasta = null, parte = 0, falta = 0;
    if (cubre(h, m)) { let f = 1, i = 1; while (cubre(h, mod(m + f, SEM))) f++; while (cubre(h, mod(m - i, SEM))) i++; const fin = mod(m + f, SEM), d = mod(((fin / DIA) | 0) - ((m / DIA) | 0), 7); falta = f; parte = i / (i + f); hasta = d === 0 ? `hasta las ${hora(fin)}` : fin % DIA === 0 ? "hasta medianoche" : `hasta mañana a las ${hora(fin)}`; }
    if (!hasta && conSesion(k)) { hasta = "hasta que termine la sesión"; parte = 1; }
    let z = ((m / DIA | 0) + 1) * DIA; const med = z; while (cubre(h, z % SEM)) z++;
    on.forEach((a) => { a.tope = G.topes[k + a.id] ?? 0; a.uso = G.uso[k + a.id] ?? 0; a.fin = a.tope > 0 && a.uso >= a.tope * 60; });
    return { on, estudio: !!G.estudio[k], tras: { hasta: z === med ? "hasta medianoche" : `hasta mañana a las ${hora(z)}`, falta: z - m, parte: (m % DIA) / (m % DIA + z - m) }, hasta, parte, falta, horas: h.map((s) => { const [dias, de, a] = franja(s); return { id: s, dias, de, a, activa: cubre([s], m) }; }).sort((x, y) => x.de - y.de) };
  };
  const estado = () => { sessionStorage.setItem(CLAVE, JSON.stringify(G)); const d = new Date(), dia = (d.getDay() + 6) % 7, minuto = d.getHours() * 60 + d.getMinutes(), m = dia * DIA + minuto; return { permiso: G.permiso, dia, minuto, cortos: APPS.slice(-2), sesion: G.sesion > 0, voz: G.voz, historia: G.historia, reels: lista("reels", m), apps: lista("apps", m) }; };
  if (location.pathname === "/__parada") { const id = q.get("app"), e = { ...estado(), oscuro: false, app: { ...(APPS.find((a) => a.id === id) ?? { id, n: id }), lista: q.get("lista") ?? "reels", nav: q.has("nav") } }; window.Android = { estado: () => JSON.stringify(e), sal() {}, sigue() {}, ritmia() {}, suena() {} }; return; }
  const dice = (o) => setTimeout(() => window.__puente.onmessage?.({ data: JSON.stringify(o) }));
  window.__puente = { postMessage(t) { const m = JSON.parse(t), k = m.lista;
    if (m.t === "hola") dice({ puestos: [] }); if (m.t === "apps") dice({ apps: APPS.slice(0, -2) });
    if (m.t === "elige") { G[k] = G[k].filter((x) => x !== m.app); if (m.on) G[k].push(m.app); }
    if (m.t === "horario") { G.horas[k] = G.horas[k].filter((s) => s !== m.viejo); if (m.nuevo) G.horas[k].push(m.nuevo); }
    if (m.t === "tope") G.topes[k + m.app] = m.min;
    if (m.t === "estudio") G.estudio[k] = m.on; if (m.t === "sesion") { G.sesion = m.ini; dice({ estado: estado() }); } if (m.t === "voz") G.voz = m.seg; if (m.t === "suena") window.__suena = (window.__suena ?? 0) + 1;
    if (["elige", "horario", "tope", "estudio", "voz", "estado"].includes(m.t)) dice({ estado: estado() }); } };
  // el botón que abre los Ajustes de Android: aquí el permiso queda dado
  window.navigation?.addEventListener("navigate", (e) => { if (!e.destination.url.startsWith("intent:")) return; e.preventDefault(); if (e.destination.url.includes("ajustes/permiso")) { G.permiso = true; dice({ estado: estado() }); } });
}
export async function preparaBloqueo(ctx, ini = {}) {
  await ctx.addInitScript(deAndroid, [ini, ICONOS]);
  if (existsSync(PANTALLA)) await ctx.route(/\/__parada(\?|$)/, (r) => r.fulfill({ contentType: "text/html", body: readFileSync(PANTALLA, "utf8") }));
}
