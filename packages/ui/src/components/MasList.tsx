import Link from "next/link";
import Objeto3D from "./Objeto3D";
/** Pantalla «Más»: tablero de secciones con los mismos objetos que los hábitos. links: [ruta, objeto, texto]. */
export default function MasList({ links }: { links: string[][] }) {
  return <main><h1 className="hl">Más</h1>
    <div className="mas">{links.map(([h, o, l]) => <Link key={h} className="hcell" href={h}><Objeto3D kind={o} level={0.55} size={92} />{l}</Link>)}</div></main>;
}
