import Link from "next/link";
import Icon3D from "./Icon3D";
const Chev = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ color: "var(--on-var)" }}><path d="m9 5 7 7-7 7" /></svg>;
/** Pantalla «Más» del diseño: tarjeta de perfil, «Tu ritmo» y «Ajustes». links: [ruta, icono, texto]. */
export default function MasList({ links, profile }: { links: string[][]; profile: string }) {
  const set = links.filter(([h]) => h === "/ajustes" || h === "/plan"), rest = links.filter(([h]) => h !== "/ajustes" && h !== "/plan");
  const row = ([h, i, l]: string[]) => <Link key={h} className="li pad" href={h} style={{ textDecoration: "none", color: "inherit" }}><Icon3D name={i} size={36} /><span className="ti" style={{ flex: 1, fontWeight: 500 }}>{l}</span><Chev /></Link>;
  return <main><h1 className="hl" style={{ padding: "8px 0 12px" }}>Más</h1>
    <Link className="panel mas-p" href="/ajustes"><span className="mas-av" aria-hidden>TÚ</span><span style={{ flex: 1 }}><span className="ti" style={{ display: "block" }}>Tu perfil</span><span className="lb">{profile}</span></span><Chev /></Link>
    <p className="lb" style={{ margin: "22px 4px 8px" }}>Tu ritmo</p><div className="group">{rest.map(row)}</div>
    <p className="lb" style={{ margin: "22px 4px 8px" }}>Ajustes</p><div className="group">{set.map(row)}</div></main>;
}
