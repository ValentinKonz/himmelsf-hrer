// Beispieldaten für Vorschau und Entwicklung, bis der Rechenkern angeschlossen ist. Mittlere
// Bahnelemente mit gleichmäßiger Änderung: auf etwa ein Zehntel Grad genau für die Planeten und
// auf etwa zwei Grad für den Mond. Für die Darstellung reicht das, für Deutungen nicht.

import type { Bahnort, PlanetId, Standgeber } from "./typen.ts";

const GRAD = Math.PI / 180;
const J2000 = Date.UTC(2000, 0, 1, 12);
const TAG = 86_400_000;

// Je Planet: große Halbachse (AE), Exzentrizität, Neigung, mittlere Länge, Länge des Perihels,
// Länge des aufsteigenden Knotens (Grad) zur Epoche J2000, darunter die Änderung je Jahrhundert.
// Für die Erde steht der Schwerpunkt von Erde und Mond.
const ELEMENTE: Record<PlanetId, [epoche: number[], jeJahrhundert: number[]]> = {
  merkur: [
    [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593],
    [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
  ],
  venus: [
    [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255],
    [0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418],
  ],
  erde: [
    [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0],
    [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
  ],
  mars: [
    [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891],
    [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
  ],
  jupiter: [
    [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909],
    [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
  ],
  saturn: [
    [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448],
    [-0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
  ],
};

const normiert = (grad: number) => ((grad % 360) + 360) % 360;

function bahnort(planet: PlanetId, jahrhunderte: number): Bahnort {
  const [epoche, rate] = ELEMENTE[planet];
  const [a, e, neigung, mittlereLaenge, perihel, knoten] = epoche.map((wert, i) => wert + rate[i] * jahrhunderte);
  const mittlereAnomalie = normiert(mittlereLaenge - perihel) * GRAD;
  // Kepler-Gleichung nach Newton; bei Exzentrizitäten bis 0,21 genügen wenige Schritte.
  let exzentrische = mittlereAnomalie;
  for (let schritt = 0; schritt < 8; schritt += 1) {
    exzentrische -= (exzentrische - e * Math.sin(exzentrische) - mittlereAnomalie) / (1 - e * Math.cos(exzentrische));
  }
  const xBahn = a * (Math.cos(exzentrische) - e);
  const yBahn = a * Math.sqrt(1 - e * e) * Math.sin(exzentrische);
  const abstand = Math.hypot(xBahn, yBahn);
  // Winkel in der Bahnebene ab dem aufsteigenden Knoten.
  const u = Math.atan2(yBahn, xBahn) + (perihel - knoten) * GRAD;
  const i = neigung * GRAD;
  const laenge = Math.atan2(Math.sin(u) * Math.cos(i), Math.cos(u)) / GRAD + knoten;
  const breite = Math.asin(Math.sin(u) * Math.sin(i)) / GRAD;
  return { laenge: normiert(laenge), breite, abstand };
}

export const beispielstand: Standgeber = (zeitpunkt) => {
  const tage = (zeitpunkt.getTime() - J2000) / TAG;
  const jahrhunderte = tage / 36525;
  const anomalie = (134.963 + 13.064993 * tage) * GRAD;
  const breitenargument = (93.272 + 13.22935 * tage) * GRAD;
  return {
    planeten: {
      merkur: bahnort("merkur", jahrhunderte),
      venus: bahnort("venus", jahrhunderte),
      erde: bahnort("erde", jahrhunderte),
      mars: bahnort("mars", jahrhunderte),
      jupiter: bahnort("jupiter", jahrhunderte),
      saturn: bahnort("saturn", jahrhunderte),
    },
    mond: {
      laenge: normiert(218.316 + 13.176396 * tage + 6.289 * Math.sin(anomalie)),
      breite: 5.128 * Math.sin(breitenargument),
    },
    rahu: normiert(125.04452 - 1934.136261 * jahrhunderte),
    // Lahiri: 23 Grad 51 Minuten zur Epoche J2000, dazu die Präzession.
    ayanamsha: 23.853 + 1.3969 * jahrhunderte,
  };
};
