// Darstellungsdaten der Körper. Die Größen sind gestaucht wie die Abstände: Die Reihenfolge
// stimmt, das Verhältnis nicht.

import type { KoerperId, PlanetId } from "./typen.ts";

export interface Planetenbild {
  radius: number;
  /** Farbe, solange die Textur noch lädt, und Grundton der erzeugten Oberflächen. */
  farbe: number;
  /** Dateiname unter dem Texturpfad. Ohne Datei wird die Oberfläche im Browser erzeugt. */
  textur: string | null;
  /** Siderische Umlaufzeit in Tagen, für die Bahnlinie. */
  umlauf: number;
  /** Richtung des Nordpols als ekliptikale Länge und Breite in Grad. */
  pol: [laenge: number, breite: number];
  /** Sekunden für eine sichtbare Drehung; negativ dreht rückläufig. */
  drehung: number;
}

export const PLANETENBILDER: Record<PlanetId, Planetenbild> = {
  merkur: { radius: 0.38, farbe: 0x8f8a84, textur: null, umlauf: 87.969, pol: [0, 90], drehung: 240 },
  venus: { radius: 0.62, farbe: 0xc98f4e, textur: "venus.jpg", umlauf: 224.701, pol: [0, 90], drehung: -300 },
  erde: { radius: 0.65, farbe: 0x3d5f8f, textur: "erde.jpg", umlauf: 365.256, pol: [90, 66.56], drehung: 60 },
  mars: { radius: 0.48, farbe: 0xb5764a, textur: "mars.jpg", umlauf: 686.98, pol: [352.9, 63.3], drehung: 62 },
  jupiter: { radius: 1.55, farbe: 0xb89b72, textur: "jupiter.jpg", umlauf: 4332.59, pol: [247.8, 87.8], drehung: 34 },
  saturn: { radius: 1.3, farbe: 0xd9c48a, textur: "saturn.jpg", umlauf: 10759.22, pol: [79.5, 61.9], drehung: 38 },
};

export const SONNE_RADIUS = 2.3;
export const MOND_RADIUS = 0.18;
export const MOND_FARBE = 0x9a9893;

export const NAMEN: Record<KoerperId, string> = {
  sonne: "Sonne",
  mond: "Mond",
  merkur: "Merkur",
  venus: "Venus",
  erde: "Erde",
  mars: "Mars",
  jupiter: "Jupiter",
  saturn: "Saturn",
  rahu: "Rahu",
  ketu: "Ketu",
};
