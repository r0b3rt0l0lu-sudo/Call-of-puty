/** Logo de Ritmia: cuatro cintas onduladas, del blanco al azul, con canto. */
const TONES = [["#FFFFFF", "#8FA8FF"], ["#C9D6FF", "#6484FF"], ["#93ABFF", "#3A61FF"], ["#5F81FF", "#1F48F0"]];
const Y = [100, 148, 196, 244];
const wave = (y: number) => `M30 ${y} C 80 ${y - 46}, 120 ${y + 46}, 170 ${y} S 250 ${y - 46}, 290 ${y}`;
export default function Logo3D({ size = 150 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 320 340" fill="none" strokeLinecap="round" aria-hidden focusable="false">
    {TONES.map(([cara, canto], i) => <g key={i} strokeWidth="28">{[12, 8, 4].map((d) => <path key={d} d={wave(Y[i] + d)} stroke={canto} />)}<path d={wave(Y[i])} stroke={cara} /></g>)}
  </svg>;
}
