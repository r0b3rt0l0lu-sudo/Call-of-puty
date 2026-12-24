// Recuperación de contraseña con Supabase simulado. Uso: compilar y arrancar apps/saas con
//   NEXT_PUBLIC_SUPABASE_URL=https://fake.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=anon   y luego   node e2e/acceso.mjs http://localhost:3200 [carpeta de capturas]
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH ?? "playwright");
const [base, out] = process.argv.slice(2), b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url"), exp = Math.floor(Date.now() / 1000) + 3600;
const user = { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated", email: "ana@example.com", identities: [{}] }, jwt = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, exp, role: "authenticated" })}.x`;
const HASH = `#access_token=${jwt}&expires_at=${exp}&expires_in=3600&refresh_token=r&token_type=bearer&type=recovery`;
const b = await chromium.launch();
/** Una visita nueva; `resp` cambia respuestas del servidor: { "POST /auth/v1/recover": [429, {...}] }. */
async function visita(resp = {}) {
  const p = await (await b.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 2, serviceWorkers: "block" })).newPage(), hechas = [];
  await p.route("https://fake.supabase.co/**", (r) => {
    const q = r.request(), u = new URL(q.url()), k = `${q.method()} ${u.pathname}`; if (q.method() !== "OPTIONS") hechas.push({ k, u, body: q.postDataJSON?.() });
    const [status, json] = resp[k] ?? (k === "GET /auth/v1/user" || k === "PUT /auth/v1/user" ? [200, user] : k === "GET /rest/v1/profiles" ? [200, [{ config: { onboarded: true, permiso: { v: "2026-12-24", at: "2026-12-24" } } }]] : k === "GET /auth/v1/settings" ? [200, { external: {} }] : k.startsWith("GET /rest") ? [200, []] : [200, {}]);
    return r.fulfill({ status, json, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" } });
  });
  return { p, hechas, foto: (n) => out && p.screenshot({ path: `${out}/${n}.png` }) };
}
const boton = (p, name) => p.getByRole("button", { name, exact: true });
{ // pedir el enlace, conservando el correo ya escrito
  const { p, hechas, foto } = await visita(); await p.goto(base + "/acceso"); await p.getByLabel("Correo").fill("ana@example.com"); await p.waitForTimeout(700); await foto("1-entrar");
  await boton(p, "He olvidado mi contraseña").click(); await foto("2-olvido"); await boton(p, "Enviar el enlace").click(); await p.getByRole("status").getByText("Si hay una cuenta con ese correo").waitFor(); await foto("3-enviado");
  const r = hechas.find((x) => x.k === "POST /auth/v1/recover"); assert.equal(r.body.email, "ana@example.com"); assert.equal(r.u.searchParams.get("redirect_to"), base + "/");
}
{ // abrir el enlace: pide la contraseña nueva antes de entrar, sea cual sea la página a la que devuelva Supabase
  for (const ruta of ["/", "/acceso"]) {
    const { p, hechas, foto } = await visita(); await p.goto(base + ruta + HASH); await p.getByRole("heading", { name: "Elija otra contraseña" }).waitFor(); await p.waitForTimeout(700); assert.equal(await p.getByLabel("Correo").count(), 0);
    await p.locator("input").fill("una-clave-nueva"); await foto("4-nueva"); await boton(p, "Guardar y entrar").click(); await p.waitForURL(base + "/"); await p.getByRole("heading", { level: 1 }).waitFor();
    assert.equal(hechas.find((x) => x.k === "PUT /auth/v1/user").body.password, "una-clave-nueva"); assert.equal(await p.getByText("Elija otra contraseña").count(), 0);
  }
}
{ // la misma contraseña, enlace caducado, y límite de correos
  const { p } = await visita({ "PUT /auth/v1/user": [422, { code: "same_password", message: "New password should be different from the old password." }] }); await p.goto(base + "/" + HASH); await p.locator("input").fill("la-de-siempre"); await boton(p, "Guardar y entrar").click(); await p.getByText("Esa ya era su contraseña").waitFor();
  const c = await visita({ "POST /auth/v1/recover": [429, { code: "over_email_send_rate_limit", message: "For security purposes, you can only request this after 50 seconds." }] }); await c.p.goto(base + "/#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired"); await c.p.waitForURL("**/acceso*"); await c.p.getByText("Ese enlace ha caducado").waitFor(); await c.p.waitForTimeout(700); await c.foto("5-caducado");
  await c.p.getByLabel("Correo").fill("ana@example.com"); await boton(c.p, "He olvidado mi contraseña").click(); await boton(c.p, "Enviar el enlace").click(); await c.p.getByText("Demasiados intentos").waitFor();
}
{ // lo de siempre sigue igual: sin sesión, la portada lleva a la bienvenida; el alta avisa del correo
  const { p } = await visita({ "POST /auth/v1/signup": [200, user] }); await p.goto(base + "/"); await p.waitForURL("**/bienvenida"); await p.goto(base + "/acceso?alta=1"); await p.getByLabel("Correo").fill("ana@example.com"); await p.locator("input[type=password]").fill("12345678"); await boton(p, "Crear cuenta").first().click(); await p.getByRole("status").getByText("Le hemos enviado un correo").waitFor();
}
await b.close(); console.log("OK: recuperación de contraseña");
