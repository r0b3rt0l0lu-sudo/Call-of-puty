import { ud } from "@midia/core";
import { hasta, lista, num, seguidos, tramos, WIDGETS, type Estado, type IdWidget } from "./widgets";

// Colores de packages/ui/src/ritmia.css. El widget no conoce el tema del móvil: lleva siempre los mismos.
const AZUL = "#005F94", TINTA = "#00182A", SUAVE = "#17415A", CIAN = "#12A9E4";
type Ctx = CanvasRenderingContext2D;
const objeto = async (kind: string, px: number, lv: number) => (await import("@midia/ui/lib/escena3d")).quieto(kind, px, lv);
const FONDO = { cielo: ["#D5F0FC", "#7CC6EC"], hondo: ["#0A6FA6", "#00263C"], cian: ["#19A7DF", "#005F94"], oro: ["#FFF3D3", "#E2B34C"], papel: ["#FFFFFF", "#E3F3FC"] };
/** El recuadro, desde `y`: por encima asoma el objeto. */
const placa = (c: Ctx, w: number, h: number, f: keyof typeof FONDO, y = 0) => { const g = c.createLinearGradient(0, y, w * 0.45, h); FONDO[f].forEach((x, i) => g.addColorStop(i, x)); c.fillStyle = g; c.beginPath(); c.roundRect(0, y, w, h - y, 84); c.fill(); };
/** Superficie del agua a la altura `y`. */
const ola = (c: Ctx, w: number, h: number, y: number, amp: number, fase: number) => { c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin((x / w) * Math.PI * 2 + fase) * amp); c.lineTo(w, h); c.closePath(); };
/** Título que cabe en `max` de ancho y en dos líneas; si no, acaba en puntos suspensivos. */
const lineas = (c: Ctx, t: string, max: number) => { const out = [""]; for (const p of t.split(" ")) { const s = (out[out.length - 1] + " " + p).trim(); if (c.measureText(s).width <= max || !out[out.length - 1]) out[out.length - 1] = s; else out.push(p); }
  const l = out.slice(0, 2); if (out.length > 2) l[1] += "…"; return l.map((s) => { while (s.length > 2 && c.measureText(s).width > max) s = s.replace(/…?$/, "").slice(0, -1) + "…"; return s; }); };

export async function pinta(id: IdWidget, e: Estado): Promise<HTMLCanvasElement> {
  const { w, h } = WIDGETS.find((x) => x.id === id)!, cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const c = cv.getContext("2d")!, css = getComputedStyle(document.documentElement), flex = css.getPropertyValue("--font-rf") || "sans-serif", disp = css.getPropertyValue("--font-d") || flex, F = (px: number, peso = 600) => `${peso} ${px}px ${flex}`, D = (px: number) => `800 expanded ${px}px ${disp}`;
  await Promise.all([document.fonts.load(F(40)), document.fonts.load(D(40))]).catch(() => {});
  const lleno = e.n > 0 && e.hechos === e.n, pon = (t: string, x: number, y: number, font: string, color: string) => { c.font = font; c.fillStyle = color; c.fillText(t, x, y); };
  /** Reparte el texto en líneas dentro de `max` y devuelve la altura de la última. */
  const parrafo = (t: string, x: number, y: number, max: number, font: string, color: string, salto: number) => { c.font = font; const l = lineas(c, t, max); l.forEach((s, i) => pon(s, x, y + i * salto, font, color)); return y + (l.length - 1) * salto; };
  /** Una sola línea con la letra que ya está puesta. */
  const corta = (t: string, max: number) => { if (c.measureText(t).width <= max) return t; while (t && c.measureText(t + "…").width > max) t = t.slice(0, -1); return t.trimEnd() + "…"; };
  if (id === "siguiente") {
    placa(c, w, h, lleno ? "oro" : "cielo", 56); c.drawImage(await objeto(e.sig?.o ?? "estrella", 470, lleno ? 1 : 0.45), w - 470, -6);
    if (e.sig) {
      pon(e.quedan.length === 1 ? "Lo último de hoy" : `Lo siguiente, quedan ${e.quedan.length}`, 60, 126, F(38, 550), SUAVE);
      const y = parrafo(e.sig.l || "Su próximo hábito", 60, 196, w - 500, `700 expanded 58px ${disp}`, TINTA, 62), racha = e.sig.racha > 1 ? seguidos(e.sig.racha) : ud("Empiece hoy la racha", "Empieza hoy la racha");
      (y < 200 && e.sig.meta ? [racha, `Meta: ${e.sig.meta}`] : [racha]).forEach((t, i) => pon(t, 60, y + 50 + i * 46, F(38, 550), SUAVE)); // con el título en dos líneas, la meta no cabe sobre el botón
      c.fillStyle = AZUL; c.beginPath(); c.roundRect(60, 330, 260, 108, 54); c.fill(); c.textAlign = "center"; pon("Hecho", 190, 398, F(44, 650), "#fff");
    } else { ["Día", "completo"].forEach((t, i) => pon(t, 60, 206 + i * 78, `700 expanded 72px ${disp}`, TINTA)); pon(`${e.n} de ${e.n} hábitos`, 60, 356, F(42), SUAVE); }
  } else if (id === "dia") {
    c.beginPath(); c.roundRect(0, 0, w, h, 84); c.clip(); placa(c, w, h, lleno ? "oro" : "papel");
    const y = h * (1 - e.lv) + 6, agua = c.createLinearGradient(0, y, 0, h), texto = (a: string, b: string) => { pon(lleno ? "Día completo" : "Hoy", 48, 84, F(40), b); pon(String(e.hechos), 42, 268, D(200), a); const x = 42 + c.measureText(String(e.hechos)).width + 14; pon(`de ${e.n}`, x, 268, `700 expanded 46px ${disp}`, b);
      const faltan = e.quedan.map((q) => q.l).filter(Boolean); parrafo(lleno ? "Todo hecho" : faltan.length ? `${faltan.length > 1 ? "Faltan" : "Falta"} ${lista(faltan, 1)}` : `Faltan ${e.quedan.length}`, 48, 350, w - 90, F(40), b, 50); };
    agua.addColorStop(0, CIAN); agua.addColorStop(1, AZUL); texto(TINTA, SUAVE);
    if (e.lv && !lleno) { c.fillStyle = "rgba(18,169,228,.32)"; ola(c, w, h, y - 16, 13, 2.2); c.fill(); ola(c, w, h, y, 13, 0); c.save(); c.clip(); c.fillStyle = agua; c.fillRect(0, 0, w, h); texto("#fff", "#fff"); c.restore(); }
  } else if (id === "objeto") {
    placa(c, w, h, lleno ? "oro" : "hondo", 96); c.drawImage(await objeto(e.obj.o, 330, e.lv), w - 322, 0); const [a, b] = lleno ? [TINTA, SUAVE] : ["#fff", "#BFE4F7"];
    pon(String(e.obj.racha), 40, 316, D(String(e.obj.racha).length > 2 ? 104 : 150), a); pon(e.obj.racha === 1 ? "día seguido" : "días seguidos", 46, 372, F(42, 650), a);
    c.font = F(38, 500); pon(corta(e.obj.l || (e.obj.mejor > e.obj.racha ? `Récord: ${e.obj.mejor}` : ud("Es su récord", "Es tu récord")), w - 84), 46, 424, F(38, 500), b);
  } else if (id === "semana") {
    placa(c, w, h, "cian"); pon("Media", 56, 92, F(40), "#D9F1FC"); pon(e.media == null ? "–" : num(e.media), 50, 226, D(130), "#fff");
    parrafo(e.media == null ? "Se calcula desde el segundo día" : e.cambio == null ? "Es su primera semana" : e.cambio === 0 ? "Igual que la semana pasada" : `${num(Math.abs(e.cambio))} ${e.cambio > 0 ? "más" : "menos"} que la semana pasada`, 56, 300, 270, F(38, 550), "#fff", 48);
    const x0 = 362, paso = (w - x0 - 44) / 7, an = 58, y = 104, al = 278; c.textAlign = "center";
    e.semana.forEach((n, i) => { const x = x0 + paso * (i + 0.5), f = al * Math.min(1, n / 10), hoy = i === e.hoy; c.save(); c.beginPath(); c.roundRect(x - an / 2, y, an, al, an / 2); c.clip(); c.fillStyle = "rgba(255,255,255,.2)"; c.fillRect(x - an / 2, y, an, al);
      if (n) { c.fillStyle = n >= e.meta ? "#F2C65A" : "#fff"; c.translate(x - an / 2, 0); ola(c, an, y + al, y + al - f + 4, 4, i); c.fill(); } c.restore();
      if (n) pon(num(n), x, 80, F(36, 650), "#fff"); if (hoy) { c.fillStyle = "#fff"; c.beginPath(); c.arc(x, 421, 28, 0, 7); c.fill(); } pon("LMXJVSD"[i], x, 435, F(38, 650), hoy ? AZUL : "#fff"); });
  } else if (id === "vacia") {
    placa(c, w, h, lleno ? "oro" : "papel");
    if (lleno) { c.drawImage(await objeto("estrella", 400, 1), w - 420, 40); pon("Todo hecho", 60, 236, `700 expanded 66px ${disp}`, TINTA); pon(ud("Ya puede dejar el móvil", "Ya puedes dejar el móvil"), 60, 304, F(42), SUAVE); }
    else {
      pon(e.quedan.length === 1 ? "Solo queda uno" : `Quedan ${e.quedan.length}`, 56, 100, `700 expanded 54px ${disp}`, TINTA); c.textAlign = "right"; pon(`${e.hechos} de ${e.n}`, w - 56, 98, F(42), SUAVE); c.textAlign = "center";
      const l = e.quedan.slice(0, 5), ancho = (w - 40) / l.length, s = Math.min(270, ancho * 1.12), cy = l[0].l ? 252 : 290;
      if (l.length === 1) { c.textAlign = "left"; c.drawImage(await objeto(l[0].o, 370, 1), w - 460, 112); parrafo(l[0].l || ud("Termínelo y listo", "Termínalo y listo"), 56, 260, 440, `700 expanded 58px ${disp}`, AZUL, 66); return cv; }
      for (const [i, x] of l.entries()) { const cx = 20 + ancho * (i + 0.5), una = l.length > 2; c.drawImage(await objeto(x.o, Math.round(s), 1), cx - s / 2, cy - s / 2); c.font = F(38); const t = lineas(c, i === 4 && e.quedan.length > 5 ? `Y ${e.quedan.length - 4} más` : x.l, una ? ancho - 14 : ancho - 40); t.forEach((q, j) => pon(q, cx, 402 + (t.length > 1 ? j * 42 : 10), F(38), SUAVE)); }
    }
  } else {
    placa(c, w, h, "hondo"); const claro = "rgba(191,228,247,.34)", tinta = lleno ? "#F2C65A" : "#fff", arriba = e.texto ? 128 : 40, abajo = 392, alto = abajo - arriba;
    if (e.texto) { c.font = F(44, 650); pon(corta(e.texto, w - 120), 60, 96, F(44, 650), "#fff"); }
    if (e.firma) pon(lleno ? "Firmado: día completo" : `${e.hechos} de ${e.n} hábitos firmados hoy`, 60, 436, F(38, 550), lleno ? "#F2C65A" : "#BFE4F7");
    if (e.firma.startsWith("t:")) { // nombre escrito: se descubre de izquierda a derecha
      const t = e.firma.slice(2); let px = 150; do c.font = D(px); while (c.measureText(t).width > w - 140 && (px -= 6) > 30);
      const a = c.measureText(t).width, x = (w - a) / 2, y = arriba + alto / 2 + px * 0.34; c.fillStyle = claro; c.fillText(t, x, y); c.beginPath(); c.rect(x, 0, a * e.lv, h); c.clip(); c.fillStyle = tinta; c.fillText(t, x, y);
    } else if (e.firma) {
      const ts = tramos(e.firma), xs = ts.flat().map((p) => p[0]), ys = ts.flat().map((p) => p[1]), [x0, y0] = [Math.min(...xs), Math.min(...ys)], an = Math.max(...xs) - x0, al = Math.max(...ys) - y0, k = Math.min((w - 150) / (an || 1), (alto - 30) / (al || 1), 6);
      const raya = (l: [number, number][][], color: string, g: number) => { c.strokeStyle = color; c.lineWidth = g; c.lineCap = c.lineJoin = "round"; c.beginPath(); for (const t of l) { const q = t.map(([x, y]) => [(x - x0 - an / 2) * k + w / 2, (y - y0 - al / 2) * k + arriba + alto / 2]); c.moveTo(q[0][0], q[0][1]); // por los puntos medios: el trazo guardado va en enteros y ampliado se vería a pasos
          for (let i = 1; i < q.length - 1; i++) c.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); const z = q[q.length - 1]; c.lineTo(z[0], z[1]); } c.stroke(); };
      raya(ts, claro, 6); raya(hasta(ts, e.lv), tinta, 13);
    } else { c.textAlign = "center"; pon(ud("Firme en Ritmia para empezar", "Firma en Ritmia para empezar"), w / 2, h / 2 + 14, F(44), "#fff"); }
  }
  return cv;
}
