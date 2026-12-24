import { expect, it } from "vitest";
import type { Entreno } from "../config/entrenos";
import { archivoIcs, citas, cuandoCita, enlaceGoogle } from "./agenda";
const ex = { e1: { subject: "Historia", title: "Tema 1; 2, 3", date: "2027-01-10" }, viejo: { subject: "Mates", title: "P1", date: "2026-12-01" } };
const en: Entreno[] = [{ dep: "gimnasio", dias: { 1: { de: 1080, a: 1140 }, 4: { de: 1080, a: 1140 }, 0: { de: 1380, a: 1440, foco: "Pierna" } } }, { dep: "yoga", dias: { 3: {} } }];
const l = citas(ex, en, "2026-12-24"); // jueves
it("solo exámenes por venir y una cita por entreno igual, desde el primer día que toca", () => {
  expect(l.map((c) => [c.t, c.iso, c.dias])).toEqual([["Examen de Historia: Tema 1; 2, 3", "2027-01-10", undefined], ["Gimnasio: pierna", "2026-12-27", [0]], ["Gimnasio", "2026-12-24", [1, 4]], ["Yoga o pilates", "2026-12-30", [3]]]);
  expect(cuandoCita(l[2])).toBe("Lunes y jueves, de 18:00 a 19:00"); expect(cuandoCita(l[3])).toBe("Miércoles");
});
it("enlace de Google con repetición y día siguiente a medianoche", () => {
  const u = new URL(enlaceGoogle(l[2], "Europe/Madrid")).searchParams; expect(u.get("dates")).toBe("20261224T180000/20261224T190000"); expect(u.get("recur")).toBe("RRULE:FREQ=WEEKLY;BYDAY=MO,TH"); expect(u.get("ctz")).toBe("Europe/Madrid");
  expect(new URL(enlaceGoogle(l[1], "Europe/Madrid")).searchParams.get("dates")).toBe("20261227T230000/20261228T000000"); expect(new URL(enlaceGoogle(l[0], "Europe/Madrid")).searchParams.get("dates")).toBe("20270110/20270111");
});
it("archivo .ics válido: CRLF, textos escapados, líneas de 75 octetos e identificadores únicos", () => {
  const t = archivoIcs([...l, { id: "x", t: "Ñ".repeat(80), o: "", iso: "2027-01-01" }], "Europe/Madrid", new Date("2026-12-24T10:00:00Z"));
  expect(t).toContain("SUMMARY:Examen de Historia: Tema 1\\; 2\\, 3\r\n"); expect(t).toContain("DTSTAMP:20261224T100000Z"); expect(t.split("\r\n").every((x) => new TextEncoder().encode(x).length <= 75)).toBe(true); expect(t.replace(/\r\n /g, "")).toContain("Ñ".repeat(80));
  const ids = t.match(/UID:.*/g)!; expect(new Set(ids).size).toBe(ids.length); expect(t.match(/BEGIN:VEVENT/g)).toHaveLength(5);
});
