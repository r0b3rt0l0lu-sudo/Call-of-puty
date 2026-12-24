import { describe, expect, it } from "vitest";
import { importExport } from "./index";
import { adaptaRutina, completa, habitosQueFaltan } from "./rutina";
const ids = { habits: ["ejercicio", "agua"], questions: ["amable"], pepis: ["t1", "t2", "t3"] };
const dia = { habits: { deporte: true, aleman: true, agua: false, skincare: false }, hw: { deporte: 3 }, answers: { pepis: "si", amable: "no" }, goals: [{ text: "Correr", done: true }], routine: { pm: { win: "x", pepi: { pepo: "ok", xxx: "fall" }, v: { valentia: { s: 4 } } } } };
describe("copia de la rutina anterior", () => {
  const r = adaptaRutina(importExport({ days: { "2026-11-01": dia } }).data, ids), d: any = r.days!["2026-11-01"];
  it("los hábitos, pesos y preguntas pasan a sus nombres de ahora", () => { expect(d.habits).toEqual({ ejercicio: true, idioma: true, agua: false, cuidado: false }); expect(d.hw).toEqual({ ejercicio: 3 }); expect(d.answers).toEqual({ evitado: "si", amable: "no" }); });
  it("lo de la noche y los objetivos se ven en el detalle del día, sin perder nada", () => { expect(d.pepi).toEqual({ t1: "ok", t4: "fall" }); expect(d.v.valentia.s).toBe(4); expect(d.goals[0]).toMatchObject({ t: "Correr", d: true }); expect(d.routine.pm.win).toBe("x"); });
  it("quien conserva los nombres antiguos no los pierde", () => expect(adaptaRutina({ days: { "2026-11-01": dia as any } }, { ...ids, habits: ["deporte"] }).days!["2026-11-01"].habits!.deporte).toBe(true));
  it("si vienen los dos nombres, manda el nuevo", () => expect(adaptaRutina({ days: { "2026-11-01": { habits: { ejercicio: false, deporte: true } } } }, ids).days!["2026-11-01"].habits).toEqual({ ejercicio: false }));
  it("ofrece los hábitos que faltan y solo si se cumplieron alguna vez", () => expect(habitosQueFaltan(r, ids.habits)).toEqual([["idioma", "Alemán"]]));
  it("completar respeta lo escrito", () => expect(completa({ journal: "mío", habits: { a: true, b: false }, tasks: [] }, { journal: "copia", mood: 4, habits: { b: true }, tasks: [1] })).toEqual({ journal: "mío", mood: 4, habits: { a: true, b: true }, tasks: [1] }));
  it("lee la copia del botón de exportar: colecciones, casillas de antes y nombres antiguos", () => {
    const x: any = adaptaRutina(importExport({ app: "x", exportado: "2026-11-02", colecciones: { days: { "2026-11-01": { habits: { deporte: true }, hours: null, routine: { am: { promise: { lie: true, tempt: false } }, pm: { thanks: true, liar: { lie: "no" }, v: { valiente: { s: 5 } } } } }, "2026-11-02": { routine: null } } } }).data, ids).days!["2026-11-01"];
    expect(x.routine.pm.thanks).toBe("Hecho"); expect(x.routine.am.promise).toEqual({ lie: "si", tempt: "no" }); expect(x.v).toEqual({ valentia: { s: 5 } }); expect(x.liar).toEqual({ lie: "no" }); });
  it("las sesiones señalan su tema por el nombre, también en la valoración", () => {
    const x: any = adaptaRutina({ exams: { e: { subject: "Física", title: "", date: "2026-11-09", topics: [{ id: "k1", name: "Ondas" }] } }, sessions: { "2026-11-01": { list: [{ id: "a", title: "Repaso", min: 30, exam: "e", topicId: "k1", topics: ["k1"], fb: { ratings: { k1: "verde", otro: "rojo" }, at: 1 } }, { id: "b", title: "Suelta", min: 20, topics: ["Libre"] }] } } } as any, ids);
    expect(x.sessions["2026-11-01"].list.map((s: any) => [s.topic, s.fb?.ratings])).toEqual([["Ondas", { Ondas: "verde", otro: "rojo" }], [undefined, undefined]]); });
  it("lee también las claves sueltas del navegador", () => { const x = importExport({ "day:2026-11-01": JSON.stringify(dia), "week:2026-10-26": { big: [] }, hwPref: "{}", otra: 1 }); expect(x.counts).toEqual({ days: 1, weeks: 1 }); expect(importExport({ "2026-11-01": dia }).counts).toEqual({ days: 1 }); });
});
