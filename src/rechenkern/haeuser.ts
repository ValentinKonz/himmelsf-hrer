// Ganzzeichenhäuser: Das Ausgangszeichen (Mondzeichen oder Lagna) ist das 1. Haus.
import type { Stand } from "./grahas.ts";
import { pruefeZeichen, type Graha } from "./tierkreis.ts";

export function hausVom(ausgangszeichen: number, zeichen: number): number {
  pruefeZeichen(ausgangszeichen);
  pruefeZeichen(zeichen);
  return ((zeichen - ausgangszeichen + 12) % 12) + 1;
}

export function haeuser(ausgangszeichen: number, grahas: Record<Graha, Stand>): Record<Graha, number> {
  return Object.fromEntries(
    Object.entries(grahas).map(([g, s]) => [g, hausVom(ausgangszeichen, s.zeichen)]),
  ) as Record<Graha, number>;
}
