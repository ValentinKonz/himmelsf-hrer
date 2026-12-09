// Abbildung vom Himmelsstand in den Raum der Szene. Die Ekliptik ist die x-z-Ebene, der
// Nordpol der Ekliptik zeigt nach +y, der Frühlingspunkt nach +x.

import type { Bahnort } from "./typen.ts";

export type Vektor = [x: number, y: number, z: number];

const GRAD = Math.PI / 180;

// Mit wahren Abständen wären die inneren Planeten neben Saturn nicht zu sehen. Die Wurzel
// staucht nur den Abstand, Länge und Breite bleiben unverändert.
export function szenenabstand(astronomischeEinheiten: number): number {
  return 10 * Math.sqrt(astronomischeEinheiten);
}

export function szenenort(laenge: number, breite: number, radius: number): Vektor {
  const l = laenge * GRAD;
  const b = breite * GRAD;
  return [radius * Math.cos(b) * Math.cos(l), radius * Math.sin(b), -radius * Math.cos(b) * Math.sin(l)];
}

// Der Mond stünde bei gleicher Stauchung in der Erdkugel. Seine Bahn bekommt einen festen Radius.
export const MONDBAHN_RADIUS = 1.5;

const MONDBAHN_NEIGUNG = 5.145 * GRAD;

/** Punkt der Mondbahn relativ zur Erde, `winkel` in Grad ab dem aufsteigenden Knoten. */
export function mondbahnpunkt(rahu: number, winkel: number): Vektor {
  const u = winkel * GRAD;
  const inDerBahn: Vektor = [Math.cos(u), Math.sin(u) * Math.cos(MONDBAHN_NEIGUNG), Math.sin(u) * Math.sin(MONDBAHN_NEIGUNG)];
  const k = rahu * GRAD;
  const x = inDerBahn[0] * Math.cos(k) - inDerBahn[1] * Math.sin(k);
  const y = inDerBahn[0] * Math.sin(k) + inDerBahn[1] * Math.cos(k);
  return [MONDBAHN_RADIUS * x, MONDBAHN_RADIUS * inDerBahn[2], -MONDBAHN_RADIUS * y];
}

const normiert = (grad: number) => ((grad % 360) + 360) % 360;

/**
 * Ekliptikale Länge, unter der ein Planet von der Erde aus steht, in Grad. Gerechnet wird mit
 * den wahren Abständen: Die gestauchte Übersicht zeigt diese Richtung nicht.
 */
export function geozentrischeLaenge(planet: Bahnort, erde: Bahnort): number {
  const [px, , pz] = szenenort(planet.laenge, planet.breite, planet.abstand);
  const [ex, , ez] = szenenort(erde.laenge, erde.breite, erde.abstand);
  return normiert(Math.atan2(-(pz - ez), px - ex) / GRAD);
}

/** Länge auf dem kurzen Weg von `von` nach `nach`, `anteil` zwischen 0 und 1. */
export function zwischenlaenge(von: number, nach: number, anteil: number): number {
  const weg = ((nach - von + 540) % 360) - 180;
  return normiert(von + weg * anteil);
}

// Der Tierkreisring liegt um die Erde, außerhalb der Mondbahn.
export const TIERKREIS_INNEN = 2.3;
export const TIERKREIS_AUSSEN = 2.75;
