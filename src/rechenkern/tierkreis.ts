// Tierkreis, Nakshatras und Ayanamsha. Namen und Herrscher nach der Wissensbasis (Datei 13,
// Abschnitte 3 und 7); die Nakshatra-Herrscher sind dort als Grundwissen markiert.
import { julianischesDatum } from "./zeit.ts";
import { norm360 } from "./winkel.ts";

export type Graha = "Sonne" | "Mond" | "Mars" | "Merkur" | "Jupiter" | "Venus" | "Saturn" | "Rahu" | "Ketu";

/** Die neun Grahas der indischen Astrologie, in der Reihenfolge der Wochentagsherrscher plus Knoten. */
export const GRAHAS: readonly Graha[] = ["Sonne", "Mond", "Mars", "Merkur", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];

/** Zeichen 1 (Widder) bis 12 (Fische). */
export const ZEICHEN: readonly { nr: number; name: string; sanskrit: string }[] = [
  ["Widder", "Mesha"], ["Stier", "Vrishabha"], ["Zwillinge", "Mithuna"], ["Krebs", "Karka"],
  ["Löwe", "Simha"], ["Jungfrau", "Kanya"], ["Waage", "Tula"], ["Skorpion", "Vrischika"],
  ["Schütze", "Dhanu"], ["Steinbock", "Makara"], ["Wassermann", "Kumbha"], ["Fische", "Meena"],
].map(([name, sanskrit], i) => ({ nr: i + 1, name, sanskrit }));

const NAKSHATRA_NAMEN = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha",
  "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati",
];

/** Herrscher der Nakshatras; die Folge wiederholt sich dreimal und ist zugleich die Dasha-Folge. */
export const NAKSHATRA_HERRSCHER: readonly Graha[] = ["Ketu", "Venus", "Sonne", "Mond", "Mars", "Rahu", "Jupiter", "Saturn", "Merkur"];

/** Nakshatra 1 (Ashwini) bis 27 (Revati). */
export const NAKSHATRAS: readonly { nr: number; name: string; herrscher: Graha }[] =
  NAKSHATRA_NAMEN.map((name, i) => ({ nr: i + 1, name, herrscher: NAKSHATRA_HERRSCHER[i % 9] }));

export const NAKSHATRA_BREITE = 360 / 27;

/** Zeichen 1 bis 12 einer siderischen Länge. */
export function zeichenVon(laengeSiderisch: number): number {
  return Math.floor(norm360(laengeSiderisch) / 30) + 1;
}

/** Nakshatra 1 bis 27 einer siderischen Länge. */
export function nakshatraVon(laengeSiderisch: number): number {
  // min() fängt Rundung knapp unter 360° ab, bei der die Division 27 ergäbe.
  return Math.min(Math.floor(norm360(laengeSiderisch) / NAKSHATRA_BREITE), 26) + 1;
}

/**
 * Lahiri-Ayanamsha, linear wie in der Wissensbasis (Datei 14): 23,857° zu J2000, 50,29″ pro Jahr.
 * Der Unterschied zur exakten Lahiri-Definition liegt im Bereich von Bogensekunden.
 */
export function ayanamsha(t: Date): number {
  const jahre = (julianischesDatum(t) - 2451545.0) / 365.25;
  return 23.857 + (50.29 / 3600) * jahre;
}

export function pruefeZeichen(zeichen: number): void {
  if (!Number.isInteger(zeichen) || zeichen < 1 || zeichen > 12) {
    throw new RangeError(`Zeichen muss 1 bis 12 sein, nicht ${zeichen}`);
  }
}
