/** Cuánto se inclina la superficie del agua en la pantalla (dy/dx) con el móvil en esa postura. `giro`: ángulo de la pantalla (0 vertical, 90 apaisada). */
export function pendiente(beta: number, gamma: number, giro = 0) {
  const r = Math.PI / 180, b = beta * r, g = gamma * r, a = giro * r, x = Math.cos(b) * Math.sin(g), y = -Math.sin(b); // hacia dónde cae el agua, en los ejes del móvil
  const gx = x * Math.cos(a) - y * Math.sin(a), gy = x * Math.sin(a) + y * Math.cos(a);
  return Math.max(-0.9, Math.min(0.9, gx / Math.max(0.5, Math.abs(gy)))); // casi tumbado, cualquier temblor sería media vuelta: de ahí el 0,5
}
type Pide = { requestPermission?: () => Promise<string> };
/** iPhone y iPad solo dan el movimiento si la persona lo permite tocando un botón. */
export const pidePermiso = () => typeof DeviceOrientationEvent !== "undefined" && !!(DeviceOrientationEvent as Pide).requestPermission;
export const permiso = async () => (await (DeviceOrientationEvent as Pide).requestPermission!()) === "granted";
/** Avisa de la inclinación y de las sacudidas del móvil. Devuelve cómo dejar de escuchar. */
export function escucha(inclina: (p: number) => void, sacude: (v: number) => void) {
  const o = (e: DeviceOrientationEvent) => e.beta != null && e.gamma != null && inclina(pendiente(e.beta, e.gamma, screen.orientation?.angle ?? 0));
  const m = (e: DeviceMotionEvent) => { const x = e.acceleration?.x ?? 0; if (Math.abs(x) > 1.2) sacude(x); };
  addEventListener("deviceorientation", o); addEventListener("devicemotion", m);
  return () => { removeEventListener("deviceorientation", o); removeEventListener("devicemotion", m); };
}
