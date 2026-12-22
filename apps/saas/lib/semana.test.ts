import { expect, it, vi } from "vitest";
import { planPOST } from "@midia/ui/server/plan";

const call = (content: object[]) => { process.env.ANTHROPIC_API_KEY = "test"; const f = vi.fn().mockResolvedValue(new Response(JSON.stringify({ content }))); vi.stubGlobal("fetch", f);
  return planPOST(new Request("http://x", { method: "POST", body: JSON.stringify({ kind: "semana", ctx: { dias: [] } }) })); };
const M = { que: "Dormir antes", dato: "3 de 7 noches", accion: "Móvil fuera a las 23:00" };

it("análisis: ignora el razonamiento, acota a 3 mejoras y descarta las incompletas", async () => {
  const r = await call([{ type: "thinking", thinking: "" }, { type: "text", text: "```json\n" + JSON.stringify({ resumen: "Bien", bien: "no es lista", mejorar: [{ que: "Sin acción" }, M, M, M] }) + "\n```" }]);
  expect(await r.json()).toEqual({ resumen: "Bien", bien: [], mejorar: [M, M] });
});
it("análisis: sin texto o sin mejoras responde con error (y así se devuelve el cupo)", async () => {
  expect((await call([{ type: "thinking", thinking: "" }])).status).toBe(502);
  expect((await call([{ type: "text", text: '{"mejorar":[]}' }])).status).toBe(502);
});
