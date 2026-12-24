import { describe, expect, it } from "vitest";
import { HABITO_OBJ, OBJETIVOS, balance, renueva, PROFILES, aTotal, cleanConfig, configEntrada, diaLight, enLight, guiaLight, habitosEntrada, profileConfig, recomienda, setupState, vencido, type Days } from "../index";
const HOY = "2026-12-20", FIRMA = "M10 20L30 40L50 20M60 60L70 70";
const entra = (x = {}) => configEntrada({ perfil: "profesional", objetivo: "movimiento", texto: " Ponerme en forma ", diario: "Entrenar media hora", habitos: habitosEntrada("profesional", "movimiento").slice(0, 3).map(([k]) => k), firma: FIRMA, hoy: HOY, ...x });
describe("primeros días", () => {
  it("quien ya usaba la app sigue en la disposición total", () => { for (const p of PROFILES) expect(enLight(profileConfig(p.id))).toBe(false); expect(enLight(cleanConfig({ onboarded: true, setup: { videos: true } }))).toBe(false); });
  it("el objetivo firmado es el hábito que más pesa y nada se pierde al guardar", () => {
    const c = entra(); expect(c.habits[0]).toEqual([HABITO_OBJ, "Entrenar media hora"]); expect(c.habits).toHaveLength(4); expect(c.weights[HABITO_OBJ]).toBe(3);
    expect(Math.max(...c.habits.slice(1).map(([k]) => c.weights[k]))).toBeLessThan(3); expect(c.compromiso).toEqual({ texto: "Ponerme en forma", firma: FIRMA, fecha: HOY }); expect(cleanConfig(c)).toEqual(c); expect(enLight(c)).toBe(true);
  });
  it("todas las combinaciones de perfil y objetivo dan hábitos sin repetir y un objeto válido", () => { for (const p of PROFILES) for (const o of [...OBJETIVOS.map((x) => x.id), "otro"]) {
    const l = habitosEntrada(p.id, o), ids = l.map(([k]) => k); expect(new Set(ids).size).toBe(ids.length); const c = entra({ perfil: p.id, objetivo: o, habitos: ids }); expect(c.habits.map(([k]) => k).slice(1).sort()).toEqual([...ids].sort()); expect(c.habitIcons?.[HABITO_OBJ]).toBeTruthy(); } });
  it("firma: solo trazos o un nombre", () => { const f = (firma: string) => cleanConfig({ ...entra(), compromiso: { texto: "x", firma, fecha: HOY } }).compromiso?.firma; expect(f("t:Ana")).toBe("t:Ana"); expect(f('M1 1"/><script>')).toBeUndefined(); expect(f("")).toBeUndefined(); });
  it("tres días y después se recomienda la total; aplazarla la aparta tres", () => {
    const c = entra(), y = (d: string) => cleanConfig({ ...c, setup: { ...c.setup, aviso: d } });
    expect([HOY, "2026-12-21", "2026-12-22", "2026-12-30"].map((d) => diaLight(c, d))).toEqual([1, 2, 3, 3]); expect(vencido(c, "2026-12-22")).toBe(false); expect(recomienda(c, "2026-12-23")).toBe(true);
    expect(recomienda(y("2026-12-23"), "2026-12-25")).toBe(false); expect(recomienda(y("2026-12-23"), "2026-12-26")).toBe(true); expect(diaLight(c, "2026-12-01")).toBe(1);
  });
  it("al pasar a la total se conservan hábitos y compromiso, y empieza el recorrido de siempre", () => { const c = entra(), t = cleanConfig(aTotal(c)); expect(enLight(t)).toBe(false); expect(t.habits).toEqual(c.habits); expect(t.compromiso).toEqual(c.compromiso); expect(setupState(c, {}, HOY)).toBeNull(); expect(setupState(t, {}, HOY)).toBe("videos"); });
  it("la guía se marca con lo registrado desde la entrada o con lo visitado", () => {
    const c = entra(), ok = (d: object, v: string[] = []) => guiaLight(c, d as Days, v).filter((p) => p.ok).map((p) => p.id);
    expect(ok({ "2026-12-19": { habits: { a: true } } })).toEqual([]); expect(ok({ [HOY]: { habits: { a: true }, tasks: [{ text: "x" }] } }, ["progreso"])).toEqual(["habito", "tarea", "progreso"]);
    expect(guiaLight(cleanConfig({ ...c, partes: ["habitos"] }), {}, []).map((p) => p.id)).toEqual(["habito", "progreso", "crecimiento"]);
  });
});

describe("renovar el compromiso", () => {
  const c = configEntrada({ perfil: "libre", objetivo: "movimiento", texto: "Correr diez", diario: "Entrenar", habitos: [], firma: "t:Ana", hoy: "2026-09-01" }), si = { habits: { [HABITO_OBJ]: true } };
  const days = { "2026-08-31": si, "2026-09-01": si, "2026-09-02": { pausa: true as const }, "2026-09-03": si, "2026-09-04": { habits: {} } };
  it("el balance no cuenta las pausas ni lo anterior a la firma, y hoy solo si está hecho", () => { expect(balance(c, days, "2026-09-05")).toEqual({ habito: true, hechos: 2, dias: 3, racha: 2 }); expect(balance(c, { ...days, "2026-09-05": si }, "2026-09-05")).toMatchObject({ hechos: 3, dias: 4 }); });
  it("guarda el anterior, cambia el objetivo y conserva el hábito", () => { const n = renueva(c, days, { texto: " Correr veinte ", diario: "Correr", firma: "t:Ana", hoy: "2026-09-05" });
    expect(n.compromiso).toEqual({ texto: "Correr veinte", firma: "t:Ana", fecha: "2026-09-05", antes: [{ texto: "Correr diez", fecha: "2026-09-01", hasta: "2026-09-05", hechos: 2, dias: 3 }] }); expect(n.habits[0]).toEqual([HABITO_OBJ, "Correr"]); expect(n.weights[HABITO_OBJ]).toBe(3); expect(n.ai?.about).toBe("Objetivo principal: Correr veinte"); expect(cleanConfig(n)).toEqual(n); });
});
