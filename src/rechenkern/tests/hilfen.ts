// Gemeinsame Prüfhilfen der Rechenkern-Tests.
import assert from "node:assert/strict";

/** Kleinster Winkelabstand zweier Längen in Grad, über die 0°/360°-Grenze hinweg. */
export function winkelabstand(a: number, b: number): number {
  const d = Math.abs((((a - b) % 360) + 540) % 360 - 180);
  return d;
}

export function winkelNahe(ist: number, soll: number, toleranz: number, was: string): void {
  const d = winkelabstand(ist, soll);
  assert.ok(d <= toleranz, `${was}: ${ist.toFixed(4)}° statt ${soll}° (Abstand ${d.toFixed(4)}°, erlaubt ${toleranz}°)`);
}

export function zeitNahe(ist: Date, soll: string, toleranzMinuten: number, was: string): void {
  const d = Math.abs(ist.getTime() - Date.parse(soll)) / 60000;
  assert.ok(d <= toleranzMinuten, `${was}: ${ist.toISOString()} statt ${soll} (Abstand ${d.toFixed(1)} min, erlaubt ${toleranzMinuten} min)`);
}

export const utc = (iso: string): Date => new Date(iso);
