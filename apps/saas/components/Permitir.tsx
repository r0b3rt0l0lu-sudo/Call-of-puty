/** Fila entera que se pulsa para dar o retirar un permiso. */
export const Permitir = ({ on, onChange, t, s }: { on: boolean; onChange: (v: boolean) => void; t: string; s: string }) => <button type="button" className="ar" role="switch" aria-checked={on} onClick={() => onChange(!on)}>
  <span className="ar-t"><b>{t}</b><span className="lb">{s}</span></span><span className={"sw" + (on ? " on" : "")} style={{ ["--p" as string]: on ? 1 : 0 }} aria-hidden><i /></span></button>;
