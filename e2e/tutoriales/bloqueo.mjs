// Hace de Android para grabar Bloqueo: sirve la pantalla de la app (apps/android, ya compilada con `gradle pantallas`) con un puente de mentira que calcula como Horario.java.
import { readFileSync } from "node:fs";
const PANTALLA = new URL("../../apps/android/src/main/assets/bloqueo.html", import.meta.url);

/** En la página de Bloqueo. `?parada=id&lista=apps` enseña la pausa de esa app; `&nav` la de su web. `?listo` empieza con el permiso dado y los vídeos cortos elegidos. */
function puente() {
  const DIA = 1440, SEM = 7 * DIA, mod = (a, n) => ((a % n) + n) % n, q = new URLSearchParams(location.search), CLAVE = "bloqueo-tuto";
  const NOM = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"], letra = (n, c) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><rect width='96' height='96' rx='24' fill='${c}'/><text x='48' y='66' font-family='sans-serif' font-weight='700' font-size='50' fill='#fff' text-anchor='middle'>${n[0]}</text></svg>`);
  const APPS = [["cal", "Calendario", "#005F94"], ["fb", "Facebook", "#17415A", "facebook.com"], ["juego", "Juego de cartas", "#A87A1B"], ["mapas", "Mapas", "#356A87"], ["nf", "Netflix", "#00263D", "netflix.com"], ["tk", "TikTok", "#0A2230", "tiktok.com"], ["x", "X", "#00334D", "x.com"]].map(([id, n, c, web]) => ({ id, n, i: letra(n, c), web }));
  const franja = (s) => s.split(",").map(Number), hora = (m) => `${(m % DIA / 60) | 0}:${String(m % 60).padStart(2, "0")}`;
  const cubre = (l, m) => l.some((s) => { const [d, de, a] = franja(s), dura = a > de ? a - de : a - de + DIA; return NOM.some((_, i) => d >> i & 1 && mod(m - i * DIA - de, SEM) < dura); });
  const tDias = (d) => (d === 127 ? "Todos los días" : d === 31 ? "De lunes a viernes" : d === 96 ? "Sábados y domingos" : NOM.filter((_, i) => d >> i & 1).map((n) => n.slice(0, 3)).join(", ").replace(/^./, (c) => c.toUpperCase())), tHoras = (de, a) => `De ${hora(de)} a ${hora(a)}${a < de && a > 0 ? " del día siguiente" : ""}`;
  const G = JSON.parse(sessionStorage.getItem(CLAVE)) ?? { permiso: false, reels: [], apps: [], horas: { reels: ["31,540,840", "127,1320,420"], apps: ["31,540,840", "127,1320,420"] } };
  if (q.has("listo")) Object.assign(G, { permiso: true, reels: ["com.instagram.android", "com.google.android.youtube"] });
  const lista = (k, m) => {
    const h = G.horas[k], on = G[k].map((id) => APPS.find((a) => a.id === id) ?? { id, n: id }); let hasta = null, parte = 0, falta = 0;
    if (cubre(h, m)) { let f = 1, i = 1; while (cubre(h, mod(m + f, SEM))) f++; while (cubre(h, mod(m - i, SEM))) i++; const fin = mod(m + f, SEM), d = mod(((fin / DIA) | 0) - ((m / DIA) | 0), 7); falta = f; parte = i / (i + f); hasta = d === 0 ? `hasta las ${hora(fin)}` : `hasta mañana a las ${hora(fin)}`; }
    return { on, hasta, parte, falta, horas: h.map((s) => { const [dias, de, a] = franja(s); return { id: s, dias, de, a, tDias: tDias(dias), tHoras: tHoras(de, a), activa: cubre([s], m) }; }).sort((x, y) => x.de - y.de) };
  };
  const estado = () => { sessionStorage.setItem(CLAVE, JSON.stringify(G)); const d = new Date(), dia = (d.getDay() + 6) % 7, minuto = d.getHours() * 60 + d.getMinutes(), m = dia * DIA + minuto, id = q.get("parada");
    return JSON.stringify({ permiso: G.permiso, oscuro: false, dia, minuto, reels: lista("reels", m), apps: lista("apps", m), ...(id && { app: { ...(APPS.find((a) => a.id === id) ?? { id, n: id }), lista: q.get("lista") ?? "reels", nav: q.has("nav") } }) }); };
  window.Android = { estado, elige: (k, id, on) => { G[k] = G[k].filter((x) => x !== id); if (on) G[k].push(id); return estado(); }, horario: (k, v, n) => { G.horas[k] = G.horas[k].filter((s) => s !== v); if (n) G.horas[k].push(n); return estado(); },
    dice: (s) => { const [d, de, a] = franja(s); return `${tDias(d)}. ${tHoras(de, a)}.`; }, pideApps: () => setTimeout(() => window.apps(APPS), 60), permiso: () => { G.permiso = true; setTimeout(() => window.refresca(), 700); }, ficha() {}, sal() {}, sigue() {}, ritmia() {} };
}
/** En Más: la app de Android dice que tiene Bloqueo, y su fila lleva a la pantalla de arriba. */
function app() {
  if (location.pathname !== "/mas") return;
  window.__puente = { postMessage() { setTimeout(() => this.onmessage?.({ data: '{"bloqueo":true}' })); } };
  addEventListener("click", (e) => { if (!e.target.closest('a[href^="intent://bloqueo"]')) return; e.preventDefault(); e.stopPropagation(); location.href = "/__bloqueo"; }, true);
}
export async function preparaBloqueo(ctx) {
  const html = readFileSync(PANTALLA, "utf8").replace("<style>", () => `<script>(${puente})()</script><style>`);
  await ctx.addInitScript(app); await ctx.route(/\/__bloqueo(\?|$)/, (r) => r.fulfill({ contentType: "text/html", body: html }));
}
