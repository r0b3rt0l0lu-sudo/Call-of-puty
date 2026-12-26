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
// Bloqueo: solo en la app de Android y fuera de los primeros días; pide el estado y manda los cambios
const tab = p.locator(".tabs a", { hasText: "Bloqueo" }), tabs = p.locator(".tabs a"); await p.goto(base + "/"); await tabs.first().waitFor(); ve(await tab.count() === 0, "Bloqueo fuera de Android");
const cfg = await p.evaluate(() => localStorage.getItem("cfg")); await p.evaluate(([c, d]) => { const o = JSON.parse(c ?? "{}"); localStorage.setItem("cfg", JSON.stringify({ ...o, setup: { ...o.setup, light: d } })); }, [cfg, HOY]);
await p.goto(base + "/?app=1.5"); await tabs.first().waitFor(); ve(await tab.count() === 0, "Bloqueo no sale en la versión light"); await p.evaluate((c) => (c === null ? localStorage.removeItem("cfg") : localStorage.setItem("cfg", c)), cfg);
await p.goto(base + "/"); await tab.waitFor(); ve((await tabs.allTextContents()).join() === "Hoy,Progreso,Bloqueo,Crecimiento,Más", "barra de Android"); await tab.click(); await hay('m.t==="estado"');
const lis = { on: [], hasta: null, parte: 0, falta: 0, horas: [] }; await p.evaluate((l) => nativo.postMessage(JSON.stringify({ estado: { permiso: true, dia: 3, minuto: 600, reels: l, apps: l, cortos: [] } })), lis);
await p.getByRole("switch", { name: /Shorts/ }).click(); await hay('m.t==="elige"&&m.lista==="reels"&&m.app==="com.google.android.youtube"&&m.on===true'); if (out) await p.screenshot({ path: out + "/bloqueo.png" });
// el tiempo al día: solo si la app lo cuenta (desde la 1.6)
ve(await p.getByRole("heading", { name: "Tiempo al día" }).count() === 0, "tiempo al día en la 1.5");
await p.evaluate((l) => nativo.postMessage(JSON.stringify({ estado: { permiso: true, dia: 3, minuto: 600, apps: l, cortos: [], reels: { ...l, on: [{ id: "com.google.android.youtube", n: "YouTube", tope: 15, uso: 900, fin: true }], tras: { hasta: "hasta medianoche", falta: 840, parte: 0.4 } } } })), lis);
await p.getByRole("heading", { name: "Shorts en pausa" }).waitFor(); await p.getByRole("button", { name: /Shorts.*Agotado/ }).click(); await p.getByRole("button", { name: "Más tiempo" }).click(); await p.getByRole("button", { name: "Guardar" }).click(); await hay('m.t==="tope"&&m.lista==="reels"&&m.app==="com.google.android.youtube"&&m.min===20');
await p.goto(base + "/crecimiento"); await p.locator('a.fila[href="/coach"]').waitFor();
await b.close(); console.log(errs.length ? "FALLO\n" + errs.join("\n") : "OK: widgets"); process.exit(errs.length ? 1 : 0);
