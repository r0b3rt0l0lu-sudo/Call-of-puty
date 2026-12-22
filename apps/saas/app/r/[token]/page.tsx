import { notFound } from "next/navigation";
import { BRAND } from "@midia/core";
import HabitGrid from "@midia/ui/components/HabitGrid";
import { rejillaCompartida } from "../../../lib/rejilla";
import { sbAdmin } from "../../../lib/sbAdmin";

export const dynamic = "force-dynamic"; // anular el enlace tiene efecto al momento
export const metadata = { title: `Rejilla semanal · ${BRAND.name}`, description: "Hábitos de los últimos 7 días.", robots: { index: false, follow: false }, referrer: "no-referrer" as const };
/** Página pública de solo lectura. Se pinta en el servidor: al navegador solo llega la rejilla. */
export default async function Compartida({ params }: { params: Promise<{ token: string }> }) {
  const sb = sbAdmin(), end = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date()); // shortcut: fecha de Madrid para todos, como los avisos; cambiar cuando se guarde la zona de cada usuario
  const g = sb && await rejillaCompartida(sb, (await params).token, end); if (!g) notFound();
  return <main><header className="dh"><div className="dh-t"><h1 className="hl">Rejilla semanal</h1><p className="lb">Compartida contigo · solo lectura</p></div></header>
    <HabitGrid days={g.days} habits={g.habits} end={end} />
    <p className="lb" style={{ margin: "10px 4px" }}>✓ hecho · ✕ no hecho · un punto significa que ese día no hay datos.</p></main>;
}
