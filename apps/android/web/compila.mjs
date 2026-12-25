// Junta la pantalla de Bloqueo en un solo HTML dentro de la app: sin red, sin ficheros sueltos. Lo llama Gradle antes de compilar.
import { mkdirSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
const o = { bundle: true, minify: true, write: false, target: "chrome90", loader: { ".woff2": "dataurl" }, define: { "process.env.NODE_ENV": '"production"' }, jsx: "automatic", logLevel: "warning", absWorkingDir: import.meta.dirname };
const [js, css] = await Promise.all(["bloqueo.tsx", "bloqueo.css"].map((f) => build({ ...o, entryPoints: [f], format: "iife" }).then((r) => r.outputFiles[0].text)));
const csp = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:";
const dir = import.meta.dirname + "/../src/main/assets"; mkdirSync(dir, { recursive: true });
writeFileSync(dir + "/bloqueo.html", `<!doctype html><html lang="es"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Bloqueo</title><style>${css.replaceAll("</style", "<\\/style")}</style><body><div class="r2" id="raiz"></div><script>${js.replaceAll("</script", "<\\/script")}</script></body></html>`);
