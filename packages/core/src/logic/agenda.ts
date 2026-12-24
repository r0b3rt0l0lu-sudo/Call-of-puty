import { addDays, fromIso } from "../dates";
import { DEPORTES, hm, type Entreno } from "../config/entrenos";
import type { Exam } from "./exams";

/** Algo que se pasa al calendario del móvil. Sin `de`, ocupa el día entero; con `dias`, se repite cada semana. */
export type Cita = { id: string; t: string; o: string; iso: string; de?: number; a?: number; /** Días de la semana, con el domingo en 0. */ dias?: number[] };
/** Exámenes por venir y entrenos de cada semana. Los entrenos con la misma hora y lo mismo que hacer van en una sola cita que se repite. */
export function citas(exams: Record<string, Exam>, entrenos: Entreno[], today: string): Cita[] {
  const ex = Object.entries(exams).filter(([, e]) => e.date >= today).sort(([, a], [, b]) => a.date.localeCompare(b.date)).map(([id, e]): Cita => ({ id: "examen-" + id, t: `Examen de ${e.subject}: ${e.title}`, o: "lapiz", iso: e.date }));
  const en = new Map<string, Cita>();
  for (const e of entrenos) { const dep = DEPORTES.find((d) => d.id === e.dep); if (!dep) continue;
    for (const [w, h] of Object.entries(e.dias)) { const k = [e.dep, h.de ?? "", h.a ?? "", h.foco ?? ""].join("-"), c = en.get(k); if (c) c.dias!.push(+w); else en.set(k, { id: k, t: h.foco ? `${dep.t}: ${h.foco.toLowerCase()}` : dep.t, o: dep.o, iso: today, de: h.de, a: h.a, dias: [+w] }); } }
  return [...ex, ...[...en.values()].map((c) => { const dias = c.dias!.sort(); let iso = today; while (!dias.includes(fromIso(iso).getDay())) iso = addDays(iso, 1);
    return { ...c, id: `entreno-${c.id.replace(/[^\w-]/g, "")}-${dias.join("")}`, dias, iso }; })];
}
const BY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"], NOM = ["domingos", "lunes", "martes", "miércoles", "jueves", "viernes", "sábados"], orden = (l: number[]) => [...l].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
const dia = (iso: string) => iso.replace(/-/g, ""), hora = (iso: string, m: number) => `${dia(m >= 1440 ? addDays(iso, 1) : iso)}T${String(Math.floor((m % 1440) / 60)).padStart(2, "0")}${String(m % 60).padStart(2, "0")}00`;
const regla = (c: Cita) => c.dias && `FREQ=WEEKLY;BYDAY=${orden(c.dias).map((d) => BY[d]).join(",")}`;
/** «Lunes y jueves, de 18:00 a 19:00» */
export const cuandoCita = (c: Cita) => { const l = c.dias ? orden(c.dias).map((d) => NOM[d]) : [fromIso(c.iso).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })], t = l.length > 1 ? `${l.slice(0, -1).join(", ")} y ${l[l.length - 1]}` : l[0];
  return (t + (c.de != null ? `, de ${hm(c.de)} a ${hm(c.a!)}` : "")).replace(/^./, (x) => x.toUpperCase()); };
/** Enlace que abre la cita ya rellena en Google Calendar: es lo que funciona en un móvil Android, donde no se pueden importar archivos. */
export function enlaceGoogle(c: Cita, zona: string): string {
  const q = new URLSearchParams({ action: "TEMPLATE", text: c.t, dates: c.de != null ? `${hora(c.iso, c.de)}/${hora(c.iso, c.a!)}` : `${dia(c.iso)}/${dia(addDays(c.iso, 1))}`, ctz: zona }); if (c.dias) q.set("recur", "RRULE:" + regla(c));
  return "https://calendar.google.com/calendar/render?" + q;
}
const esc = (s: string) => s.replace(/[\\;,]/g, (x) => "\\" + x).replace(/\r?\n/g, "\\n");
/** Una línea de iCalendar no pasa de 75 octetos: sigue en la de abajo, tras un espacio. */
const dobla = (s: string) => { const out: string[] = []; let l = "", n = 0; for (const x of s) { const b = new TextEncoder().encode(x).length; if (n + b > 74) { out.push(l); l = " "; n = 1; } l += x; n += b; } return [...out, l].join("\r\n"); };
/** Archivo con todas las citas. El `UID` es estable, para que volver a importarlo no las repita. Las horas van sin zona: son las del reloj de la persona. */
export const archivoIcs = (l: Cita[], zona: string, ahora: Date): string => ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ritmia//ES", "CALSCALE:GREGORIAN", "X-WR-CALNAME:Ritmia", "X-WR-TIMEZONE:" + zona,
  ...l.flatMap((c) => ["BEGIN:VEVENT", `UID:${c.id}@ritmia`, `DTSTAMP:${ahora.toISOString().replace(/[-:]|\.\d+/g, "")}`, ...(c.de != null ? [`DTSTART:${hora(c.iso, c.de)}`, `DTEND:${hora(c.iso, c.a!)}`] : [`DTSTART;VALUE=DATE:${dia(c.iso)}`, `DTEND;VALUE=DATE:${dia(addDays(c.iso, 1))}`]), ...(c.dias ? ["RRULE:" + regla(c)] : []), "SUMMARY:" + esc(c.t), "END:VEVENT"]), "END:VCALENDAR", ""].map(dobla).join("\r\n");
