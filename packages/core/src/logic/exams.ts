import { fromIso } from "../dates";
export const RATING = ["verde", "amarillo", "naranja", "rojo"] as const;
export type Color = (typeof RATING)[number];
/** Formato del original: cada tema tiene una casilla por día {min, color}. */
export type Cell = { min: number; color?: Color };
export type Topic = { id?: string; name: string; cells?: Record<string, Cell>; prior?: boolean };
export type Exam = { subject: string; title: string; sub?: string; date: string; topics?: Topic[]; cols?: string[]; created?: number; updated?: number };
/** Factor de productividad por color de valoración. */
export const FACTOR: Record<Color, number> = { verde: 1, amarillo: 0.75, naranja: 0.6, rojo: 0.5 };
export const daysLeft = (date: string, today: string) => Math.round((fromIso(date).getTime() - fromIso(today).getTime()) / 864e5);
export const topicMin = (t: Topic) => Object.values(t.cells ?? {}).reduce((a, c) => a + (c.min || 0), 0);
/** Último color puesto (por fecha) o null. */
export const topicColor = (t: Topic): Color | null => { const k = Object.keys(t.cells ?? {}).filter((d) => t.cells![d].color).sort().pop(); return k ? t.cells![k].color! : null; };
/** Total de minutos de un examen en un día. */
export const dayMin = (e: Exam, iso: string) => (e.topics ?? []).reduce((a, t) => a + (t.cells?.[iso]?.min ?? 0), 0);
export const examMin = (e: Exam) => (e.topics ?? []).reduce((a, t) => a + topicMin(t), 0);
/** Suma (o resta) minutos SOLO en la casilla del día indicado; nunca baja de 0. */
export const addMinutes = (t: Topic, iso: string, delta: number): Topic => ({ ...t, cells: { ...t.cells, [iso]: { ...t.cells?.[iso], min: Math.max(0, (t.cells?.[iso]?.min ?? 0) + delta) } } });
/** Pone la valoración (color) en la casilla del día, conservando los minutos. */
export const rate = (t: Topic, iso: string, color: Color): Topic => ({ ...t, cells: { ...t.cells, [iso]: { min: t.cells?.[iso]?.min ?? 0, color } } });
/** Convierte la bolsa de la asignatura {fecha: min} en el primer tema de un examen nuevo. */
export const poolToTopic = (name: string, pool: Record<string, number>): Topic => ({ id: "t" + Date.now().toString(36), name, cells: Object.fromEntries(Object.entries(pool).filter(([, m]) => m > 0).map(([d, m]) => [d, { min: m }])) });
/** Próximo examen (hoy o futuro) más cercano; los pasados quedan fuera. */
export const nextExam = (exams: Record<string, Exam>, today: string) =>
  Object.entries(exams).filter(([, e]) => e.date >= today).sort((a, b) => a[1].date.localeCompare(b[1].date))[0] ?? null;
export const hoursFmt = (min: number) => `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")} min`;
