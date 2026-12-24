// Rutina de mañana y noche con los pasos opcionales y registro de estudio. Datos inventados. Uso: node e2e/rutina.mjs http://localhost:3200 [carpeta de capturas]
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH ?? "playwright");
const [base, out] = process.argv.slice(2), errs = [], ve = (o, t) => { if (!o) throw new Error("falla: " + t); };
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: out ? 2 : 1 })).newPage();
p.setDefaultTimeout(8000); p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
const foto = async (n, full = false) => { ve(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + " desborda"); if (out) { await p.waitForTimeout(800); await p.screenshot({ path: `${out}/${n}.png`, fullPage: full }); } };
const boton = (n, d = p) => d.getByRole("button", { name: n }), lee = (k) => p.evaluate((x) => JSON.parse(localStorage.getItem(x)), k), paso = (t) => boton(new RegExp("^" + t + ".*: (hecho|pendiente)$")).click();
await p.clock.setFixedTime(new Date("2026-12-14T07:00:00"));
await p.goto(base + "/bienvenida"); await p.evaluate(() => { localStorage.setItem("cfg", JSON.stringify({ onboarded: true, trato: "tu", habits: [["agua", "Beber agua"], ["estudio", "Estudio"]], setup: { videos: true, revisado: "2026-12-13" } }));
  localStorage.setItem("exams:e1", JSON.stringify({ subject: "Historia", title: "Global", date: "2027-01-15", topics: [{ id: "a", name: "La Restauración" }, { id: "b", name: "La Ilustración" }] })); });
// sin activarla no aparece nada nuevo
await p.goto(base + "/?p=manana"); await p.getByText("0 de 1").waitFor();
await p.goto(base + "/personalizar?p=original"); await p.getByLabel("Usar la rutina del creador").click(); await p.waitForTimeout(1200);
ve((await lee("cfg")).pepis.length === 5, "cinco personalidades");
// cambiar un nombre conserva su identificador
await p.goto(base + "/personalizar?p=tentaciones"); await p.getByLabel("Cambiar el nombre de Comer en exceso").fill("El comilón"); await p.keyboard.press("Tab"); await p.waitForTimeout(1200); ve((await lee("cfg")).pepis.some(([k, , l]) => k === "t2" && l === "El comilón"), "renombrar"); await foto("nombres");
await p.goto(base + "/personalizar?p=facetas"); await p.getByLabel("Cambiar el nombre de Confianza").fill("Coraje"); await p.keyboard.press("Tab"); await p.waitForTimeout(1200);
// mañana
await p.goto(base + "/?p=manana"); await p.getByLabel("Cómo será el día").fill("Repasar historia antes de comer\nEntrenar a las seis\nCenar en casa sin pantallas"); await p.getByLabel(/previsto/).fill("150"); await p.keyboard.press("Tab"); await foto("manana-dia");
await paso("Objetivos de hoy"); for (const [k, v] of [["Exigirme demasiado", "Hablarme con calma si algo no sale"], ["El comilón", "Sin picar entre horas"], ["Uso excesivo del móvil", "Media hora de redes como mucho"], ["Ceder a los impulsos", "Parar y respirar antes de decidir"], ["Faltar a la verdad", "Decir lo que pienso, sin adornos"]]) await p.getByLabel(k).fill(v);
await p.keyboard.press("Tab"); await foto("manana-objetivos", true); let d = await lee("day:2026-12-14"); ve(d.hours.meta === 150 && d.routine.am.metas.t2 === "Sin picar entre horas" && d.routine.am.plan.includes("Entrenar"), "mañana guardada");
// estudio
await p.goto(base + "/?p=registro"); await boton("Apuntar lo estudiado").click(); const h = p.getByRole("dialog"); await h.getByLabel("Examen").selectOption("e1"); await h.getByRole("combobox", { name: /^Tema/ }).selectOption("La Restauración"); await h.getByLabel("Minutos").fill("60"); await h.getByRole("radio", { name: "Casi" }).click(); await h.getByLabel(/Qué has hecho/).fill("Esquema del turno de partidos. Me ha salido bien, pero dudo con las fechas."); await foto("estudio-apuntar"); await boton("Guardar", h).click(); await h.waitFor({ state: "detached" });
await boton("Apuntar lo estudiado").click(); await h.getByLabel("Asignatura").fill("Lengua"); await h.getByLabel(/^Tema/).fill("Oraciones subordinadas"); await h.getByLabel("Minutos").fill("45"); await h.getByRole("radio", { name: "Flojo" }).click(); await boton("Guardar", h).click(); await h.waitFor({ state: "detached" });
await p.getByLabel(/productivo/).fill("90"); await p.keyboard.press("Tab"); await p.waitForTimeout(300); await foto("estudio-hoy", true); d = await lee("day:2026-12-14"); ve(Math.round(d.hours.et * 60) === 105 && Math.round(d.hours.ep * 60) === 90 && d.hours.meta === 150, "horas " + JSON.stringify(d.hours));
const ex = await lee("exams:e1"); ve(ex.topics[0].cells["2026-12-14"].min === 60 && ex.topics[0].cells["2026-12-14"].color === "amarillo", "casilla del tema");
await p.goto(base + "/calendario?p=estudio"); const t = p.locator("section", { has: p.getByRole("heading", { name: "Cómo llevas cada tema" }) }); await t.getByText("Oraciones subordinadas").waitFor(); ve((await t.locator("li").count()) === 2, "dos temas"); await t.scrollIntoViewIfNeeded(); await foto("estudio-temas");
// noche, en su orden
await p.clock.setFixedTime(new Date("2026-12-14T21:00:00")); await p.goto(base + "/?p=noche"); const orden = await p.locator(".pasos-n button").evaluateAll((l) => l.map((x) => x.getAttribute("aria-label").split(":")[0])); ve(["Autosug", "Personal", "Comunic", "Cómo te", "Estira", "Agrad"].every((x, i) => orden[i]?.startsWith(x)), "orden " + orden);
await paso("Personalidades"); const g = (q) => p.getByRole("group", { name: q }); await boton("Sí", g("Entrenar a las seis")).click(); await boton("No", g("Cenar en casa sin pantallas")).click(); await boton("A medias", g(/En conjunto/)).click(); for (const k of ["Exigirme demasiado", "El comilón"]) await boton("Sí", g(k)).click(); await foto("noche-personalidades", true);
await paso("Cómo te has"); for (const [k, n] of [["Valentía", 4], ["Disciplina", 5], ["Coraje", 3]]) await p.getByRole("radiogroup", { name: new RegExp("^" + k) }).getByRole("radio", { name: String(n) }).click(); await p.getByLabel("Valentía: una frase").fill("He preguntado en clase"); await p.keyboard.press("Tab"); await foto("noche-facetas", true);
d = await lee("day:2026-12-14"); ve(d.routine.pm.planOk === "medias" && d.routine.pm.lines["Entrenar a las seis"] === "si" && d.v.confianza.s === 3 && d.v.valentia.t && d.pepi.t2 === "ok", "noche guardada");
await p.goto(base + "/calendario"); await p.locator(".cl-d", { has: p.locator('span:text-is("14")') }).click(); await p.getByText("a medias").waitFor(); await foto("detalle");
ve(!errs.length, errs.join("\n")); console.log("OK"); await b.close();
