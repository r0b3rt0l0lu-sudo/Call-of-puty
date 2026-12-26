// Lo que cuesta aflojar el bloqueo, con un Android de mentira. Con la SaaS en marcha y sin Supabase:
//   node e2e/aflojar.mjs http://localhost:3200 [carpeta para las imágenes] [dark]
import { createRequire } from "node:module";
import { preparaBloqueo } from "./tutoriales/bloqueo.mjs";
import { HOY, semilla } from "./tutoriales/datos.mjs";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH ?? "playwright");
const [base, out, tema = "light"] = process.argv.slice(2), b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: tema, serviceWorkers: "block" }), errs = [], YT = "com.google.android.youtube";
const ve = (o, q) => { if (!o) throw new Error("aflojar: " + q); };
await preparaBloqueo(c, { apps: ["tk", "nf"], topes: { ["reels" + YT]: 20, appstk: 30 } });
await c.addInitScript(([s, t]) => { if (localStorage.getItem("cfg") || location.pathname === "/__parada") return; for (const k in s) localStorage.setItem(k, typeof s[k] === "string" ? s[k] : JSON.stringify(s[k])); const g = JSON.parse(localStorage.getItem("cfg") ?? "{}"); delete g.compromiso; localStorage.setItem("cfg", JSON.stringify(g)); localStorage.setItem("theme", t); }, [semilla(), tema]);
const p = await c.newPage(); p.setDefaultTimeout(10000); await p.clock.setFixedTime(new Date(HOY + "T17:00:00")); p.on("pageerror", (e) => errs.push(String(e)));
const btn = (name, exact = true) => p.getByRole("button", { name, exact }), foto = async (n, o) => { if (out) { await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/${tema}-${n}.png`, ...o }); } };
const dia = () => p.evaluate((d) => JSON.parse(localStorage.getItem("day:" + d) ?? "{}").menos ?? 0, HOY), cfg = () => p.evaluate(() => JSON.parse(localStorage.getItem("cfg"))), topes = () => p.evaluate(() => JSON.parse(sessionStorage.getItem("bloqueo-tuto")).topes);
const abre = async () => { await p.goto(base + "/bloqueo"); await p.getByRole("heading", { name: "Tiempo al día" }).waitFor(); }, sube = async (veces = 1) => { await btn(/^Shorts/, false).last().click(); for (let i = 0; i < veces; i++) await btn("Más tiempo").click(); await btn("Guardar").click(); }, hoja = (t) => p.getByRole("heading", { name: t, exact: true }).waitFor();

// normal: aviso y dos puntos; echarse atrás no cambia nada y corregir lo recién puesto no cuesta
await abre(); await sube(); await hoja("Cuesta 2 puntos"); await foto("normal"); await btn("Dejarlo como está").click(); ve((await topes())["reels" + YT] === 20 && (await dia()) === 0, "echarse atrás");
await sube(); await btn("Aflojar y perder 2 puntos").click(); await p.locator("dialog").waitFor({ state: "detached" }); ve((await topes())["reels" + YT] === 25 && (await dia()) === 2, "dos puntos");
await btn(/^Shorts/, false).last().click(); await btn("Menos tiempo").click(); await btn("Guardar").click(); await sube(); ve((await p.locator("dialog").count()) === 0 && (await dia()) === 2, "corregir no cuesta");
await btn("Apps enteras", false).click(); await p.locator(".bq-a").getByRole("switch", { name: "TikTok" }).click(); await hoja("Cuesta 2 puntos"); await btn("Dejarlo como está").click(); await btn("De lunes a viernes", false).click(); await btn("Quitar").click(); await hoja("Cuesta 2 puntos"); await btn("Dejarlo como está").click();
await p.goto(base + "/"); await btn(/^Nota del día/, false).click(); await p.getByText("Se han restado 2 puntos por aflojar el bloqueo.").waitFor(); await foto("nota");

// dura: pide la firma, se conserva dos veces por cuatro puntos y a la tercera se pierde
await abre(); await p.getByRole("radio", { name: /Dura/ }).click(); await p.getByRole("link", { name: "Firmar mi compromiso" }).click(); await p.getByLabel("Mi objetivo principal").fill("Correr diez kilómetros");
const l = await p.getByRole("img", { name: "Espacio para firmar" }).boundingBox(); await p.mouse.move(l.x + 40, l.y + 90); await p.mouse.down(); for (let i = 0; i <= 60; i++) await p.mouse.move(l.x + 40 + i * 3.6, l.y + 75 - 45 * Math.sin(i / 3) * (1 - i / 80)); await p.mouse.up();
await btn("Firmar").click(); await p.getByText("Compromiso firmado").waitFor(); await abre(); await p.getByRole("radio", { name: /Dura/ }).click(); await foto("elegir"); await btn("Elegir la opción dura").click(); await p.getByRole("radio", { name: /Dura/, checked: true }).waitFor(); await foto("bloqueo", { fullPage: true });
for (const n of [1, 2]) { await abre(); await sube(); await hoja("Perderá su firma"); if (n === 1) await foto("dura"); ve((await btn(/4 puntos/, false).count()) === 0, "la salida está escondida"); await btn("Su firma").click(); if (n === 1) await foto("salida"); await btn("Aflojar y perder 4 puntos").click(); await p.locator("dialog").waitFor({ state: "detached" }); ve((await dia()) === 2 + 4 * n && (await cfg()).bloqueo.pases === n && (await cfg()).compromiso.firma, "pase " + n); }
await abre(); await p.getByRole("radio", { name: /Normal/ }).click(); await hoja("Perderá su firma"); ve((await btn("Su firma").count()) === 0, "a la tercera no hay salida"); await btn("Dejarlo como está").click();
await sube(); await btn("Aflojar y perder la firma").click(); await p.locator("dialog").waitFor({ state: "detached" }); const g = await cfg(); ve(!g.compromiso.firma && g.compromiso.rota === HOY && !g.bloqueo.duro && (await dia()) === 10 && (await topes())["reels" + YT] === 40, "sin firma");
await p.goto(base + "/"); await p.getByText("Falta la firma en su compromiso").waitFor(); await p.goto(base + "/compromiso"); await btn("Firmar de nuevo").waitFor(); await foto("sinfirma");
await p.goto(base + "/widgets"); await p.getByRole("link", { name: "Firmar mi compromiso" }).waitFor();
await b.close(); console.log(errs.length ? "FALLO\n" + errs.join("\n") : "OK: aflojar"); process.exit(errs.length ? 1 : 0);
