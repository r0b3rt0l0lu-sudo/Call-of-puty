// Widgets de Android sin Android: hace de aplicación (entrega el puerto como Chrome) y comprueba lo que Ritmia le manda. Con la SaaS en marcha y sin Supabase:
//   node e2e/widgets.mjs http://localhost:3200 [carpeta para las imágenes]
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { HOY, semilla } from "./tutoriales/datos.mjs";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH ?? "playwright");
const [base, out] = process.argv.slice(2), b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 2 })).newPage(), errs = [];
const ve = (o, q) => { if (!o) throw new Error("widgets: " + q); };
p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => m.type() === "error" && !/navigator\.vibrate|scheme|intent:/.test(m.text()) && errs.push(m.text()));
await p.clock.setFixedTime(new Date(HOY + "T17:00:00"));
await p.addInitScript(() => { addEventListener("load", () => { const c = new MessageChannel(); globalThis.recibido = []; globalThis.nativo = c.port2; c.port2.onmessage = (e) => globalThis.recibido.push(JSON.parse(e.data)); globalThis.dispatchEvent(new MessageEvent("message", { data: "", ports: [c.port1] })); }); });
const datos = semilla({ hoy: { habits: { foco: true, ejercicio: true } } });
await p.goto(base + "/legal"); await p.evaluate((o) => { localStorage.clear(); for (const [k, v] of Object.entries(o)) localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); }, datos);
const hay = (f) => p.waitForFunction((g) => globalThis.recibido?.some(new Function("m", "return " + g)), f), ultimo = (id, cual) => p.evaluate(([i, c]) => globalThis.recibido.filter((m) => m.id === i && m.cual === c).pop(), [id, cual]);

await p.goto(base + "/widgets"); await p.locator(".wi canvas").nth(4).waitFor(); await hay('m.t==="hola"');
ve(await p.getByRole("button", { name: "Añadir a la pantalla de inicio" }).count() === 5, "sin firma, la firma no se puede añadir");
await p.getByLabel("Mi objetivo principal").fill("Correr diez kilómetros"); const l = await p.getByRole("img", { name: "Espacio para firmar" }).boundingBox();
await p.mouse.move(l.x + 40, l.y + 90); await p.mouse.down(); for (let i = 0; i <= 60; i++) await p.mouse.move(l.x + 40 + i * 3.6, l.y + 75 - 45 * Math.sin(i / 3) * (1 - i / 80)); await p.mouse.up();
await p.getByRole("button", { name: "Firmar", exact: true }).click(); await p.locator(".wi canvas").nth(5).waitFor(); await p.waitForTimeout(500);
if (out) await p.screenshot({ path: out + "/pantalla.png", fullPage: true });
const btn = p.getByRole("button", { name: "Añadir a la pantalla de inicio" }), ids = ["siguiente", "dia", "objeto", "semana", "vacia", "firma"];
for (const [i, id] of ids.entries()) { await btn.nth(i).click(); await hay(`m.id==="${id}"&&m.cual==="luego"`); }
for (const id of ids) for (const c of ["hoy", "luego"]) { const m = await ultimo(id, c); ve(m?.img && m.hoy === HOY && m.img.length < 250000, `${id} ${c}: imagen de ${m?.img?.length}`); if (out) writeFileSync(`${out}/${id}-${c}.webp`, Buffer.from(m.img, "base64")); }
ve((await ultimo("siguiente", "hoy")).hecho === "lectura", "lo siguiente"); ve((await ultimo("dia", "hoy")).dice === "2 de 5 hábitos. Faltan: Lectura, Meditar y Beber agua" && (await ultimo("dia", "luego")).dice.startsWith("0 de 5 hábitos"), "recuento");
await p.getByRole("switch", { name: "Mostrar nombres y objetivo" }).click(); await hay('m.id==="dia"&&m.cual==="hoy"&&m.dice==="2 de 5 hábitos"'); await p.getByRole("switch").click(); // sin nombres se repintan los puestos
// el botón «Hecho» del widget marca una vez y los widgets puestos se repintan
await p.goto(`${base}/?hecho=lectura&d=${HOY}`); await p.waitForFunction((d) => JSON.parse(localStorage.getItem("day:" + d)).habits.lectura, HOY); ve(!p.url().includes("hecho"), "la dirección queda limpia");
await p.evaluate(() => nativo.postMessage(JSON.stringify({ puestos: ["dia"] }))); await hay('m.id==="dia"&&m.dice.startsWith("3 de 5")'); ve(!(await p.evaluate(() => recibido.some((m) => m.t === "img" && m.id !== "dia"))), "solo los puestos");
await p.locator(".hcell .hobj").first().click(); await hay('m.id==="dia"&&m.cual==="hoy"&&m.dice.startsWith("2 de 5")');
// la fila de Bloqueo sale solo cuando la app dice que la tiene
await p.goto(base + "/mas"); await hay('m.t==="hola"'); const bq = p.locator('a[href^="intent://bloqueo#"]'); ve(await bq.count() === 0, "Bloqueo fuera de la app nueva");
await p.evaluate(() => nativo.postMessage(JSON.stringify({ puestos: [], bloqueo: true }))); await bq.waitFor(); if (out) await p.screenshot({ path: out + "/mas.png", fullPage: true });
await b.close(); console.log(errs.length ? "FALLO\n" + errs.join("\n") : "OK: widgets"); process.exit(errs.length ? 1 : 0);
