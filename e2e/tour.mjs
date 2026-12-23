// Recorrido de todas las pantallas a 400 px: falla si hay errores de consola/página. Uso:
//   node e2e/tour.mjs personal http://localhost:3100   |   node e2e/tour.mjs saas http://localhost:3200
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH ?? "playwright");
const [app, base] = process.argv.slice(2), out = new URL("../docs/capturas/", import.meta.url).pathname;
const PARTES = ["manana", "tareas", "registro", "diario", "noche"].map((p) => "/?p=" + p);
const CAL = ["estudio", "revision", "revision&r=habitos", "revision&r=comunicacion", "revision&r=trabajo"].map((p) => "/calendario?p=" + p);
const routes = app === "personal"
  ? ["/", ...PARTES, "/semana", "/calendario", ...CAL, "/revision", "/progreso", "/rachas", "/coach", "/mas", "/examenes", "/aleman", "/resumen", "/comunicacion", "/cuadrante", "/personaje", "/acciones", "/ajustes"]
  : ["/", ...PARTES, "/semana", "/calendario", ...CAL, "/revision", "/coach", "/mas", "/tutoriales", "/progreso", "/crecimiento", "/rachas", "/historia", "/examenes", "/tutor", "/foco", ...["guia&r=sueno", "manana", "tarde", "noche", "habitos", "tecnicas", "retos"].map((x) => "/crecimiento?p=" + x), "/plan", "/ajustes", "/medida", "/personalizar", ...["habitos", "horario", "rutinas", "preguntas", "tentaciones", "tiempo", "original", "meta", "idioma", "hoy", "barra", "coach", "ia"].map((x) => "/personalizar?p=" + x)];
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage(), errs = [];
p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
if (app === "saas") { // entrada corta en modo demo: elegir perfil (1 clic), y el onboarding completo desde Hoy
  await p.goto(base + "/"); await p.waitForURL("**/onboarding"); await p.getByRole("button", { name: /Opositor/ }).click(); await p.waitForURL(base + "/");
  await p.getByRole("link", { name: "Ver los vídeos" }).waitFor(); await p.getByRole("button", { name: "Ahora no" }).click();
  // con tres días registrados, Hoy ofrece el onboarding completo; se recorre entero
  await p.evaluate(() => { for (const n of [1, 2, 3]) localStorage.setItem("day:" + new Date(Date.now() - n * 864e5).toLocaleDateString("sv"), '{"habits":{"estudio":true}}'); });
  await p.goto(base + "/?p=habitos"); await p.locator("[aria-labelledby=sp-t]").getByRole("link", { name: "Empezar" }).click(); await p.getByRole("button", { name: "Seguir" }).click();
  // la ocupación ya la dijo al elegir Opositor: quedan once
  await p.getByText("Pregunta 1 de 11").waitFor(); await p.getByRole("button", { name: "Cuidar mi salud" }).click(); await p.getByRole("button", { name: "Siguiente" }).click(); await p.getByRole("button", { name: "De tarde" }).click(); await p.getByText("Pregunta 3 de 11").waitFor();
  await p.getByRole("button", { name: "Es suficiente, ver la propuesta" }).click(); await p.getByRole("button", { name: "Aplicar y terminar" }).click(); await p.waitForURL(base + "/"); await p.goto(base + "/medida"); await p.getByRole("button", { name: "Todo sigue igual" }).waitFor();
}
if (app === "saas") { // Hoy: tocar un hábito, abrir la nota, entrar en una fila y volver con la flecha y con la pestaña
  const ve = (o) => { if (!o) throw new Error("recorrido de Hoy: " + new Error().stack.split("\n")[2]); }, fila = (t) => p.locator(".fila", { hasText: t });
  await p.goto(base + "/"); await p.locator(".hcell .hobj").nth(1).click(); await p.locator(".hcell.on").waitFor();
  await p.getByRole("button", { name: /^Nota del día/ }).click(); await p.getByRole("dialog").locator(".hstar").first().click(); await p.keyboard.press("Escape");
  await fila("Tareas").scrollIntoViewIfNeeded(); const y = await p.evaluate(() => scrollY); await fila("Tareas").click(); await p.waitForURL("**/?p=tareas"); ve(await p.evaluate(() => scrollY) === 0);
  await p.getByRole("button", { name: "Añadir" }).click(); await p.getByLabel("Nueva tarea", { exact: true }).fill("Prueba"); await p.getByRole("button", { name: "Guardar" }).click();
  await p.getByRole("link", { name: "Volver a Hoy" }).click(); await fila("0 de 1 hecha").waitFor(); ve(Math.abs(await p.evaluate(() => scrollY) - y) < 80);
  await fila("Diario").click(); await p.getByRole("heading", { name: "Diario" }).waitFor(); await p.locator(".tabs a", { hasText: "Hoy" }).click(); await p.getByRole("heading", { name: "Hoy", exact: true }).waitFor();
  await fila("Tareas").click(); await p.goBack(); await p.getByRole("heading", { name: "Hoy", exact: true }).waitFor();
  // una barra guardada con las tres pestañas de antes pasa a la nueva
  await p.evaluate(() => { for (const k of Object.keys(localStorage)) { const v = localStorage.getItem(k); if (v.includes('"onboarded"')) { const c = JSON.parse(v), x = c.onboarded === undefined ? Object.values(c).find((z) => z?.onboarded !== undefined) : c; delete x.barra; x.tabs = ["/crecimiento", "/semana", "/calendario"]; localStorage.setItem(k, JSON.stringify(c)); } } });
  await p.goto(base + "/semana"); ve((await p.locator(".tabs a").allInnerTexts()).join() === "Hoy,Progreso,Crecimiento,Más"); ve((await p.locator(".tabs [aria-current]").innerText()) === "Progreso");
}
for (const r of routes) {
  await p.goto(base + r); await p.waitForSelector("h1", { timeout: 8000 }); await p.waitForTimeout(500);
  const h = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (h > 0) errs.push(`${r}: desborda ${h}px en horizontal`);
  await p.screenshot({ path: `${out}${app}${r === "/" ? "-hoy" : r.replace("/?p=", "-hoy-").replace(/\?p=|&r=/g, "-").replace("/", "-")}.png` });
}
await b.close(); console.log(errs.length ? "FALLO\n" + errs.join("\n") : `OK: ${routes.length} pantallas sin errores (${app})`); process.exit(errs.length ? 1 : 0);
