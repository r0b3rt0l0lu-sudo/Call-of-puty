/** Logo de Ritmia (cuatro cintas onduladas) en azules claros con volumen: capas apiladas hacia abajo dan el canto, la capa de arriba la luz. */
const TONES = [["#E8FAFF", "#B7E6FA"], ["#BDEBFF", "#7CCBF0"], ["#8FDCFF", "#4DB2E6"], ["#63C8FA", "#2E8FCB"]];
const Y = [120, 168, 216, 264];
const wave = (y: number) => `M30 ${y} C 80 ${y - 46}, 120 ${y + 46}, 170 ${y} S 250 ${y - 46}, 290 ${y}`;
export default function Logo3D({ size = 150, float = true }: { size?: number; float?: boolean }) {
  return <svg className={"logo3d" + (float ? " fl" : "")} width={size} height={size} viewBox="0 0 320 340" aria-hidden focusable="false" style={{ overflow: "visible" }}>
    <defs>{TONES.map(([a, b], i) => <linearGradient key={i} id={`lg${i}`} x1="0" x2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>)}</defs>
    <ellipse cx="160" cy="318" rx="104" ry="12" fill="#00182A" opacity=".35" />
    {TONES.map(([, b], i) => <g key={i} fill="none" strokeLinecap="round">
      {[14, 11, 8, 5, 2].map((d, j) => <path key={d} d={wave(Y[i] + d)} stroke={j % 2 ? "#0F5E94" : "#0B4E80"} strokeWidth="26" opacity={0.55 + j * 0.05} />)}
      <path d={wave(Y[i])} stroke={`url(#lg${i})`} strokeWidth="26" />
      <path d={wave(Y[i] - 7)} stroke="#fff" strokeWidth="4" opacity=".7" />
    </g>)}
  </svg>;
}
