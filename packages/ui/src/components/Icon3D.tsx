import type { ReactNode } from "react";
// Iconos con volumen: baldosa "arcilla" (degradado + brillo + sombra) con el símbolo en relieve. Solo SVG: sin WebGL ni imágenes, cuesta 0 al cargar.
const G: Record<string, [string, string, ReactNode]> = {
  hoy: ["#FFC93C", "#F08A00", <g key="a"><circle cx="12" cy="12" r="4.2" /><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M5.6 18.4l1.7-1.7M16.7 7.3l1.7-1.7" /></g>],
  semana: ["#6FD3FF", "#1F7BE0", <g key="a"><rect x="4" y="5" width="16" height="14" rx="2.5" /><path d="M4 10h16M9 5v14M15 5v14" /></g>],
  calendario: ["#FF8A7A", "#E2433A", <g key="a"><rect x="4" y="5.5" width="16" height="14" rx="2.5" /><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4" /><circle cx="12" cy="15" r="1.4" /></g>],
  coach: ["#C69BFF", "#7A3DE0", <path key="a" d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H11l-4 4v-4H7.5A2.5 2.5 0 0 1 5 12.5z" />],
  mas: ["#9AA8C7", "#4B5878", <g key="a"><circle cx="7" cy="7" r="1.8" /><circle cx="17" cy="7" r="1.8" /><circle cx="7" cy="17" r="1.8" /><circle cx="17" cy="17" r="1.8" /></g>],
  rachas: ["#FFB13C", "#E4400F", <path key="a" d="M12 3c.5 3-1.8 4.3-3.2 6.2C7.5 11 7 12.4 7 14a5 5 0 0 0 10 0c0-2.2-1-3.6-2-4.8-.2 1.4-.9 2.2-1.8 2.6C13.6 9.4 13 5.6 12 3z" />],
  historia: ["#8FE3B0", "#139A5B", <g key="a"><path d="M5 19V9M10 19V5M15 19v-7M20 19V8" /></g>],
  examenes: ["#FFD27A", "#C9760B", <g key="a"><path d="M2.5 9.5 12 5l9.5 4.5L12 14z" /><path d="M6.5 11.7V16c1.4 1.4 3.4 2 5.5 2s4.1-.6 5.5-2v-4.3" /></g>],
  tutor: ["#7DE2D1", "#0E8E86", <g key="a"><path d="M4 5.5h10v7H8.5l-3 2.5v-2.5H4z" /><path d="M17 9.5h3v7h-1.5v2L16 16.5h-4" /></g>],
  resumen: ["#B7C4D9", "#53627E", <g key="a"><rect x="5" y="4" width="14" height="16" rx="2.2" /><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4" /></g>],
  plan: ["#FFE066", "#D99A00", <path key="a" d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9L3.5 9.7l5.9-.8z" />],
  ajustes: ["#AEB8CC", "#5A6684", <g key="a"><path d="M4 8h9M17 8h3M4 16h3M11 16h9" /><circle cx="15" cy="8" r="2" /><circle cx="9" cy="16" r="2" /></g>],
  foco: ["#FF7A9A", "#D31F55", <g key="a"><circle cx="12" cy="13" r="6.5" /><path d="M12 9.5V13l2.4 1.6M9.5 3.5h5" /></g>],
};
export type IconName = keyof typeof G;
export default function Icon3D({ name, size = 30 }: { name: IconName | string; size?: number }) {
  const [a, b, glyph] = G[name] ?? G.mas, id = "i3-" + name;
  return <svg className="i3" aria-hidden width={size} height={size} viewBox="0 0 32 32">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
      <linearGradient id={id + "h"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".6" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
    </defs>
    <rect x="2" y="4.5" width="28" height="26" rx="8.5" fill={b} opacity=".55" />{/* canto inferior: da grosor */}
    <rect x="2" y="2" width="28" height="26" rx="8.5" fill={`url(#${id})`} />
    <rect x="2.6" y="2.6" width="26.8" height="12" rx="7.5" fill={`url(#${id}h)`} />{/* brillo superior */}
    <g transform="translate(4 4)" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <g transform="translate(0 .9)" stroke="#000" opacity=".22">{glyph}</g>{/* sombra del símbolo */}
      <g fill="#fff" fillOpacity=".18">{glyph}</g>
    </g>
  </svg>;
}
