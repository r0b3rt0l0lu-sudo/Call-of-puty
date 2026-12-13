import "./globals.css";
import Nav from "../components/Nav";
import Aurora from "../components/Aurora";
import Tilt from "../components/Tilt";
export const metadata = { title: "Mi día", description: "Planificador diario y de hábitos" };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body><Aurora /><Tilt />{children}<Nav /></body></html>;
}
