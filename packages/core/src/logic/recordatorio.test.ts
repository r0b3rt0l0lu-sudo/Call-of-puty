import { expect, it } from "vitest";
import { HORAS_AVISO, limpiaHoras, recordatorio, tocaAviso } from "./recordatorio";
it("cuál toca: el domingo la revisión sustituye a la tarde; apagado no avisa", () => {
  const { siempre, nuevas } = HORAS_AVISO;
  expect([tocaAviso(siempre, 0, 20), tocaAviso(siempre, 3, 20), tocaAviso(siempre, 3, 8), tocaAviso(siempre, 3, 19)]).toEqual(["domingo", "tarde", null, null]);
  expect([tocaAviso(nuevas, 0, 8), tocaAviso(nuevas, 3, 8)]).toEqual(["manana", "manana"]);
  expect([tocaAviso({ tarde: 21, domingo: 18 }, 0, 21), tocaAviso({ tarde: 21 }, 0, 21), tocaAviso({}, 0, 20)]).toEqual([null, "tarde", null]);
});
it("textos: tarde solo sin hábitos; mañana cuenta lo pendiente sin decir qué es", () => {
  expect(recordatorio("domingo", { habits: { a: true } })?.url).toBe("/calendario?p=revision");
  expect(recordatorio("tarde")).not.toBeNull(); expect(recordatorio("tarde", { habits: { a: false } })).not.toBeNull(); expect(recordatorio("tarde", { habits: { a: true } })).toBeNull();
  expect(recordatorio("manana", { tasks: [{ text: "Médico", done: false }, { text: "x", done: true }, { text: " ", done: false }] })?.body).toBe("1 tarea prevista para hoy."); expect(recordatorio("manana")?.body).toBe("Un momento para preparar el día.");
});
it("solo admite horas de la lista", () => { expect(limpiaHoras({ manana: 8, tarde: "20", domingo: 99, otra: 1 })).toEqual({ manana: 8 }); expect(limpiaHoras(null)).toEqual({}); });
