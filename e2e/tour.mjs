// Recorrido de todas las pantallas, en móvil (400 px) y en ordenador (1366 px): falla si hay errores de consola/página. Uso:
//   node e2e/tour.mjs personal http://localhost:3100   |   node e2e/tour.mjs saas http://localhost:3200
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH ?? "playwright");
const [app, base] = process.argv.slice(2), out = new URL("../docs/capturas/", import.meta.url).pathname;
const PARTES = ["manana", "tareas", "registro", "diario", "noche"].map((p) => "/?p=" + p);
const CAL = ["estudio", "revision", "revision&r=habitos", "revision&r=comunicacion", "revision&r=trabajo"].map((p) => "/calendario?p=" + p);
const routes = app === "personal"
  ? ["/", ...PARTES, "/semana", "/calendario", ...CAL, "/revision", "/progreso", "/rachas", "/coach", "/mas", "/examenes", "/aleman", "/resumen", "/comunicacion", "/cuadrante", "/personaje", "/acciones", "/ajustes"]
  : ["/", ...PARTES, "/semana", "/calendario", ...CAL, "/revision", "/coach", "/bloqueo", "/mas", "/tutoriales", "/progreso", "/rachas", "/historia", "/examenes", "/tutor", "/foco", ...["guia", "guia&r=sueno", "manana", "tarde", "noche", "habitos", "tecnicas", "retos"].map((x) => "/crecimiento?p=" + x), "/plan", "/ajustes", "/medida", "/personalizar", ...["habitos", "horario", "entrenos", "rutinas", "preguntas", "tentaciones", "tiempo", "original", "meta", "idioma", "hoy", "barra", "coach", "ia"].map((x) => "/personalizar?p=" + x)];
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 400, height: 860 } }), errs = [];
const abre = async () => { const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(p.url() + " " + e)); p.on("console", (m) => m.type() === "error" && errs.push(`${p.url()} ${m.text()} ${m.location().url}`)); return p; }, p = await abre();
const ve = (o) => { if (!o) throw new Error("recorrido: " + new Error().stack.split("\n")[2]); }, foto = (n) => p.screenshot({ path: `${out}saas-${n}.png` });
const LIGHT = ["/", ...PARTES, "/progreso", "/semana", "/calendario", "/calendario?p=revision", "/calendario?p=estudio", "/rachas", "/crecimiento", ...["guia&r=sueno", "manana", "habitos", "tecnicas", "retos"].map((x) => "/crecimiento?p=" + x), "/mas", "/compromiso", "/tutoriales", "/personalizar"];
/** Abre las rutas de tres en tres. */
const lote = async (rutas, n) => { const cola = [...rutas]; await Promise.all(Array.from({ length: 3 }, async () => { const q = await abre(); await q.setViewportSize(p.viewportSize()); for (let r; (r = cola.shift()); ) await pasa(r, n, q); await q.close(); })); };
/** Abre una ruta, comprueba que no desborda y hace la captura. */
const pasa = async (r, n, p) => { await p.goto(base + r); await p.waitForSelector("h1", { timeout: 20000 }); await p.waitForTimeout(500);
  const h = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (h > 0) errs.push(`${n}${r}: desborda ${h}px en horizontal`);
  await p.screenshot({ path: `${out}${n}${r === "/" ? "-hoy" : r.replace("/?p=", "-hoy-").replace(/\?p=|&r=/g, "-").replace("/", "-")}.png` }); };
// micrófono simulado: el navegador de pruebas no reconoce voz
await p.addInitScript(() => { globalThis.SpeechRecognition = globalThis.webkitSpeechRecognition = class { start() { globalThis.oido = (t) => this.onresult({ results: [[{ transcript: t }]] }); } stop() { this.onend(); } abort() { this.onend(); } }; });
if (app === "saas") { // entrada en modo demo: día, motivo, objetivo, hábitos y firma; después los primeros días y el paso a la total
  const boton = (n) => p.getByRole("button", { name: n }), fila = (t) => p.locator(".fila", { hasText: t }), sigue = boton("Continuar");
  await p.goto(base + "/"); await p.waitForURL("**/permiso"); const permite = (n) => p.getByRole("switch", { name: n });
  ve(await sigue.isDisabled()); await permite(/^Tengo 18/).click(); ve(await sigue.isDisabled()); await permite(/^Permito guardar/).click(); await foto("permiso"); // la IA queda sin marcar
  await sigue.click(); await p.waitForURL("**/onboarding"); await p.reload(); await foto("entrada-dia"); await boton(/Opositor/).click(); await foto("entrada-motivo"); await boton("Quiero ponerme fuerte").click();
  ve(await sigue.isDisabled()); await p.getByLabel("Mi objetivo").fill("Correr diez"); await boton("Dictar con la voz").click(); await boton("Detener el dictado").waitFor(); await p.evaluate(() => globalThis.oido("kilómetros")); await p.evaluate(() => globalThis.oido("kilómetros antes del verano")); await foto("entrada-voz"); await boton("Detener el dictado").click(); await boton("Dictar con la voz").waitFor(); ve((await p.getByLabel("Mi objetivo").inputValue()) === "Correr diez kilómetros antes del verano"); await foto("entrada-objetivo"); await sigue.click(); await p.getByRole("heading", { name: "Sus primeros hábitos" }).waitFor(); await p.goBack(); ve((await p.getByLabel("Mi objetivo").inputValue()) === "Correr diez kilómetros antes del verano"); await p.reload(); ve((await p.getByLabel("Mi objetivo").inputValue()) === "Correr diez kilómetros antes del verano"); await sigue.click(); await p.getByRole("heading", { name: "Sus primeros hábitos" }).waitFor(); await foto("entrada-habitos"); await sigue.click();
  const lienzo = await p.getByRole("img", { name: "Espacio para firmar" }).boundingBox(), en = (x, y) => [lienzo.x + lienzo.width * x, lienzo.y + lienzo.height * y];
  ve(await boton("Sellar mi compromiso").isDisabled()); await p.mouse.move(...en(0.2, 0.6)); await p.mouse.down(); for (let i = 0; i <= 40; i++) await p.mouse.move(...en(0.2 + i * 0.015, 0.5 - 0.28 * Math.sin(i / 2.4) * (1 - i / 60))); await p.mouse.up();
  await foto("entrada-firma"); await boton("Sellar mi compromiso").click(); await p.getByRole("heading", { name: "Compromiso sellado" }).waitFor(); await p.waitForTimeout(900); await foto("entrada-sellado"); await boton("Empezar mi primer día").click(); await p.waitForURL(base + "/");
  // el objetivo queda en los disruptivos de la semana, y su hábito es el primero y el que más pesa
  ve(await p.evaluate(() => Object.keys(localStorage).some((k) => k.startsWith("weeks:") && localStorage.getItem(k).includes("diez kilómetros")))); ve((await p.locator(".hcell").first().innerText()).includes("Entrenar treinta minutos"));
  // Hoy: la guía avanza al cumplir un hábito; se entra en una fila y se vuelve con la flecha, la pestaña y el navegador
  await p.getByText("Día 1 de 3").waitFor(); await p.getByRole("heading", { name: "Cumpla su primer hábito" }).waitFor(); await p.locator(".hcell .hobj").first().click(); await p.locator(".hcell.on").waitFor(); await p.getByRole("heading", { name: "Apunte algo que hacer hoy" }).waitFor();
  await boton(/^Nota del día/).click(); await p.getByRole("dialog").locator(".hstar").first().waitFor(); await p.keyboard.press("Escape");
  await fila("Tareas").scrollIntoViewIfNeeded(); const y = await p.evaluate(() => scrollY); await fila("Tareas").click(); await p.waitForURL("**/?p=tareas"); ve(await p.evaluate(() => scrollY) === 0);
  await boton("Añadir").click(); await p.getByLabel("Nueva tarea", { exact: true }).fill("Prueba"); await boton("Guardar").click();
  await p.getByRole("link", { name: "Volver a Hoy" }).click(); await fila("0 de 1 hecha").waitFor(); ve(Math.abs(await p.evaluate(() => scrollY) - y) < 80); await p.getByRole("heading", { name: "Listo por hoy" }).waitFor();
  await fila("Diario").click(); await p.getByRole("heading", { name: "Diario", exact: true }).waitFor(); await p.locator(".tabs a", { hasText: "Hoy" }).click(); await p.getByRole("heading", { name: "Hoy", exact: true }).waitFor();
  await fila("Tareas").click(); await p.goBack(); await p.getByRole("heading", { name: "Hoy", exact: true }).waitFor(); ve((await p.locator(".tabs a").allInnerTexts()).join() === "Hoy,Progreso,Crecimiento,Más");
  await lote(LIGHT, "saas-sencilla");
  // al cumplirse los tres días lo recomienda sola; si se aplaza no insiste, y al aceptar no hay vuelta
  const cfg = (f) => p.evaluate(([g]) => { const c = JSON.parse(localStorage.getItem("cfg")); const hace = (n) => new Date(Date.now() - n * 864e5).toLocaleDateString("sv"); new Function("c", "hace", g)(c, hace); localStorage.setItem("cfg", JSON.stringify(c)); }, [f]);
  await cfg("c.setup.light = hace(3)"); await p.goto(base + "/"); await p.getByRole("heading", { name: "Ya se ha adaptado" }).waitFor(); await p.waitForTimeout(500); await foto("sencilla-paso"); await boton("Seguir con la versión sencilla").click(); await p.waitForTimeout(300); await p.reload(); await p.getByRole("heading", { name: "Hoy", exact: true }).waitFor(); await p.waitForTimeout(600); ve(!(await p.getByRole("dialog").count()));
  await p.goto(base + "/tutoriales"); await boton("Pasar a la versión total").click(); await p.getByRole("dialog").getByRole("button", { name: "Pasar a la versión total" }).click(); await p.locator(".tabs a", { hasText: "Exámenes" }).waitFor(); ve((await p.locator(".tabs a").allInnerTexts()).join() === "Hoy,Progreso,Crecimiento,Exámenes,Más"); ve(!(await p.evaluate(() => JSON.parse(localStorage.getItem("cfg")).setup?.light))); ve((await p.locator(".hcell").first().innerText()).includes("Entrenar treinta minutos"));
  await p.getByRole("link", { name: "Ver los vídeos" }).waitFor(); await boton("Ahora no").click();
  // con tres días registrados, Hoy ofrece el onboarding completo; se recorre entero
  await p.evaluate(() => { for (const n of [1, 2, 3]) localStorage.setItem("day:" + new Date(Date.now() - n * 864e5).toLocaleDateString("sv"), '{"habits":{"estudio":true}}'); });
  await p.goto(base + "/?p=habitos"); await p.getByRole("link", { name: "Empezar" }).click(); await p.getByRole("button", { name: "Seguir" }).click();
  // la ocupación ya la dijo al elegir Opositor: y el objetivo, al decir qué le trae: quedan diez
  await p.getByText("Pregunta 1 de 10").waitFor(); await p.getByRole("button", { name: "De tarde" }).click(); await p.getByText("Pregunta 2 de 10").waitFor();
  await p.getByRole("button", { name: "Es suficiente, ver la propuesta" }).click(); await p.getByRole("button", { name: "Aplicar y terminar" }).click(); await p.waitForURL(base + "/"); await p.goto(base + "/medida"); await p.getByRole("button", { name: "Todo sigue igual" }).waitFor();
}
await lote(routes, app);
// ordenador: todas las secciones a la izquierda y, en Hoy, lo que se abre queda al lado de los hábitos
await p.setViewportSize({ width: 1366, height: 800 }); await p.goto(base + "/"); await p.locator(".tabs a", { hasText: "Coach" }).waitFor();
await p.locator(".fila", { hasText: "Diario" }).click(); await p.getByRole("heading", { name: "Diario", exact: true }).waitFor(); ve(await p.locator(".hcell").first().isVisible()); await p.getByRole("link", { name: "Volver a Hoy" }).click(); await p.locator(".fila", { hasText: "Diario" }).waitFor();
await lote(routes, app + "-pc");
await p.setViewportSize({ width: 400, height: 860 });
if (app === "saas") { // sin permiso de IA el Coach lo dice; se activa y se retira en Ajustes; sin permiso de datos solo quedan Ajustes y las páginas informativas
  await p.goto(base + "/coach"); await p.getByRole("link", { name: /Falta su permiso/ }).click(); await p.waitForURL("**/ajustes*"); const ia = p.getByRole("switch", { name: /^Permitir la IA/ }), guardada = () => p.evaluate(() => JSON.parse(localStorage.getItem("cfg")).permiso.ia);
  await ia.click(); ve(await ia.getAttribute("aria-checked") === "true"); ve(await guardada()); await p.goto(base + "/coach"); await p.getByRole("heading", { name: "Coach" }).waitFor(); ve(await p.getByRole("link", { name: /Falta su permiso/ }).count() === 0);
  await p.goto(base + "/ajustes"); await ia.click(); ve(!(await guardada()));
  const [f] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: /^Exportar datos/ }).click()]), copia = JSON.parse(readFileSync(await f.path(), "utf8")); ve(copia.perfil.compromiso.texto && copia.perfil.permiso.at && copia.days);
  await p.evaluate(() => { const c = JSON.parse(localStorage.getItem("cfg")); delete c.permiso; localStorage.setItem("cfg", JSON.stringify(c)); });
  await p.goto(base + "/progreso"); await p.waitForURL("**/permiso"); await p.getByRole("link", { name: /^No doy permiso/ }).click(); await p.waitForURL("**/ajustes"); await p.getByRole("button", { name: /^Exportar datos/ }).waitFor(); ve(await ia.count() === 0);
  await p.goto(base + "/permiso"); for (const n of [/^Tengo 18/, /^Permito guardar/]) await p.getByRole("switch", { name: n }).click(); await p.getByRole("button", { name: "Continuar" }).click(); await p.waitForURL(base + "/"); ve(await p.evaluate(() => !!JSON.parse(localStorage.getItem("cfg")).compromiso)); // quien ya usaba la app no pierde nada
}
await b.close(); console.log(errs.length ? "FALLO\n" + errs.join("\n") : `OK: ${routes.length} pantallas, en móvil y en ordenador, sin errores (${app})`); process.exit(errs.length ? 1 : 0);
