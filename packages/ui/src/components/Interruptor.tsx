/** Interruptor. role="switch", teclado y lector de pantalla incluidos. */
export default function Interruptor({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} className={"sw" + (on ? " on" : "")} style={{ ["--p" as string]: on ? 1 : 0 }} onClick={() => onChange(!on)}><i /></button>;
}
