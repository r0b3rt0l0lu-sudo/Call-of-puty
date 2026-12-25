import "@midia/ui/ritmia.css";
import "@midia/ui/bloqueo.css";
import { Anybody, Roboto_Flex } from "next/font/google";
const rf = Roboto_Flex({ subsets: ["latin"], axes: ["wdth", "opsz"], variable: "--font-rf", display: "swap" });
const disp = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-d", display: "swap" });
import { BRAND } from "@midia/core";
import Nav from "@midia/ui/components/Nav";
import Sw from "@midia/ui/components/Sw";
import Voz from "@midia/ui/components/Voz";
import ThemeApply from "@midia/ui/components/ThemeApply";
import { THEME_BOOT } from "@midia/ui/lib/theme";
import AuthGate from "../components/AuthGate";
import PuenteWidgets from "../components/PuenteWidgets";
import { PUENTE_BOOT } from "../lib/puenteBoot";
export const metadata = { title: BRAND.name, description: "Hábitos, planificación y revisión del día.", manifest: "/manifest.webmanifest", icons: { icon: "/icon-192.png?v=2", apple: "/icon-maskable-192.png?v=2" } };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const, themeColor: "#A6D8F1" };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="es" className={rf.variable + " " + disp.variable} suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: THEME_BOOT + ";" + PUENTE_BOOT }} /></head><body><ThemeApply /><Sw /><Voz /><div className="r2"><AuthGate>{children}<Nav /><PuenteWidgets /></AuthGate></div></body></html>;
}
