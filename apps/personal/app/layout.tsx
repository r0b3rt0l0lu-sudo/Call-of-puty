import "./globals.css";
import Nav from "../components/Nav";
import Aurora from "../components/Aurora";
import Tilt from "../components/Tilt";
import Sw from "../components/Sw";
import ThemeApply from "../components/ThemeApply";
export const metadata = { title: "Mi día", description: "Planificador diario y de hábitos", manifest: "/manifest.webmanifest", icons: { icon: "/icon-192.png", apple: "/icon-192.png" } };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const, themeColor: "#0E6B64" };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body><Aurora /><Tilt /><ThemeApply /><Sw />{children}<Nav /></body></html>;
}
