import "./globals.css";
import Nav from "../components/Nav";
export const metadata = { title: "Mi día", description: "Planificador diario y de hábitos" };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body>{children}<Nav /></body></html>;
}
