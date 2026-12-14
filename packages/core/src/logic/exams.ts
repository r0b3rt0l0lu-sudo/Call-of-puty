import { fromIso } from "../dates";
export type Topic = { name: string; days?: Record<string, number>; color?: "verde" | "amarillo" | "naranja" | "rojo" };
export type Exam = { subject: string; title: string; subtitle?: string; date: string; topics?: Topic[] };
export const RATING = ["verde", "amarillo", "naranja", "rojo"] as const;
export const daysLeft = (date: string, today: string) => Math.round((fromIso(date).getTime() - fromIso(today).getTime()) / 864e5);
export const topicMin = (t: Topic) => Object.values(t.days ?? {}).reduce((a, b) => a + b, 0);
export const examMin = (e: Exam) => (e.topics ?? []).reduce((a, t) => a + topicMin(t), 0);
/** Suma (o resta) minutos SOLO en la casilla del día indicado; nunca baja de 0. */
export const addMinutes = (t: Topic, iso: string, delta: number): Topic => ({ ...t, days: { ...t.days, [iso]: Math.max(0, (t.days?.[iso] ?? 0) + delta) } });
/** Próximo examen (hoy o futuro) más cercano; los pasados quedan fuera. */
export const nextExam = (exams: Record<string, Exam>, today: string) =>
  Object.entries(exams).filter(([, e]) => e.date >= today).sort((a, b) => a[1].date.localeCompare(b[1].date))[0] ?? null;
export const hoursFmt = (min: number) => `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")} min`;
