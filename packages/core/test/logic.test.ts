import { describe, it, expect } from "vitest";
import { notaOf, taskPts, habPts, counts, rankOf, colorOf, editWin, editUnlocked, dayLocked, makeEdit, currentStreak, bestStreak, savesUsed, canSave, computeCarry, mergeDay, importExport, DEFAULT_HABIT_WEIGHTS } from "../src";

const H = ["deporte", "estudio", "aleman", "lectura", "agua", "skincare", "comunicacion"];
const Q = ["ayuda", "amable", "sincero", "agobio", "culpa", "mensaje", "momento", "pepis", "palabra", "rutina", "mejor"];

describe("nota del día", () => {
  it("día vacío = 0", () => expect(notaOf({}, H, Q)).toBe(0));
  it("todo hecho = 10", () => {
    const d = { habits: Object.fromEntries(H.map((k) => [k, true])), tasks: [{ text: "a", done: true }], answers: Object.fromEntries(Q.map((k) => [k, "si" as const])) };
    expect(notaOf(d, H, Q)).toBe(10);
  });
  it("días antiguos sin pesos cuentan todos los hábitos igual", () => {
    expect(habPts({ habits: { deporte: true, estudio: true } }, H)).toBe(2);
  });
  it("con pesos, estudio+deporte (6 de 14) → 3 sobre 7", () => {
    const hw = { ...DEFAULT_HABIT_WEIGHTS };
    expect(habPts({ habits: { deporte: true, estudio: true }, hw }, H)).toBeCloseTo(3);
  });
  it("las tareas se reparten por importancia (alta 3×, baja 1×)", () => {
    const tasks = [{ text: "a", done: true, imp: 3 as const }, { text: "b", done: false, imp: 1 as const }];
    expect(taskPts(tasks)).toBeCloseTo((2 * 3) / 4);
  });
  it("importancia por defecto = media", () => {
    expect(taskPts([{ text: "a", done: true }, { text: "b", done: false, imp: 2 }])).toBe(1);
  });
  it("solo «sí» suma en las preguntas", () => {
    expect(notaOf({ answers: { ayuda: "si", amable: "no" } }, ["x"], Q)).toBeCloseTo(Math.round((1 / 12) * 100) / 10);
  });
  it("rangos y colores", () => {
    expect(rankOf(9)).toContain("excelente"); expect(rankOf(7.5)).toContain("Muy buen"); expect(rankOf(0)).toContain("sin completar");
    expect([9, 6, 4, 3.9].map(colorOf)).toEqual(["oro", "verde", "amarillo", "rojo"]);
  });
  it("hoy solo cuenta con las 11 preguntas respondidas; ayer basta con algo", () => {
    const part = { habits: { deporte: true } };
    expect(counts("2026-12-12", part, "2026-12-13", H, Q)).toBe(true);
    expect(counts("2026-12-13", part, "2026-12-13", H, Q)).toBe(false);
    const full = { ...part, answers: Object.fromEntries(Q.map((k) => [k, "no" as const])) };
    expect(counts("2026-12-13", full, "2026-12-13", H, Q)).toBe(true);
    expect(counts("2026-12-14", full, "2026-12-13", H, Q)).toBe(false);
  });
});

describe("ventana de corrección 00:00–10:00", () => {
  const today = "2026-12-13", y = "2026-12-12";
  it("abierta de 0 a 9 h, cerrada desde las 10", () => {
    expect(editWin(y, today, 0)).toBe(true); expect(editWin(y, today, 9)).toBe(true);
    expect(editWin(y, today, 10)).toBe(false); expect(editWin(y, today, 23)).toBe(false);
  });
  it("solo el día anterior", () => { expect(editWin("2026-12-11", today, 5)).toBe(false); expect(editWin(today, today, 5)).toBe(false); });
  it("necesita motivo ≥3 caracteres; queda guardado", () => {
    expect(makeEdit("  ", today, 1)).toBeNull(); expect(makeEdit("ab", today, 1)).toBeNull();
    const e = makeEdit("  me dormí sin marcar ", today, 123)!; expect(e).toEqual({ on: today, at: 123, reason: "me dormí sin marcar" });
    expect(makeEdit("x".repeat(400), today, 1)!.reason).toHaveLength(300);
  });
  it("bloqueo: pasado bloqueado hasta desbloquear con motivo", () => {
    expect(dayLocked(y, today, 5, {})).toBe(true);
    const d = { edits: [makeEdit("motivo", today, 1)!] };
    expect(editUnlocked(y, today, 5, d)).toBe(true); expect(dayLocked(y, today, 5, d)).toBe(false);
    expect(dayLocked(y, today, 10, d)).toBe(true); // cierra a las 10 aunque hubiera motivo
    expect(dayLocked(today, today, 12, {})).toBe(false);
  });
});

describe("rachas y salvavidas", () => {
  const days = { "2026-12-10": { habits: { a: true } }, "2026-12-11": { habits: { a: true } }, "2026-12-12": { saved: { a: true } }, "2026-12-13": {} };
  it("hoy sin hacer no rompe la racha de ayer; el salvavidas cuenta", () => expect(currentStreak(days, "a", "2026-12-13")).toBe(3));
  it("mejor racha", () => expect(bestStreak({ ...days, "2026-12-01": { habits: { a: true } }, "2026-12-02": { habits: { a: true } } }, "a", "2026-12-13")).toBe(3));
  it("racha 0 si ayer falló", () => expect(currentStreak({ "2026-12-11": { habits: { a: true } } }, "a", "2026-12-13")).toBe(0));
  it("máx. 2 salvavidas en 30 días y solo desde las 22:00", () => {
    const d = { "2026-12-12": { saved: { a: true, b: true } } };
    expect(savesUsed(d, "2026-12-13").used).toBe(2);
    expect(canSave(d, "2026-12-13", 23)).toBe(false);
    expect(canSave({}, "2026-12-13", 21)).toBe(false);
    expect(canSave({}, "2026-12-13", 22)).toBe(true);
    expect(savesUsed({ "2026-11-01": { saved: { a: true } } }, "2026-12-13").used).toBe(0);
  });
});

describe("arrastre de tareas", () => {
  it("pasa lo pendiente del último día con tareas, conserva imp y q", () => {
    const days = { "2026-12-10": { tasks: [{ text: "Vieja", done: false }] }, "2026-12-11": { tasks: [{ text: "Hecha", done: true }, { text: "Pend", done: false, imp: 3 as const, q: "na" }] } };
    const r = computeCarry(days, "2026-12-13");
    expect(r.add).toEqual([{ text: "Pend", done: false, from: "2026-12-11", imp: 3, q: "na" }]);
  });
  it("no duplica lo ya presente ni lo ya arrastrado y borrado", () => {
    const days = { "2026-12-12": { tasks: [{ text: "A", done: false }, { text: "B", done: false }] }, "2026-12-13": { carried: true, carriedKeys: ["b"], tasks: [{ text: "a", done: false }] } };
    expect(computeCarry(days, "2026-12-13").add).toEqual([]);
  });
  it("día antiguo `carried` sin carriedKeys no vuelve a añadir", () => {
    expect(computeCarry({ "2026-12-12": { tasks: [{ text: "A", done: false }] }, "2026-12-13": { carried: true } }, "2026-12-13").add).toEqual([]);
  });
  it("conserva el `from` original en arrastres encadenados", () => {
    expect(computeCarry({ "2026-12-12": { tasks: [{ text: "A", done: false, from: "2026-12-08" }] } }, "2026-12-13").add[0].from).toBe("2026-12-08");
  });
});

describe("guardado por campo (dos pestañas)", () => {
  it("no pisa lo que cambió el otro dispositivo", () => {
    const base = { water: 2, mood: 3, routine: { am: { plan: "x" }, pm: {} } };
    const local = { ...base, water: 5 };                       // yo cambio agua
    const server = { ...base, mood: 5, routine: { am: { plan: "x" }, pm: { win: "ok" } } }; // el otro cambia ánimo y noche
    const m = mergeDay(local, base, server);
    expect(m.water).toBe(5); expect(m.mood).toBe(5); expect(m.routine.pm.win).toBe("ok");
  });
  it("si ambos tocan el mismo campo gana el local", () => {
    expect(mergeDay({ water: 6 }, { water: 2 }, { water: 4 }).water).toBe(6);
  });
});

describe("importador", () => {
  const sample = { days: { "2026-12-12": { habits: { deporte: true }, hours: { et: 1.5, ep: 1, at: 0.5, ap: 0.25 }, routine: { am: { plan: "x" }, pm: { pepi: { pepo: "ok" }, liar: { lie: "no" }, v: { valiente: { s: 4, t: "t" } } } } } }, weeks: { "2026-12-07": { cats: { estudio: [{ text: "a", done: false }] }, big: [] } }, planner: { main: {} } };
  it("conserva nombres de campos y avisa de planner", () => {
    const r = importExport(sample);
    expect(r.counts).toEqual({ days: 1, weeks: 1 });
    expect(r.data.days!["2026-12-12"].routine).toEqual(sample.days["2026-12-12"].routine);
    expect(r.data.days!["2026-12-12"].hours).toEqual({ et: 1.5, ep: 1, at: 0.5, ap: 0.25 });
    expect(r.warnings.join()).toMatch(/planner/);
  });
  it("acepta envoltorio `collections` y listas con id", () => {
    const r = importExport({ collections: { exams: [{ id: "e1", subject: "mates", title: "P1" }] } });
    expect(r.data.exams!.e1.title).toBe("P1");
  });
  it("omite ids de fecha inválidos con aviso", () => {
    const r = importExport({ days: { "ayer": {}, "2026-01-01": {} } });
    expect(Object.keys(r.data.days!)).toEqual(["2026-01-01"]); expect(r.warnings).toHaveLength(1);
  });
  it("rechaza lo que no es un export", () => {
    expect(() => importExport("hola")).toThrow(); expect(() => importExport({ foo: 1 })).toThrow();
  });
});

import { liarCalc, planCalc } from "../src/logic/nota";
describe("rutina de noche", () => {
  it("liar: cae si lie o gossip = sí; necesita ambas", () => {
    expect(liarCalc({ lie: "no" })).toBeNull();
    expect(liarCalc({ lie: "no", gossip: "no" })).toBe("ok");
    expect(liarCalc({ lie: "si", gossip: "no" })).toBe("fall");
    expect(liarCalc({ lie: "no", gossip: "si" })).toBe("fall");
  });
  it("plan: si / medias / no / sin completar", () => {
    expect(planCalc({ 0: true, 1: true }, 2)).toBe("si");
    expect(planCalc({ 0: true, 1: false }, 2)).toBe("medias");
    expect(planCalc({ 0: false, 1: false }, 2)).toBe("no");
    expect(planCalc({ 0: true }, 2)).toBeNull();
  });
});

import { aCats, rutinarios, weekNota, catNota, copyGoals, weekRank } from "../src/logic/week";
describe("semana", () => {
  const w = { cats: { estudio: [{ text: "a", done: true }, { text: "b" }], familia: [{ text: "c", done: true }], amigo: [] } };
  it("nota por categoría y media solo de las que tienen objetivos", () => {
    expect(catNota(w.cats.estudio)).toBe(5); expect(catNota([])).toBeNull();
    expect(weekNota(w)).toBe(7.5);
    expect(weekNota({})).toBeNull();
  });
  it("los objetivos de las áreas antiguas pasan a rutinarios sin perderse ni cambiar de sitio", () => {
    const l = rutinarios(w); expect(l.map((g) => g.text)).toEqual(["a", "b", "c"]);
    expect(aCats([...l, { text: "nuevo" }])).toEqual({ estudio: w.cats.estudio, familia: w.cats.familia, rutina: [{ text: "nuevo" }] });
  });
  it("copiar no duplica por texto y desmarca", () => {
    expect(copyGoals([{ text: "A", done: true }], [{ text: "a", done: true }, { text: "b", done: true }])).toEqual([{ text: "A", done: true }, { text: "b", done: false }]);
  });
  it("rangos", () => { expect(weekRank(7.5)).toContain("Muy buena"); expect(weekRank(0)).toContain("sin completar"); });
});

import { coachData, weekData } from "../src/ai/coach";
describe("coach", () => {
  it("resume solo días con datos y calcula rachas", () => {
    const hb: [string, string][] = [["deporte", "Deporte"]];
    const r = coachData({ "2026-12-13": { habits: { deporte: true }, journal: "x".repeat(900) }, "2026-12-12": { habits: { deporte: true } } }, "2026-12-13", hb, []);
    expect(r.dias).toHaveLength(2); expect(r.dias[1].diario.length).toBe(600); expect(r.rachas.Deporte).toBe(2);
  });
  it("semana: solo sus días, comparada con la anterior y con los objetivos marcados", () => {
    const d = { habits: { deporte: true } }, r = weekData({ "2026-12-13": d, "2026-12-14": d, "2026-12-15": { habits: {} }, "2026-12-21": d }, { cats: { reto: [{ text: "Correr", done: true }] }, big: [{ text: "Viajar" }], review: { trabajo: { bien: "ok" } } }, "2026-12-14", "2026-12-18", [["deporte", "Deporte"]], []);
    expect(r.dias.map((x) => x.fecha)).toEqual(["2026-12-14", "2026-12-15"]);
    expect(r.habitos).toEqual([{ habito: "Deporte", esta_semana: "1/2", semana_anterior: "1/1" }]);
    expect(r.objetivos).toEqual({ rutinarios: ["hecho: Correr"], disruptivos: ["sin hacer: Viajar"] }); expect(r.revision).toEqual({ trabajo: { bien: "ok" } });
  });
});

import { addMinutes, daysLeft, examMin, nextExam, hoursFmt } from "../src/logic/exams";
describe("exámenes", () => {
  it("cuenta atrás y próximo examen", () => {
    expect(daysLeft("2026-12-20", "2026-12-13")).toBe(7);
    const ex = { a: { subject: "X", title: "a", date: "2026-12-01" }, b: { subject: "X", title: "b", date: "2026-12-30" }, c: { subject: "X", title: "c", date: "2026-12-15" } };
    expect(nextExam(ex, "2026-12-13")![0]).toBe("c");
  });
  it("minutos: suma, resta sin bajar de 0, total", () => {
    let t = addMinutes({ name: "t" }, "2026-12-13", 30); t = addMinutes(t, "2026-12-13", 15);
    expect(t.cells!["2026-12-13"].min).toBe(45); expect(addMinutes(t, "2026-12-13", -60).cells!["2026-12-13"].min).toBe(0);
    expect(examMin({ subject: "X", title: "t", date: "d", topics: [t, { name: "u", cells: { a: { min: 10 } } }] })).toBe(55);
    expect(hoursFmt(125)).toBe("2 h 05 min");
  });
});

import { effHours, heatLevel, rangeHours, weekLeft } from "../src";
describe("horas", () => {
  it("effHours: sesiones hechas, gana lo manual si es mayor, no suma doble", () => {
    const s = [{ id: "a", title: "x", min: 90, done: true }, { id: "b", title: "y", min: 60 }];
    expect(effHours(s, 0)).toBe(1.5); expect(effHours(s, 2)).toBe(2); expect(effHours([], 0)).toBe(0);
  });
  it("heatLevel y rangeHours", () => {
    expect([0, 0.5, 1, 2.9, 4.4, 4.5].map(heatLevel)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(rangeHours({ "2026-01-05": { hours: { et: 2, at: 0.5 } }, "2026-01-06": { hours: { et: 1 } } }, "2026-01-05", 7)).toEqual({ et: 3, ep: 0, at: 0.5 });
  });
  it("weekLeft: lunes quedan 7 días", () => { const r = weekLeft(14, 0, "2026-01-05"); expect(r.left).toBe(14); expect(r.perDay).toBe(2); });
});

import { cleanStreak, falls, planPct, virtueAvg } from "../src";
describe("historia", () => {
  const days: any = { "2026-01-10": { pepi: { pepo: "ok" } }, "2026-01-09": { pepi: { pepo: "ok" } }, "2026-01-08": { pepi: { pepo: "fall" } }, "2026-01-07": { pepi: { pepo: "ok" } } };
  it("cleanStreak corta en la caída; hoy sin dato no la rompe", () => {
    expect(cleanStreak(days, "2026-01-10", "pepo")).toBe(2); expect(cleanStreak(days, "2026-01-11", "pepo")).toBe(2);
    expect(cleanStreak({ "2026-01-10": { pepi: { pepo: "ok" } } } as any, "2026-01-11", "pepo")).toBe(1);
    expect(falls(days, "2026-01-10", "pepo", 7)).toBe(1);
  });
  it("virtueAvg y planPct", () => {
    expect(virtueAvg({ "2026-01-10": { v: { valentia: { s: 4 } } }, "2026-01-09": { v: { valentia: { s: 2 } } } } as any, "2026-01-10", "valentia").cur).toBe(3);
    expect(planPct({ "2026-01-10": { planCalc: "si" }, "2026-01-09": { planCalc: "medias" } } as any, "2026-01-10")).toBe(75);
  });
});

import { newAvatar, openChest, dayCoins, CHESTS, DUP } from "../src";
describe("personaje", () => {
  it("monedas del día: nota×10 + 2×hechos + 20 si nota≥9", () => {
    const a: any = {}; ["q1"].forEach((q) => (a[q] = "si"));
    expect(dayCoins({ habits: { h: true }, tasks: [{ text: "x", done: true }], answers: a } as any, ["h"], ["q1"])).toBe(100 + 4 + 20);
  });
  it("cofre: gasta coste, una repetida devuelve monedas", () => {
    const r1 = openChest(newAvatar(), "comun", () => 0); expect(r1.av.spent).toBe(CHESTS.comun.cost); expect(r1.dup).toBe(false);
    const r2 = openChest(r1.av, "comun", () => 0); expect(r2.dup).toBe(true); expect(r2.av.spent).toBe(2 * 100 - DUP[r2.item.r]);
  });
});

import { maxDrawdown, rsi, sma, volatility } from "../src";
describe("acciones", () => {
  it("sma, rsi, drawdown, volatilidad", () => {
    expect(sma([1, 2, 3, 4], 2)).toBe(3.5); expect(sma([1], 2)).toBeNull();
    expect(rsi(Array.from({ length: 20 }, (_, i) => i))).toBe(100);
    expect(maxDrawdown([10, 20, 10, 15])).toBeCloseTo(-50); expect(volatility([5, 5, 5, 5])).toBe(0);
  });
});

import { cleanConfig, SAAS_DEFAULT } from "../src";
describe("config SaaS", () => {
  it("cleanConfig: basura → valores por defecto; «Mentir» se puede quitar; pesos 1-3; ids únicos", () => {
    const c = cleanConfig({ habits: [["a", "Uno"], ["a", "Repetido"], ["", "x"], ["b", ""]], weights: { a: 9 }, pepis: [["p", "😤", "Algo"]], onboarded: 1 });
    expect(c.habits).toEqual([["a", "Uno"]]); expect(c.weights.a).toBe(3); expect(c.pepis.some((p) => p[0] === "liar")).toBe(false); expect(c.onboarded).toBe(true);
    expect(cleanConfig({ pepis: [] }).pepis).toEqual([]); expect(cleanConfig(null).habits).toEqual(SAAS_DEFAULT.habits);
  });
});

import { rate, topicColor, dayMin, poolToTopic } from "../src";
describe("exámenes: casillas con color", () => {
  it("rate conserva minutos; topicColor da el último; dayMin suma temas; poolToTopic convierte la bolsa", () => {
    let t = addMinutes({ name: "t" }, "2026-01-01", 20); t = rate(t, "2026-01-01", "rojo"); t = rate(t, "2026-01-03", "verde");
    expect(t.cells!["2026-01-01"].min).toBe(20); expect(topicColor(t)).toBe("verde");
    expect(dayMin({ subject: "s", title: "t", date: "d", topics: [t, addMinutes({ name: "u" }, "2026-01-01", 5)] }, "2026-01-01")).toBe(25);
    expect(poolToTopic("x", { "2026-01-01": 30, "2026-01-02": 0 }).cells).toEqual({ "2026-01-01": { min: 30 } });
  });
});

import { prodHours } from "../src";
describe("productividad", () => {
  it("prodHours aplica el factor del color", () => {
    expect(prodHours([{ id: "a", title: "x", min: 60, done: true, fb: { ratings: { t: "rojo" }, at: 1 } }, { id: "b", title: "y", min: 60, done: true }, { id: "c", title: "z", min: 60 }])).toBe(1.5);
  });
});

import { studyStats } from "../src";
describe("studyStats", () => {
  it("semana vs anterior (misma parte), racha, mejor día y productividad", () => {
    const d: any = { "2026-01-05": { hours: { et: 2, ep: 1 } }, "2026-01-06": { hours: { et: 3, ep: 3 } }, "2025-12-29": { hours: { et: 1 } }, "2025-12-30": { hours: { et: 1 } }, "2025-12-31": { hours: { et: 9 } } };
    const s = studyStats(d, "2026-01-06"); // martes: compara lun-mar de ambas semanas
    expect(s.week).toBe(5); expect(s.prevWeek).toBe(2); expect(s.streak).toBe(2); expect(s.best).toEqual({ d: "2025-12-31", v: 9 }); expect(s.productivity).toBeCloseTo(4 / 16);
  });
});

import { smaSeries, reviewDelta } from "../src";
describe("acciones: series y revisiones", () => {
  it("smaSeries y reviewDelta", () => {
    expect(smaSeries([1, 2, 3, 4], 2)).toEqual([null, 1.5, 2.5, 3.5]);
    const r = reviewDelta([{ date: "a", value: 100, cost: 90 }, { date: "b", value: 110, cost: 90 }]);
    expect(r[0].change).toBeNull(); expect(r[1].change).toBe(10); expect(r[1].pct).toBeCloseTo(10);
  });
});

import { cleanRoutines, cleanInd, savings, moonFill, batteryLevel, avg7, stepOn } from "../src";
describe("indicadores nuevos", () => {
  it("hucha: total, % y fecha estimada", () => {
    const d: any = { "2026-01-01": { ind: { ahorro: 50 } }, "2026-01-05": { ind: { ahorro: 50 } } };
    const s = savings(d, 500, "2026-01-10"); expect(s.total).toBe(100); expect(s.pct).toBeCloseTo(0.2); expect(s.eta).toBe("2026-02-19"); // 100€ en 10 días = 10 €/día → faltan 40 días
    expect(savings({}, 500, "2026-01-10")).toEqual({ total: 0, pct: 0, eta: null }); expect(savings(d, 100, "2026-01-10").eta).toBe("2026-01-10");
  });
  it("luna, batería y media de 7 días", () => {
    expect(moonFill(4, 8)).toBe(0.5); expect(moonFill(12, 8)).toBe(1); expect(batteryLevel(30, 120)).toBe(0.75); expect(batteryLevel(500, 120)).toBe(0);
    expect(avg7({ "2026-01-10": { ind: { sueno: 8 } }, "2026-01-09": { ind: { sueno: 6 } } } as any, "2026-01-10", "sueno")).toBe(7);
  });
  it("cleanInd y cleanRoutines sanean la entrada", () => {
    expect(cleanInd({ on: ["hucha", "zzz"], sueno: 99, pantalla: "" }).on).toEqual(["hucha"]); expect(cleanInd({ sueno: 99 }).sueno).toBe(14); expect(cleanInd({ pantalla: "" }).pantalla).toBe(120);
    const r = cleanRoutines({ am: { off: ["plan", "nada"], custom: [["a", "Meditar"], ["a", "dup"], ["plan", "choca"], ["", "x"]] }, stretchMin: 99 });
    expect(r.am).toEqual({ off: ["plan"], custom: [["a", "Meditar"]] }); expect(r.stretchMin).toBe(30); expect(stepOn(r.am, "plan")).toBe(false); expect(stepOn(r.pm, "auto")).toBe(true);
  });
});

import { PROFILES, profileConfig } from "../src";
describe("perfiles de onboarding", () => {
  it("cada perfil sobrevive al saneado y es coherente", () => {
    for (const p of PROFILES) { const c = profileConfig(p.id); expect(c.habits.length).toBeGreaterThan(0); expect(c.habits.every(([k]) => c.weights[k] >= 1)).toBe(true);
      const expected = (p.cfg.habits ?? c.habits).length; expect(c.habits.length).toBe(expected); expect(c.pepis.length).toBe((p.cfg.pepis ?? c.pepis).length); expect(c.virtues.length).toBe((p.cfg.virtues ?? c.virtues).length); }
    expect(profileConfig("deportista").gymDays).toEqual([1, 2, 3, 4, 5]); expect(profileConfig("bienestar").routine?.pm?.off).toEqual(["review", "goalsReview"]);
  });
});

import { applyResult, difficulty, focus, parseQuestions, EMPTY_LEARNER } from "../src";
describe("memoria del alumno (DeepTutor)", () => {
  const r = (ok: boolean, gap = "Signo del discriminante") => ({ date: "2026-01-01", q: "p", ok, gap });
  it("un fallo abre laguna, dos aciertos seguidos la resuelven y un fallo posterior la reabre", () => {
    let l = applyResult(EMPTY_LEARNER, r(false)); expect(l.weak[0]).toMatchObject({ state: "active", seen: 1 });
    l = applyResult(l, r(true)); expect(l.weak[0].state).toBe("active"); expect(l.weak[0].streak).toBe(1);
    l = applyResult(l, r(true)); expect(l.weak[0].state).toBe("resolved"); expect(l.known).toContain("Signo del discriminante");
    l = applyResult(l, r(false)); expect(l.weak[0]).toMatchObject({ state: "active", seen: 2, streak: 0 }); expect(l.known).toEqual([]);
  });
  it("un fallo entre aciertos reinicia la racha", () => {
    let l = applyResult(EMPTY_LEARNER, r(false)); l = applyResult(l, r(true)); l = applyResult(l, r(false)); l = applyResult(l, r(true)); expect(l.weak[0].state).toBe("active");
  });
  it("acierto sin laguna previa marca lo dominado; sin concepto solo guarda huella", () => {
    expect(applyResult(EMPTY_LEARNER, r(true)).known).toEqual(["Signo del discriminante"]); const l = applyResult(EMPTY_LEARNER, { date: "d", q: "p", ok: true }); expect(l.traces).toHaveLength(1); expect(l.weak).toEqual([]);
  });
  it("dificultad según precisión reciente y foco por lagunas más falladas", () => {
    const mk = (oks: boolean[]) => oks.reduce((l, ok, i) => applyResult(l, { date: "d" + i, q: "q", ok }), EMPTY_LEARNER);
    expect(difficulty(EMPTY_LEARNER)).toBe(2); expect(difficulty(mk([false, false, false, true]))).toBe(1); expect(difficulty(mk([true, true, true, true]))).toBe(3);
    let l = applyResult(EMPTY_LEARNER, r(false, "A")); l = applyResult(l, r(false, "B")); l = applyResult(l, r(false, "B")); expect(focus(l).map((w) => w.text)).toEqual(["B", "A"]);
  });
  it("parseQuestions descarta lo mal formado", () => {
    const ok = { q: "¿2+2?", opciones: ["1", "2", "3", "4"], correcta: 3, explicacion: "x", laguna: "suma" };
    const t = JSON.stringify({ preguntas: [ok, { ...ok, correcta: 4 }, { ...ok, opciones: ["1", "1", "2", "3"] }, { ...ok, opciones: ["a"] }, { q: 5 }] });
    expect(parseQuestions("basura " + t)).toHaveLength(1); expect(parseQuestions("sin json")).toEqual([]);
  });
});
