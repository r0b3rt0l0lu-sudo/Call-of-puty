import "@midia/ui/styles.css";
import "@midia/ui/ritmia.css";
import { Roboto_Flex } from "next/font/google";
const rf = Roboto_Flex({ subsets: ["latin"], axes: ["wdth", "opsz"], variable: "--font-rf", display: "swap" });
import Nav from "@midia/ui/components/Nav";
import Aurora from "@midia/ui/components/Aurora";
import Tilt from "@midia/ui/components/Tilt";
import Sw from "@midia/ui/components/Sw";
import ThemeApply from "@midia/ui/components/ThemeApply";
export const metadata = { title: "Mi día", description: "Planificador diario y de hábitos", manifest: "/manifest.webmanifest", icons: { icon: "/icon-192.png", apple: "/icon-192.png" } };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const, themeColor: "#0E6B64" };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="es" className={rf.variable}><body><Aurora /><Tilt /><ThemeApply /><Sw />{children}<Nav /></body></html>;
}
