import { expect, it } from "vitest";
import { ORIGINAL, cleanConfig, conOriginal, profileConfig } from "../index";
it("la rutina original se activa entera y al quitarla vuelve lo anterior", () => {
  const c = cleanConfig({ ...profileConfig("familia"), partes: ["habitos", "noche"], features: { tutor: false, crono: true }, trato: "tu", routine: { pm: { guia: "tres" } } }), o = conOriginal(c, true), quita = (x: object) => ({ ...x, previa: undefined });
  expect(o.habits).toEqual(ORIGINAL.habits); expect(o.habitIcons).toEqual(ORIGINAL.habitIcons); expect(o.questions).toHaveLength(11); expect(o.partes).toBeUndefined(); expect(o.routine).toEqual(ORIGINAL.routine);
  expect(o).toMatchObject({ trato: "tu", tabs: c.tabs, features: { tutor: true, crono: true }, lang: { name: "alemán" }, thanksLabel: "Dar gracias a Dios" });
  const guardada = cleanConfig(JSON.parse(JSON.stringify(o))); expect(guardada).toEqual(o); // sobrevive a guardarse y a otros cambios
  expect(quita(conOriginal({ ...guardada, trato: "usted" }, false))).toEqual({ ...quita(c), trato: "usted" });
  expect(conOriginal(o, true)).toBe(o); expect(conOriginal(c, false)).toBe(c);
});
