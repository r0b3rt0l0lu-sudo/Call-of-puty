import { ud } from "@midia/core";
import { hasta, tramos, WIDGETS, type Estado, type IdWidget } from "./widgets";

// Colores de packages/ui/src/ritmia.css. El widget no conoce el tema del móvil: lleva siempre los claros.
const AZUL = "#005F94", TINTA = "#00182A", SUAVE = "#17415A", HUECO = "#C3E0F4", ORO = "#D9A93F";
type Ctx = CanvasRenderingContext2D;
const objeto = async (kind: string, px: number, lv: number) => (await import("@midia/ui/lib/escena3d")).quieto(kind, px, lv);
const placa = (c: Ctx, w: number, h: number, color: string | CanvasGradient = "#fff") => { c.beginPath(); c.roundRect(0, 0, w, h, 84); c.clip(); c.fillStyle = color; c.fillRect(0, 0, w, h); };
const azul = (c: Ctx, h: number) => { const g = c.createLinearGradient(0, 0, h * 0.4, h); g.addColorStop(0, "#0078B5"); g.addColorStop(1, AZUL); return g; };
/** Título que cabe en `max` de ancho y en dos líneas; si no, acaba en puntos suspensivos. */
const lineas = (c: Ctx, t: string, max: number) => { const out = [""]; for (const p of t.split(" ")) { const s = (out[out.length - 1] + " " + p).trim(); if (c.measureText(s).width <= max || !out[out.length - 1]) out[out.length - 1] = s; else out.push(p); }
  const l = out.slice(0, 2); if (out.length > 2) l[1] += "…"; return l.map((s) => { while (s.length > 2 && c.measureText(s).width > max) s = s.replace(/…?$/, "").slice(0, -1) + "…"; return s; }); };

export async function pinta(id: IdWidget, e: Estado): Promise<HTMLCanvasElement> {
  const { w, h } = WIDGETS.find((x) => x.id === id)!, cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const c = cv.getContext("2d")!, css = getComputedStyle(document.documentElement), flex = css.getPropertyValue("--font-rf") || "sans-serif", disp = css.getPropertyValue("--font-d") || flex, F = (px: number, peso = 600) => `${peso} ${px}px ${flex}`, D = (px: number) => `800 expanded ${px}px ${disp}`;
  await Promise.all([document.fonts.load(F(40)), document.fonts.load(D(40))]).catch(() => {});
  const lleno = e.n > 0 && e.hechos === e.n;
  if (id === "firma") {
    placa(c, w, h); c.lineCap = c.lineJoin = "round";
    if (e.firma.startsWith("t:")) { // nombre escrito: se descubre de izquierda a derecha
      const t = e.firma.slice(2); let px = 170; do c.font = D(px); while (c.measureText(t).width > w - 140 && (px -= 6) > 30);
      const a = c.measureText(t).width, x = (w - a) / 2, y = h / 2 + px * 0.34; c.fillStyle = HUECO; c.fillText(t, x, y); c.beginPath(); c.rect(x, 0, a * e.lv, h); c.clip(); c.fillStyle = lleno ? ORO : AZUL; c.fillText(t, x, y);
    } else if (e.firma) {
      const ts = tramos(e.firma), xs = ts.flat().map((p) => p[0]), ys = ts.flat().map((p) => p[1]), [x0, y0] = [Math.min(...xs), Math.min(...ys)], an = Math.max(...xs) - x0, al = Math.max(...ys) - y0, k = Math.min((w - 150) / (an || 1), (h - 130) / (al || 1), 6);
      const raya = (l: [number, number][][], color: string, g: number) => { c.strokeStyle = color; c.lineWidth = g; c.beginPath(); for (const t of l) { const q = t.map(([x, y]) => [(x - x0 - an / 2) * k + w / 2, (y - y0 - al / 2) * k + h / 2]); c.moveTo(q[0][0], q[0][1]); // por los puntos medios: el trazo guardado va en enteros y ampliado se vería a pasos
          for (let i = 1; i < q.length - 1; i++) c.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); const z = q[q.length - 1]; c.lineTo(z[0], z[1]); } c.stroke(); };
      raya(ts, HUECO, 6); raya(hasta(ts, e.lv), lleno ? ORO : AZUL, 13);
    } else { c.fillStyle = SUAVE; c.font = F(44, 450); c.textAlign = "center"; c.fillText(ud("Firme en Ritmia para empezar", "Firma en Ritmia para empezar"), w / 2, h / 2 + 14); }
  } else if (id === "objeto") c.drawImage(await objeto(e.objeto, w, e.lv), 0, 0);
  else if (id === "vacia") {
    const l = e.habs, cols = l.length > 5 ? Math.ceil(l.length / 2) : Math.max(1, l.length), filas = Math.ceil(l.length / cols), s = Math.min(w / cols, h / Math.max(1, filas), 300);
    for (const [i, x] of l.entries()) if (!x.ok) c.drawImage(await objeto(x.o, Math.round(s), 1), ((i % cols) + 0.5) * (w / cols) - s / 2, (Math.floor(i / cols) + 0.5) * (h / filas) - s / 2); // cada uno conserva su sitio: lo que falta se nota
  } else if (id === "dia") {
    const texto = (col: string, col2: string) => { c.fillStyle = col; c.font = D(210); c.fillText(String(e.hechos), 50, 285); c.fillStyle = col2; c.font = F(42); c.fillText(lleno ? "Día completo" : `de ${e.n} hoy`, 58, 412); };
    placa(c, w, h); texto(TINTA, SUAVE); c.save(); c.beginPath(); c.rect(0, h * (1 - e.lv), w, h); c.clip(); c.fillStyle = azul(c, h); c.fillRect(0, 0, w, h); texto("#fff", "#fff"); c.restore();
    if (lleno) { c.strokeStyle = ORO; c.lineWidth = 28; c.beginPath(); c.roundRect(0, 0, w, h, 84); c.stroke(); }
  } else if (id === "siguiente") {
    placa(c, w, h, lleno ? azul(c, h) : "#fff"); c.drawImage(await objeto(e.sig?.o ?? "estrella", 300, 0.3), w - 330, 30);
    c.fillStyle = lleno ? "#fff" : SUAVE; c.font = F(38, 450); c.fillText(e.sig ? "Lo siguiente" : "Hoy", 60, 92);
    c.fillStyle = lleno ? "#fff" : TINTA; c.font = `700 expanded 52px ${disp}`; lineas(c, e.sig?.l ?? "Día completo", w - 400).forEach((t, i) => c.fillText(t, 60, 162 + i * 62));
    if (e.sig) { c.fillStyle = AZUL; c.beginPath(); c.roundRect(60, 320, 250, 112, 56); c.fill(); c.fillStyle = "#fff"; c.font = F(42); c.textAlign = "center"; c.fillText("Hecho", 185, 391); }
  } else {
    placa(c, w, h); c.fillStyle = SUAVE; c.font = F(38, 450); c.fillText("Esta semana", 60, 86);
    const paso = (w - 120) / 7, an = 76, y = 116, al = 268; e.semana.forEach((n, i) => { const x = 60 + paso * i + (paso - an) / 2, f = al * Math.min(1, n / 10); c.save(); c.beginPath(); c.roundRect(x, y, an, al, an / 2); c.clip(); c.fillStyle = "#E4F2FC"; c.fillRect(x, y, an, al); c.fillStyle = AZUL; c.fillRect(x, y + al - f, an, f); if (n >= e.meta) { c.fillStyle = ORO; c.fillRect(x, y + al - f, an, 16); } c.restore();
      c.fillStyle = TINTA; c.font = F(36); c.textAlign = "center"; c.fillText("LMXJVSD"[i], x + an / 2, y + al + 48); });
  }
  return cv;
}
