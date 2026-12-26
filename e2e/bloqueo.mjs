// Bloqueo al estudiar, la propia voz y el tiempo recuperado, con un Android de mentira. Con la SaaS en marcha y sin Supabase:
//   node e2e/bloqueo.mjs http://localhost:3200 [carpeta para las imágenes] [dark]
import { createRequire } from "node:module";
import { preparaBloqueo } from "./tutoriales/bloqueo.mjs";
import { HISTORIA, HOY, semilla } from "./tutoriales/datos.mjs";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH ?? "playwright");
const [base, out, tema = "light"] = process.argv.slice(2), b = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] }), c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: tema, serviceWorkers: "block", permissions: ["microphone"] }), errs = [];
const ve = (o, q) => { if (!o) throw new Error("bloqueo: " + q); };
await preparaBloqueo(c, { apps: ["tk"], horas: { reels: [], apps: [] }, historia: HISTORIA });
await c.addInitScript(([s, t]) => { if (localStorage.getItem("cfg") || location.pathname === "/__parada") return; for (const k in s) localStorage.setItem(k, s[k]); localStorage.setItem("theme", t); }, [semilla(), tema]);
const p = await c.newPage(); p.setDefaultTimeout(10000); p.on("pageerror", (e) => errs.push(String(e)));
await p.clock.install({ time: new Date(HOY + "T17:00:00") });
const btn = (name, exact = true) => p.getByRole("button", { name, exact }), foto = async (n, o) => { if (out) { await p.clock.fastForward(1500); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/${tema}-${n}.png`, ...o }); } }, G = () => p.evaluate(() => JSON.parse(sessionStorage.getItem("bloqueo-tuto")));

// al estudiar: activa el cronómetro y las cierra desde que empieza hasta que termina, también en pausa
await p.goto(base + "/bloqueo"); await p.getByRole("switch", { name: "Cerrar al estudiar" }).click(); await p.getByText("Se activará al estudiar.").waitFor(); ve((await G()).estudio.reels, "llega a Android");
await p.getByRole("switch", { name: "Cerrar al estudiar" }).click(); await p.getByRole("switch", { name: "Cerrar al estudiar", checked: false }).waitFor(); ve((await p.locator("dialog").count()) === 0, "corregir no cuesta"); await p.getByRole("switch", { name: "Cerrar al estudiar" }).click();
await p.getByRole("link", { name: "Empezar a estudiar" }).click(); await p.getByText("Se cerrarán al empezar").waitFor(); await btn("Empezar").click(); await p.getByText("Cerradas hasta que termine").waitFor(); await foto("foco", { fullPage: true });
await btn("Pausar").click(); ve((await G()).sesion > 0, "la pausa no las abre"); await p.goto(base + "/bloqueo"); await p.getByText("Reels y Shorts en pausa").first().waitFor(); await p.getByText("Hasta que termine la sesión").first().waitFor(); await foto("sesion", { fullPage: true });
await p.getByRole("switch", { name: "Cerrar al estudiar" }).click(); await p.getByRole("heading", { name: "Cuesta 2 puntos" }).waitFor(); await btn("Dejarlo como está").click();
await p.goto(base + "/__parada?app=com.google.android.youtube&lista=reels"); await foto("parada");
await p.goto(base + "/foco"); await btn("Seguir").click(); await p.clock.fastForward(120000); await btn("Terminar").click(); await p.getByText("Se cerrarán al empezar").waitFor(); ve((await G()).sesion === 0, "al terminar se abren");

// la voz: grabar, guardar, oírla y borrarla
await p.goto(base + "/bloqueo"); await btn("Grabar mi mensaje").click(); await foto("voz"); await btn("Empezar a grabar").click(); await btn("Terminar").waitFor(); await p.waitForTimeout(800); await p.clock.fastForward(4000); await foto("graba"); await btn("Terminar").click(); await btn("Repetir").waitFor(); await foto("grabada"); await btn("Guardar").click();
await p.getByText(/Oirá su mensaje de \d+ s/).waitFor(); ve((await G()).voz >= 4, "duración"); await btn("Escuchar").click(); ve((await p.evaluate(() => window.__suena)) === 1, "suena"); await btn("Cambiar").click(); await btn("Borrar mi mensaje").click(); await btn("Grabar mi mensaje").waitFor(); await btn("Grabar mi mensaje").click(); await btn("Empezar a grabar").click(); await btn("Terminar").waitFor(); await p.clock.fastForward(21000); await btn("Guardar").click(); await p.getByText("mensaje de 20 s").waitFor();
if (out) await p.goto(base + "/__parada?app=com.google.android.youtube&lista=reels"), await foto("parada-voz");

// el tiempo recuperado, en Bloqueo y en Progreso
await p.goto(base + "/progreso"); await p.getByRole("heading", { name: "Tiempo recuperado" }).waitFor(); await p.getByText(/menos en las apps elegidas/).waitFor(); await foto("progreso", { fullPage: true }); await p.goto(base + "/bloqueo"); await p.getByRole("heading", { name: "Tiempo recuperado" }).scrollIntoViewIfNeeded(); await foto("bloqueo", { fullPage: true });
await b.close(); console.log(errs.length ? "FALLO\n" + errs.join("\n") : "OK: bloqueo"); process.exit(errs.length ? 1 : 0);
