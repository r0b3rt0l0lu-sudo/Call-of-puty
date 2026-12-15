import { describe, expect, it, vi } from "vitest";
import { estudioPOST } from "@midia/ui/server/estudio";

const Q = (c: number) => ({ q: "¿Capital de Francia?", opciones: ["Roma", "París", "Madrid", "Lisboa"], correcta: c, explicacion: "París.", laguna: "capitales" });
const reply = (text: string) => new Response(JSON.stringify({ content: [{ text }] }), { status: 200 });
const call = (body: object) => estudioPOST(new Request("http://x", { method: "POST", body: JSON.stringify(body) }));

describe("estudio: generador + validador independiente", () => {
  it("conserva solo las preguntas en las que el revisor coincide", async () => {
    process.env.ANTHROPIC_API_KEY = "test";
    const f = vi.fn().mockResolvedValueOnce(reply(JSON.stringify({ preguntas: [Q(1), Q(0)] }))).mockResolvedValueOnce(reply('{"respuestas":[1,1]}'));
    vi.stubGlobal("fetch", f);
    const j = await (await call({ kind: "preguntas", tema: "Capitales", materia: "Geo" })).json();
    expect(j.preguntas).toHaveLength(1); expect(j.descartadas).toBe(1); expect(f).toHaveBeenCalledTimes(2);
    // el revisor no recibe la respuesta propuesta
    expect(JSON.parse(f.mock.calls[1][1].body).messages[0].content).not.toContain("correcta");
  });
  it("si el revisor rechaza todo, devuelve error y no preguntas", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(reply(JSON.stringify({ preguntas: [Q(1)] }))).mockResolvedValueOnce(reply('{"respuestas":[-1]}')));
    expect((await call({ kind: "preguntas", tema: "T" })).status).toBe(502);
  });
  it("rechaza entradas no válidas", async () => {
    expect((await call({ kind: "preguntas" })).status).toBe(400);
    expect((await call({ kind: "explicar", tema: "T", q: "p", opciones: ["a"], correcta: 0, elegida: 1 })).status).toBe(400);
  });
});
