// Graba los tutoriales y los deja en la app. Con la SaaS compilada y en marcha sin Supabase (pnpm --filter @midia/saas build && start). El de Bloqueo necesita además la pantalla de Android (gradle pantallas en apps/android). En la app de Android la barra es otra, así que cada vídeo se graba dos veces, y los de allí van en tutoriales/android; los de Bloqueo solo son de allí:
//   node e2e/tutoriales/grabar.mjs            todos
//   node e2e/tutoriales/grabar.mjs hoy coach  solo esos
//   node e2e/tutoriales/grabar.mjs coach@      solo su versión de Android
// La voz de cada uno está en voz/<id>.m4a: una toma con una pausa de 1 s entre líneas. Si cambia un texto de guiones.mjs hay que grabarla de nuevo.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { cpus, tmpdir } from "node:os";
import { graba } from "./escena.mjs";
import { GUIONES } from "./guiones.mjs";
const ruta = (r) => new URL(r, import.meta.url).pathname, PUB = ruta("../../apps/saas/public/tutoriales/"), JSON_ = ruta("../../apps/saas/lib/tutoriales.json");
const ff = (...a) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...a], { stdio: ["ignore", "inherit", "inherit"] });
const segundos = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]);

/** Dónde empieza y acaba cada línea en la voz: se corta por las pausas más largas. */
export function cortes(g) {
  const f = ruta(`voz/${g.id}.m4a`), log = spawnSync("ffmpeg", ["-i", f, "-af", "silencedetect=noise=-38dB:d=0.5", "-f", "null", "-"], { encoding: "utf8" }).stderr, fin = segundos(f);
  const n = g.lineas.length - 1, s = [...log.matchAll(/silence_start: ([\d.-]+)[\s\S]*?silence_end: ([\d.]+)/g)].map((m) => [+m[1], +m[2]]).filter(([a, b]) => a > 0.3 && b < fin - 0.3).sort((x, y) => y[1] - y[0] - (x[1] - x[0])).slice(0, n).sort((x, y) => x[0] - y[0]);
  if (s.length < n || s.some(([a, b]) => b - a < 1.1)) throw new Error(`${g.id}: la voz no tiene ${n} pausas claras entre líneas`);
  return g.lineas.map((_, i) => [i ? Math.max(0, s[i - 1][1] - 0.06) : 0, i < s.length ? s[i][0] + 0.12 : fin]);
}
async function hace([g, android]) {
  const c = cortes(g), mudo = `${tmpdir()}/tuto-${g.id}${android ? "-android" : ""}.mp4`, sale = PUB + (android ? "android/" : "") + g.id, { inicios, total } = await graba(g, c.map(([a, b]) => (b - a) * 1000), { salida: mudo, base: process.env.BASE, ...(android && { android: {} }) });
  const trozos = c.map(([a, b], i) => `[1:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,adelay=${inicios[i] + 120}:all=1[a${i}]`).join(";");
  ff("-i", mudo, "-i", ruta(`voz/${g.id}.m4a`), "-filter_complex", `${trozos};${c.map((_, i) => `[a${i}]`).join("")}amix=inputs=${c.length}:normalize=0,loudnorm=I=-16:TP=-1.5,apad[a]`, "-map", "0:v", "-map", "[a]", "-t", String(total / 1000), "-c:v", "copy", "-c:a", "aac", "-ar", "44100", "-b:a", "80k", "-movflags", "+faststart", sale + ".mp4");
  ff("-ss", "0.6", "-i", mudo, "-frames:v", "1", "-vf", "scale=540:-2", "-q:v", "5", sale + ".jpg"); rmSync(mudo); return total;
}
const ids = process.argv.slice(2), cola = GUIONES.flatMap((g) => [[g, false], ...(g.android ? [] : [[g, true]])]).filter(([g, a]) => !ids.length || ids.includes(g.id + (a ? "@" : "")) || ids.includes(g.id) && !ids.includes(g.id + "@")); mkdirSync(PUB + "android", { recursive: true }); let mal = 0;
await Promise.all(Array.from({ length: Math.max(1, Math.min(4, cpus().length)) }, async () => { for (let g; (g = cola.shift()); ) try { console.log(`${g[0].id}${g[1] ? " (Android)" : ""}: ${Math.round((await hace(g)) / 1000)} s`); } catch (e) { mal = 1; console.error(`FALLO ${g[0].id}: ${e.message}`); } }));
if (GUIONES.every((g) => existsSync(PUB + g.id + ".mp4"))) writeFileSync(JSON_, JSON.stringify(GUIONES.map((g) => ({ id: g.id, t: g.t, o: g.o, ruta: g.ruta, seg: Math.round(segundos(PUB + g.id + ".mp4")), texto: g.lineas.map((l) => l.t) })), null, 1) + "\n");
process.exit(mal);
