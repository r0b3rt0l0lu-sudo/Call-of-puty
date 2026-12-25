import { describe, expect, it } from "vitest";
import { PERMISO_V, SAAS_DEFAULT, aTotal, conOriginal, cleanConfig, hayPermiso, hayPermisoIA } from "../index";
const con = (permiso: any) => cleanConfig({ ...SAAS_DEFAULT, permiso });
describe("permiso", () => {
  it("sin permiso, con otro texto o con datos inventados no vale", () => { for (const p of [undefined, true, {}, { v: PERMISO_V }, { v: "2020-01-01", at: "2020-01-01", ia: "2020-01-01" }]) { expect(hayPermiso(con(p))).toBe(false); expect(hayPermisoIA(con(p))).toBe(false); } expect(hayPermiso(null)).toBe(false); });
  it("la IA va aparte", () => { const p = { v: PERMISO_V, at: PERMISO_V }; expect([hayPermiso(con(p)), hayPermisoIA(con(p)), hayPermisoIA(con({ ...p, ia: PERMISO_V }))]).toEqual([true, false, true]); });
  it("sobrevive a los cambios de disposición y de rutina", () => { const c = con({ v: PERMISO_V, at: PERMISO_V, ia: PERMISO_V }); for (const x of [aTotal(c), conOriginal(c, true), conOriginal(conOriginal(c, true), false)]) expect(hayPermisoIA(cleanConfig(x))).toBe(true); });
});
