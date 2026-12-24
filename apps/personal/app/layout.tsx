import "@midia/ui/ritmia.css";
import { Anybody, Roboto_Flex } from "next/font/google";
const rf = Roboto_Flex({ subsets: ["latin"], axes: ["wdth", "opsz"], variable: "--font-rf", display: "swap" });
const disp = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-d", display: "swap" });
import Preset from "../components/Preset";
import Nav from "@midia/ui/components/Nav";
import Sw from "@midia/ui/components/Sw";
import Voz from "@midia/ui/components/Voz";
import ThemeApply from "@midia/ui/components/ThemeApply";
import { THEME_BOOT } from "@midia/ui/lib/theme";
export const metadata = { title: "Mi día", description: "Planificador diario y de hábitos", manifest: "/manifest.webmanifest", icons: { icon: "/icon-192.png", apple: "/icon-192.png" } };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const, themeColor: "#A6D8F1" };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="es" className={rf.variable + " " + disp.variable} suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} /></head><body><ThemeApply /><Sw /><Voz /><div className="r2"><Preset>{children}<Nav /></Preset></div></body></html>;
}
