import type { Days } from "../types";
import type { Imported } from "./index";
import type { Exam } from "../logic/exams";
import { ORIGINAL } from "../config/original";
import { ICON_DEFAULTS } from "../config/icons";

/** Nombres de la primera versión de la app y los que usa Ritmia para lo mismo. */
const HABITOS: Record<string, string> = { deporte: "ejercicio", aleman: "idioma", skincare: "cuidado", comunicacion: "social" }, PREGUNTAS: Record<string, string> = { pepis: "evitado" }, EVITAR: Record<string, string> = { pepo: "t1", food: "t2", scroll: "t3", xxx: "t4", liar: "t5" }, VIRTUDES: Record<string, string> = { valiente: "valentia" };
const obj = (v: unknown): v is Record<string, any> => !!v && typeof v === "object" && !Array.isArray(v);
type Ids = { habits: string[]; questions: string[]; pepis: string[] };
/** Adapta una copia de la rutina anterior a los hábitos de la persona. Solo cambia de nombre lo que no tiene ya con el nombre antiguo; lo demás se deja igual. */
export function adaptaRutina(data: Imported, ids: Ids): Imported {
  const cambia = (o: unknown, m: Record<string, string>, mios: string[]) => (obj(o) ? Object.fromEntries(Object.entries(o).sort(([a], [b]) => +(b in m) - +(a in m)).map(([k, v]) => [m[k] && !mios.includes(k) ? m[k] : k, v])) : o); // si vienen los dos, manda el nuevo
  const days: Days = {};
  for (const [iso, d0] of Object.entries(data.days ?? {})) { const d: any = { ...d0 }, pm = d.routine?.pm;
    for (const c of ["habits", "hw", "saved", "counts", "mins"]) if (d[c]) d[c] = cambia(d[c], HABITOS, ids.habits);
    if (d.answers) d.answers = cambia(d.answers, PREGUNTAS, ids.questions);
    if (!d.pepi && obj(pm?.pepi)) d.pepi = pm.pepi; if (d.pepi) d.pepi = cambia(d.pepi, EVITAR, ids.pepis);
    if (!d.v && obj(pm?.v)) d.v = cambia(pm.v, VIRTUDES, []); if (!d.liar && obj(pm?.liar)) d.liar = pm.liar; // antes iban dentro de la rutina de noche
    // El agradecimiento era una casilla y ahora es un texto; la promesa era sí/no y ahora «si»/«no».
    if (typeof pm?.thanks === "boolean") d.routine = { ...d.routine, pm: { ...pm, thanks: pm.thanks ? "Hecho" : "" } };
    if (obj(d.routine?.am?.promise)) d.routine = { ...d.routine, am: { ...d.routine.am, promise: Object.fromEntries(Object.entries(d.routine.am.promise).map(([k, v]) => [k, v === true ? "si" : v === false ? "no" : v])) } };
    if (Array.isArray(d.goals)) d.goals = d.goals.filter(obj).map((x: any) => ({ ...x, t: x.t ?? x.text ?? "", d: x.d ?? !!x.done }));
    days[iso] = d; }
  // Las sesiones señalaban el tema por su id; ahora, por su nombre
  const sessions = data.sessions && Object.fromEntries(Object.entries(data.sessions).map(([iso, s]) => [iso, !Array.isArray(s.list) ? s : { ...s, list: s.list.filter(obj).map((x: any) => {
    const temas = (data.exams?.[x.exam] as Exam | undefined)?.topics ?? [], n = (id: unknown) => temas.find((t) => t.id === id)?.name, topic = x.topic ?? n(x.topicId) ?? n(x.topics?.[0]);
    return { ...x, ...(topic && { topic }), ...(obj(x.fb?.ratings) && { fb: { ...x.fb, ratings: Object.fromEntries(Object.entries(x.fb.ratings).map(([k, v]) => [n(k) ?? k, v])) } }) }; }) }]));
  return { ...data, ...(data.days && { days }), ...(sessions && { sessions }) };
}
/** Hábitos con algún día cumplido en la copia que la persona no tiene: [id, nombre]. */
export function habitosQueFaltan(data: Imported, mios: string[], nombres: [string, string][] = []): [string, string][] {
  const ids = new Set(Object.values(data.days ?? {}).flatMap((d) => (obj(d.habits) ? Object.keys(d.habits).filter((k) => d.habits![k]) : [])));
  const de = new Map<string, string>([...Object.values(ICON_DEFAULTS), ...ORIGINAL.habits.map(([k, l]) => [k, l] as [string, string]), ...nombres]);
  return [...ids].filter((k) => !mios.includes(k) && /^[\w-]{1,30}$/.test(k)).map((k) => [k, de.get(k) ?? k.replace(/[-_]/g, " ").replace(/^./, (x) => x.toUpperCase())]);
}
const vacio = (v: unknown) => v == null || v === false || v === 0 || v === "" || (Array.isArray(v) && !v.length);
/** Completa un documento con la copia sin tocar lo que ya tiene escrito. */
export function completa(mio: any, copia: any): any {
  if (vacio(mio)) return copia ?? mio; if (!obj(mio) || !obj(copia)) return mio;
  return Object.fromEntries([...new Set([...Object.keys(copia), ...Object.keys(mio)])].map((k) => [k, completa(mio[k], copia[k])]));
}
