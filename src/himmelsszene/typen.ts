// Datenschnittstelle zwischen Rechenkern und Himmelsszene. Die Szene rechnet selbst keine
// Planetenstände: Sie fragt für jeden Zeitpunkt einen Himmelsstand ab und stellt ihn dar.

export const PLANETEN = ["merkur", "venus", "erde", "mars", "jupiter", "saturn"] as const;

export type PlanetId = (typeof PLANETEN)[number];

// Alle neun Grahas sind hervorhebbar. Rahu und Ketu sind die Mondknoten, also Punkte auf der
// Mondbahn und keine Körper.
export type KoerperId = "sonne" | "mond" | "rahu" | "ketu" | PlanetId;

export interface Bahnort {
  /** Heliozentrische ekliptikale Länge in Grad, 0 bis 360, gezählt ab dem Frühlingspunkt. */
  laenge: number;
  /** Heliozentrische ekliptikale Breite in Grad, nördlich positiv. */
  breite: number;
  /** Abstand von der Sonne in Astronomischen Einheiten. */
  abstand: number;
}

export interface Himmelsstand {
  planeten: Record<PlanetId, Bahnort>;
  /** Geozentrische ekliptikale Länge und Breite des Mondes in Grad. */
  mond: { laenge: number; breite: number };
  /** Geozentrische ekliptikale Länge des aufsteigenden Mondknotens in Grad. Ketu liegt gegenüber. */
  rahu: number;
  /** Ayanamsha in Grad: Bei dieser tropischen Länge beginnt der siderische Tierkreis mit dem Widder. */
  ayanamsha: number;
}

// Wird im Zeitraffer bei jedem Bild aufgerufen und muss deshalb ohne Wartezeit antworten.
export type Standgeber = (zeitpunkt: Date) => Himmelsstand;
