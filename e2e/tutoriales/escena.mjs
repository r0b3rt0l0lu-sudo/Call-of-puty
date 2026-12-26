// Graba la app real fotograma a fotograma dentro de un teléfono: el reloj y las animaciones avanzan 1/30 s por captura, así el vídeo va fluido aunque el equipo sea lento.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { preparaBloqueo } from "./bloqueo.mjs";
import { HOY, semilla } from "./datos.mjs";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH ?? "playwright");
const FPS = 30, W = 432, H = 768, X = 24, Y = 142, E = 384 / 390, AH = Math.ceil((H - Y) / E); // teléfono de 390 px, reducido para dejar margen
const HTML = `<!doctype html><html lang="es"><meta name="viewport" content="width=device-width"><style>
body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:linear-gradient(172deg,#A6D8F1,#E3F2FA 34%,#FBF6E6 62%,#E6C878)}
#txt{position:absolute;left:28px;right:24px;top:0;height:${Y - 20}px;display:flex;align-items:flex-end;margin:0;font:640 22px/28px var(--font-rf),sans-serif;letter-spacing:-.01em;color:#00182A;text-wrap:balance}
#tel{box-sizing:content-box;position:absolute;left:${X - 6}px;top:${Y - 6}px;width:384px;height:${H}px;border:6px solid #00263D;border-radius:44px 44px 0 0;overflow:hidden;background:#D9EEF8;box-shadow:0 18px 50px rgba(0,38,61,.28)}
#tel>div{height:100%;clip-path:inset(0 round 38px 38px 0 0)}
iframe{max-width:none;border:0;width:390px;height:${AH}px;transform-origin:0 0;display:block}
#dedo{position:absolute;left:0;top:0;width:46px;height:46px;margin:-23px;border-radius:50%;background:rgba(217,169,63,.42);box-shadow:inset 0 0 0 2.5px #C08F22,0 3px 10px rgba(0,38,61,.3);opacity:0;pointer-events:none}
</style><body><p id="txt"></p><div id="tel"><div><iframe id="app"></iframe></div></div><i id="dedo"></i></body></html>`;
const suave = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** g: guion de guiones.mjs. ms: duración de la voz de cada línea. salida: .mp4 mudo, o null para no codificar. foto(n, png): captura al final de cada línea. android: como se ve en la app de Android, con ese estado de Bloqueo. Devuelve cuándo empieza cada línea, en ms. */
export async function graba(g, ms, { base = "http://localhost:3200", salida = null, foto = null, android = g.android } = {}) {
  const b = await chromium.launch({ args: ["--lang=es-ES", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"], env: { ...process.env, LANG: "es_ES.UTF-8", LANGUAGE: "es" } }), ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2.5, hasTouch: true, isMobile: true, locale: "es-ES", timezoneId: "Europe/Madrid", serviceWorkers: "block", permissions: ["microphone"] });
  const p = await ctx.newPage(), errs = []; p.setDefaultTimeout(6000); p.on("pageerror", (e) => errs.push(String(e)));
  try {
    await p.clock.install({ time: new Date(`${HOY}T${g.hora ?? "10:20"}:00+01:00`) });
    await ctx.addInitScript(() => { delete Document.prototype.startViewTransition; }); // congela la página entera: aquí la pantalla cambia sin esa transición
    await ctx.route("**/__escena", (r) => r.fulfill({ contentType: "text/html", body: HTML }));
    if (android) await preparaBloqueo(ctx, android);
    for (const [url, json] of Object.entries(g.ia ?? {})) await ctx.route("**" + url, async (r) => { await new Promise((ok) => setTimeout(ok, 1800)); await r.fulfill({ json }); });
    await p.goto(base + "/__escena"); await p.evaluate((s) => { localStorage.clear(); for (const k in s) localStorage.setItem(k, s[k]); }, semilla(g.datos));
    await p.evaluate((u) => { document.querySelector("#app").src = u; }, g.desde ?? "/");
    const app = await (await p.$("#app")).contentFrame(); await app.waitForURL("**" + (g.desde ?? "/"));
    for (let i = 0; i < 40 && !(await app.$("main:not([aria-busy])")); i++) await p.clock.runFor(100);
    await p.evaluate(() => { const d = document.querySelector("#app").contentDocument; document.documentElement.className = d.documentElement.className; const oculta = d.createElement("style"); oculta.textContent = "main>.status{visibility:hidden}"; d.head.append(oculta); /* «Modo local»: solo sale sin base de datos */ for (const l of d.querySelectorAll(d.querySelector("link[rel=stylesheet]") ? "link[rel=stylesheet]" : "style")) document.head.prepend(l.cloneNode(true)); });
    await p.evaluate(() => { const s = document.createElement("style"); s.textContent = "body{padding:0!important}"; document.head.append(s); }); await p.waitForTimeout(500); await p.evaluate(() => document.fonts.ready);
    const cdp = await ctx.newCDPSession(p), ff = salida && spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", String(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-pix_fmt", "yuv420p", salida], { stdio: ["pipe", "inherit", "inherit"] }), fin = ff && new Promise((r) => ff.on("close", r));
    let n = 0, cam = { s: E, x: 0, y: 0 }, dedo = { x: W / 2, y: H - 60, o: 0, e: 1 }, tareas = new Set(), ladeo = 0; const pend = [];
    const paso = (doc) => { const vistas = (window.__v ??= new WeakSet()); for (const a of doc.getAnimations()) { if (!(a.timeline instanceof DocumentTimeline) && a.timeline?.constructor.name !== "DocumentTimeline") continue; const t = vistas.has(a) ? +a.currentTime : 0; vistas.add(a); a.pause(); const f = a.effect.getComputedTiming().endTime; if (t + 33.3 >= f) a.finish(); else a.currentTime = t + 33.3; } };
    const fotograma = async () => {
      for (const t of tareas) t();
      await p.clock.runFor(n % 3 ? 33 : 34);
      await p.evaluate(({ f, cam, dedo }) => { const paso = (0, eval)("(" + f + ")"); paso(document); const i = document.querySelector("#app"); paso(i.contentDocument); i.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.s})`; const d = document.querySelector("#dedo"); d.style.opacity = dedo.o; d.style.transform = `translate(${dedo.x}px,${dedo.y}px) scale(${dedo.e})`; }, { f: paso.toString(), cam, dedo });
      if (ff || foto) ult = Buffer.from((await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 94, clip: { x: 0, y: 0, width: W, height: H, scale: ff ? 2.5 : 1 } })).data, "base64");
      if (ff && !ff.stdin.write(ult)) await new Promise((r) => ff.stdin.once("drain", r));
      n++;
    };
    let ult; const reloj = () => (n * 1000) / FPS;
    const anima = async (dur, f) => { const N = Math.max(1, Math.round((dur * FPS) / 1000)); for (let i = 1; i <= N; i++) { f(suave(i / N)); await fotograma(); } };
    const caja = async (s) => { const l = typeof s === "string" ? app.locator(s).first() : s; return l.evaluate((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }); };
    const x = {
      app, android: !!android, espera: (t) => anima(t, () => {}),
      /** Desplaza la pantalla hasta dejar `s` a `margen` px de arriba (o hasta la posición, si es un número). */
      async baja(s, margen = 130, dur = 900, dentro = null) { const d = dentro && app.locator(dentro).first(), de = d ? await d.evaluate((e) => e.scrollTop) : await app.evaluate(() => scrollY), a = typeof s === "number" ? s : de + (await caja(s)).y - margen; const pend = []; await anima(dur, (t) => { const y = de + (a - de) * t; pend.push(d ? d.evaluate((e, y) => { e.scrollTop = y; }, y) : app.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y)); }); await Promise.all(pend); },
      /** Acerca la cámara a un elemento, sin salirse de la pantalla. */
      async cerca(s, z = 1.35, dur = 800) { const r = await caja(s), e = E * z, de = { ...cam }, x1 = Math.min(0, Math.max(384 - 390 * e, 192 - (r.x + r.w / 2) * e)), y1 = Math.min(0, Math.max(H - Y - AH * e, (H - Y) / 2 - (r.y + r.h / 2) * e)); await anima(dur, (t) => { cam = { s: de.s + (e - de.s) * t, x: de.x + (x1 - de.x) * t, y: de.y + (y1 - de.y) * t }; }); },
      /** Ladea el teléfono `grados` (derecha abajo si son positivos) y se lo cuenta a la app como lo haría el sensor. */
      async ladea(grados, dur = 600) { const de = ladeo; await anima(dur, (t) => { ladeo = de + (grados - de) * t; pend.push(p.evaluate((g) => { document.querySelector("#tel").style.transform = `rotate(${g}deg)`; const w = document.querySelector("#app").contentWindow; w.dispatchEvent(new w.DeviceOrientationEvent("deviceorientation", { alpha: 0, beta: 60, gamma: (Math.asin(1.732 * Math.tan((g * Math.PI) / 180)) * 180) / Math.PI })); }, ladeo)); }); await Promise.all(pend.splice(0)); },
      /** Cambia de pantalla de golpe, sin que la carga salga en el vídeo. */
      async va(url) { await app.goto(base + url); for (let i = 0; i < 12; i++) { await p.clock.runFor(100); await p.waitForTimeout(60); } },
      async lejos(dur = 700) { const de = { ...cam }; await anima(dur, (t) => { cam = { s: de.s + (E - de.s) * t, x: de.x * (1 - t), y: de.y * (1 - t) }; }); },
      async toca(s, { tras = 500 } = {}) {
        const r = await caja(s), a = { x: X + cam.x + (r.x + r.w / 2) * cam.s, y: Y + cam.y + (r.y + r.h / 2) * cam.s }, de = { ...dedo };
        if (a.y < Y || a.y > H || a.x < X || a.x > W - X) throw new Error(`${g.id}: ${s} queda fuera de la pantalla (${Math.round(a.x)}, ${Math.round(a.y)})`);
        await anima(420, (t) => { dedo = { x: de.x + (a.x - de.x) * t, y: de.y + (a.y - de.y) * t, o: Math.max(de.o, t), e: 1 }; });
        await anima(110, (t) => { dedo.e = 1 - 0.28 * t; }); await p.touchscreen.tap(a.x, a.y); await p.waitForTimeout(40); await anima(160, (t) => { dedo.e = 0.72 + 0.28 * t; });
        const o = { t: 0 }, va = () => { o.t += 1 / FPS; dedo.o = Math.max(0, 1 - Math.max(0, o.t - 0.35) * 4); if (dedo.o === 0) tareas.delete(va); }; tareas.forEach((f) => f.dedo && tareas.delete(f)); va.dedo = true; tareas.add(va); await x.espera(tras);
      },
      async escribe(s, texto) { const l = app.locator(s).first(); await l.focus(); for (const c of texto) { await l.pressSequentially(c); await fotograma(); if (c === " ") await fotograma(); } },
      quitaDedo() { tareas.forEach((f) => f.dedo && tareas.delete(f)); dedo.o = 0; },
    };
    await p.clock.pauseAt((await p.evaluate(() => Date.now())) + 1000); // desde aquí el reloj solo avanza con cada fotograma
    const inicios = [];
    for (const [i, l] of g.lineas.entries()) {
      inicios.push(Math.round(reloj())); const hasta = reloj() + ms[i] + (l.pausa ?? 350);
      await p.evaluate((t) => { const e = document.querySelector("#txt"); e.textContent = t; e.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" }); }, l.t);
      if (l.a) await l.a(x); const sobra = hasta - reloj(); if (sobra > 0) await x.espera(sobra); else if (sobra < -1200) console.warn(`${g.id} línea ${i + 1}: la acción dura ${Math.round(-sobra)} ms más que la voz`);
      if (foto) foto(i, ult);
    }
    const total = reloj(); if (ff) { ff.stdin.end(); await fin; } if (errs.length) throw new Error(errs.join("\n")); return { inicios, total };
  } finally { await b.close(); }
}
