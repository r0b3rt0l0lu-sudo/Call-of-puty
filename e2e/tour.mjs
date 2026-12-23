// Recorrido de todas las pantallas a 400 px: falla si hay errores de consola/página. Uso:
//   node e2e/tour.mjs personal http://localhost:3100   |   node e2e/tour.mjs saas http://localhost:3200
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH ?? "playwright");
const [app, base] = process.argv.slice(2), out = new URL("../docs/capturas/", import.meta.url).pathname;
const PARTES = ["manana", "tareas", "registro", "diario", "noche"].map((p) => "/?p=" + p);
const CAL = ["estudio", "revision", "revision&r=habitos", "revision&r=comunicacion", "revision&r=trabajo"].map((p) => "/calendario?p=" + p);
const routes = app === "personal"
  ? ["/", ...PARTES, "/semana", "/calendario", ...CAL, "/revision", "/progreso", "/rachas", "/coach", "/mas", "/examenes", "/aleman", "/resumen", "/comunicacion", "/cuadrante", "/personaje", "/acciones", "/ajustes"]
  : ["/", ...PARTES, "/semana", "/calendario", ...CAL, "/revision", "/coach", "/mas", "/tutoriales", "/progreso", "/rachas", "/historia", "/examenes", "/tutor", "/foco", ...["guia", "guia&r=sueno", "manana", "tarde", "noche", "habitos", "tecnicas", "retos"].map((x) => "/crecimiento?p=" + x), "/plan", "/ajustes", "/personalizar", ...["habitos", "horario", "rutinas", "preguntas", "tentaciones", "tiempo", "original", "meta", "idioma", "hoy", "barra", "coach", "ia"].map((x) => "/personalizar?p=" + x)];
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage(), errs = [];
p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
if (app === "saas") { // entrada corta en modo demo: elegir perfil (1 clic), y el onboarding completo desde Hoy
  await p.goto(base + "/"); await p.waitForURL("**/onboarding"); await p.getByRole("button", { name: /Opositor/ }).click(); await p.waitForURL(base + "/");
  await p.getByRole("link", { name: "Ver los vídeos" }).waitFor(); await p.getByRole("button", { name: "Ahora no" }).click();
  // con tres días registrados, Hoy ofrece el onboarding completo; se recorre entero
  await p.evaluate(() => { for (const n of [1, 2, 3]) localStorage.setItem("day:" + new Date(Date.now() - n * 864e5).toLocaleDateString("sv"), '{"habits":{"estudio":true}}'); });
  await p.goto(base + "/?p=habitos"); await p.getByRole("link", { name: "Empezar" }).click(); await p.getByText("Paso 1 de 10").waitFor(); await p.getByRole("link", { name: /^Seguir/ }).click();
  await p.getByRole("button", { name: "Cuidar mi salud" }).click(); await p.getByRole("button", { name: "Siguiente" }).click(); await p.locator("[aria-pressed=true]", { hasText: "Oposición" }).waitFor(); await p.getByRole("button", { name: "Siguiente" }).click(); await p.getByText("Pregunta 3 de 12").waitFor();
  for (let n = 3; n <= 10; n++) { await p.getByRole("link", { name: /^Seguir/ }).click(); await p.getByText(`Paso ${n} de 10`).waitFor(); }
  await p.getByRole("link", { name: "Terminar" }).click(); await p.waitForURL(base + "/"); await p.goto(base + "/personalizar"); await p.getByText("Puesta al día").waitFor();
}
for (const r of routes) {
  await p.goto(base + r); await p.waitForSelector("h1", { timeout: 8000 }); await p.waitForTimeout(500);
  const h = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (h > 0) errs.push(`${r}: desborda ${h}px en horizontal`);
  await p.screenshot({ path: `${out}${app}${r === "/" ? "-hoy" : r.replace("/?p=", "-hoy-").replace(/\?p=|&r=/g, "-").replace("/", "-")}.png` });
}
await b.close(); console.log(errs.length ? "FALLO\n" + errs.join("\n") : `OK: ${routes.length} pantallas sin errores (${app})`); process.exit(errs.length ? 1 : 0);
