import { addDays } from "../dates";
import { notaOf } from "../logic/nota";
import { currentStreak } from "../logic/streaks";
import type { Days } from "../types";

/** Resumen compacto de los últimos 7 días para el Coach (lo único que se envía a la IA). */
export function coachData(days: Days, today: string, habits: [string, string][], questions: string[], semana?: unknown) {
  const ids = habits.map(([k]) => k), out = [];
  for (let i = 6; i >= 0; i--) {
    const iso = addDays(today, -i), d = days[iso]; if (!d) continue;
    out.push({
      fecha: iso, nota: notaOf(d, ids, questions),
      habitos_hechos: habits.filter(([k]) => d.habits?.[k]).map(([, l]) => l), habitos_no: habits.filter(([k]) => !d.habits?.[k]).map(([, l]) => l),
      tareas: `${(d.tasks ?? []).filter((t) => t.done).length}/${(d.tasks ?? []).length}`,
      preguntas_si: questions.filter((q) => d.answers?.[q] === "si").length, animo: d.mood ?? null,
      agua: d.water ?? null, paginas: d.pages ?? null, diario: String(d.journal ?? "").slice(0, 600),
    });
  }
  return { semana_que_viene: semana ?? null, dias: out, rachas: Object.fromEntries(habits.map(([k, l]) => [l, currentStreak(days, k, today)])) };
}
export const COACH_SYSTEM = "Eres un coach cercano y directo. Responde SIEMPRE en español de España, tuteando, en ≤170 palabras, con este formato exacto: ✅ va bien · ⚠️ falla · 🎯 para mañana (UNA sola acción concreta) · 💬 una frase final. Usa solo los datos dados; si hay `semana_que_viene` (objetivos de su revisión semanal y objetivos disruptivos), tenlos en cuenta en el 🎯; si faltan, dilo.";
export const coachPrompt = (data: unknown) => `Datos de mis últimos días (JSON):\n${JSON.stringify(data)}\n\nAnaliza mi semana.`;
