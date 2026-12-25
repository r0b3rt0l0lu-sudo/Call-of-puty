// Hace de app de Android para grabar y probar Bloqueo: contesta por el puerto como Inicio.java y sirve en /__parada la pantalla «en pausa», que va dentro de la app (compilada antes con `gradle pantallas`).
import { existsSync, readFileSync } from "node:fs";
const PANTALLA = new URL("../../apps/android/src/main/assets/bloqueo.html", import.meta.url);

/** En todas las páginas. `/__parada?app=id&lista=apps` enseña la pausa de esa app; con `&nav`, la de su web. */
function deAndroid(ini) {
  const DIA = 1440, SEM = 7 * DIA, mod = (a, n) => ((a % n) + n) % n, q = new URLSearchParams(location.search), CLAVE = "bloqueo-tuto";
  sessionStorage.setItem("app", "prueba");
  const letra = (n, c) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><rect width='96' height='96' rx='24' fill='${c}'/><text x='48' y='66' font-family='sans-serif' font-weight='700' font-size='50' fill='#fff' text-anchor='middle'>${n[0]}</text></svg>`);
  const APPS = [["cal", "Calendario", "#005F94"], ["fb", "Facebook", "#17415A", "facebook.com"], ["juego", "Juego de cartas", "#A87A1B"], ["mapas", "Mapas", "#356A87"], ["nf", "Netflix", "#00263D", "netflix.com"], ["tk", "TikTok", "#0A2230", "tiktok.com"], ["x", "X", "#00334D", "x.com"]].map(([id, n, c, web]) => ({ id, n, i: letra(n, c), web }));
  const franja = (s) => s.split(",").map(Number), hora = (m) => `${(m % DIA / 60) | 0}:${String(m % 60).padStart(2, "0")}`;
  const cubre = (l, m) => l.some((s) => { const [d, de, a] = franja(s), dura = a > de ? a - de : a - de + DIA; return [0, 1, 2, 3, 4, 5, 6].some((i) => d >> i & 1 && mod(m - i * DIA - de, SEM) < dura); });
  const G = JSON.parse(sessionStorage.getItem(CLAVE)) ?? { permiso: true, reels: ["com.instagram.android", "com.google.android.youtube"], apps: [], horas: { reels: ["31,540,840", "127,1320,420"], apps: ["31,540,840", "127,1320,420"] }, ...ini };
  const lista = (k, m) => {
    const h = G.horas[k], on = G[k].map((id) => APPS.find((a) => a.id === id) ?? { id, n: id }); let hasta = null, parte = 0, falta = 0;
    if (cubre(h, m)) { let f = 1, i = 1; while (cubre(h, mod(m + f, SEM))) f++; while (cubre(h, mod(m - i, SEM))) i++; const fin = mod(m + f, SEM), d = mod(((fin / DIA) | 0) - ((m / DIA) | 0), 7); falta = f; parte = i / (i + f); hasta = d === 0 ? `hasta las ${hora(fin)}` : `hasta mañana a las ${hora(fin)}`; }
    return { on, hasta, parte, falta, horas: h.map((s) => { const [dias, de, a] = franja(s); return { id: s, dias, de, a, activa: cubre([s], m) }; }).sort((x, y) => x.de - y.de) };
  };
  const estado = () => { sessionStorage.setItem(CLAVE, JSON.stringify(G)); const d = new Date(), dia = (d.getDay() + 6) % 7, minuto = d.getHours() * 60 + d.getMinutes(), m = dia * DIA + minuto; return { permiso: G.permiso, dia, minuto, reels: lista("reels", m), apps: lista("apps", m) }; };
  if (location.pathname === "/__parada") { const id = q.get("app"), e = { ...estado(), oscuro: false, app: { ...(APPS.find((a) => a.id === id) ?? { id, n: id }), lista: q.get("lista") ?? "reels", nav: q.has("nav") } }; window.Android = { estado: () => JSON.stringify(e), sal() {}, sigue() {}, ritmia() {} }; return; }
  const dice = (o) => setTimeout(() => window.__puente.onmessage?.({ data: JSON.stringify(o) }));
  window.__puente = { postMessage(t) { const m = JSON.parse(t), k = m.lista;
    if (m.t === "hola") dice({ puestos: [] }); if (m.t === "apps") dice({ apps: APPS });
    if (m.t === "elige") { G[k] = G[k].filter((x) => x !== m.app); if (m.on) G[k].push(m.app); }
    if (m.t === "horario") { G.horas[k] = G.horas[k].filter((s) => s !== m.viejo); if (m.nuevo) G.horas[k].push(m.nuevo); }
    if (["elige", "horario", "estado"].includes(m.t)) dice({ estado: estado() }); } };
  // el botón que abre los Ajustes de Android: aquí el permiso queda dado
  window.navigation?.addEventListener("navigate", (e) => { if (!e.destination.url.startsWith("intent:")) return; e.preventDefault(); if (e.destination.url.includes("ajustes/permiso")) { G.permiso = true; dice({ estado: estado() }); } });
}
export async function preparaBloqueo(ctx, ini = {}) {
  await ctx.addInitScript(deAndroid, ini);
  if (existsSync(PANTALLA)) await ctx.route(/\/__parada(\?|$)/, (r) => r.fulfill({ contentType: "text/html", body: readFileSync(PANTALLA, "utf8") }));
}
