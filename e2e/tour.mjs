// Recorrido de todas las pantallas a 400 px: falla si hay errores de consola/página. Uso:
//   node e2e/tour.mjs personal http://localhost:3100   |   node e2e/tour.mjs saas http://localhost:3200
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH ?? "playwright");
const [app, base] = process.argv.slice(2), out = new URL("../docs/capturas/", import.meta.url).pathname;
const routes = app === "personal"
  ? ["/", "/semana", "/calendario", "/rachas", "/coach", "/mas", "/historia", "/examenes", "/aleman", "/resumen", "/comunicacion", "/cuadrante", "/personaje", "/acciones", "/ajustes"]
  : ["/", "/semana", "/calendario", "/coach", "/mas", "/rachas", "/historia", "/examenes", "/tutor", "/resumen", "/foco", "/plan", "/ajustes"];
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage(), errs = [];
p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
if (app === "saas") { // onboarding rápido en modo demo
  await p.goto(base + "/"); await p.waitForURL("**/onboarding"); await p.getByRole("button", { name: /Opositor/ }).click(); for (let i = 0; i < 6; i++) await p.getByRole("button", { name: "Siguiente", exact: true }).click();
  await p.getByLabel("Quitar ").count(); await p.getByLabel("Paso propio (mañana)").fill("Meditar"); await p.getByRole("button", { name: "Añadir" }).first().click(); await p.getByText("Autosugestión").first().click();
  await p.getByRole("button", { name: "Siguiente", exact: true }).click(); await p.getByRole("button", { name: "Empezar" }).click(); await p.waitForURL(base + "/");
}
for (const r of routes) {
  await p.goto(base + r); await p.waitForSelector("h1", { timeout: 8000 }); await p.waitForTimeout(500);
  const h = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (h > 0) errs.push(`${r}: desborda ${h}px en horizontal`);
  await p.screenshot({ path: `${out}${app}${r === "/" ? "-hoy" : r.replace("/", "-")}.png` });
}
await b.close(); console.log(errs.length ? "FALLO\n" + errs.join("\n") : `OK: ${routes.length} pantallas sin errores (${app})`); process.exit(errs.length ? 1 : 0);
