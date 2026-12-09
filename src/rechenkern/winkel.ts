// Winkelhilfen. Alle Winkel im Rechenkern sind Grad; Bogenmaß nur innerhalb dieser Funktionen.
const RAD = Math.PI / 180;

export const sinG = (grad: number): number => Math.sin(grad * RAD);
export const cosG = (grad: number): number => Math.cos(grad * RAD);
export const atan2G = (y: number, x: number): number => Math.atan2(y, x) / RAD;

/** Auf 0 ≤ x < 360 bringen. */
export function norm360(x: number): number {
  const r = x % 360;
  const n = r < 0 ? r + 360 : r;
  // Ein winziger negativer Rest ergibt durch Rundung genau 360; das wäre Zeichen 13.
  return n >= 360 ? 0 : n;
}

/** Auf −180 ≤ x < 180 bringen, etwa für Tagesbewegungen über die 0°-Grenze. */
export function norm180(x: number): number {
  return norm360(x + 180) - 180;
}
