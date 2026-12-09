// Panchanga des Tages: Tithi, Nakshatra, Vara und Yoga (Wissensbasis 13, Abschnitt 8, und 14,
// Abschnitt 4). Karana fehlt, weil die Zuordnung der Namen nicht recherchiert ist.
//
// Gerechnet wird für den übergebenen Zeitpunkt. Die Tradition lässt den Tag mit dem
// Sonnenaufgang beginnen; Bezugsort und Tagesbeginn sind noch nicht entschieden, darum wählt der
// Aufrufer den Zeitpunkt (Architektur: 6 Uhr Ortszeit Berlin für den Mondkalender).
import { siderischeLaenge } from "./grahas.ts";
import { NAKSHATRAS, NAKSHATRA_BREITE, nakshatraVon, type Graha } from "./tierkreis.ts";
import { STANDARD_ZEITZONE, ortszeitVon } from "./zeit.ts";
import { norm360 } from "./winkel.ts";

const VARA: readonly { name: string; herrscher: Graha }[] = [
  { name: "Sonntag", herrscher: "Sonne" }, { name: "Montag", herrscher: "Mond" },
  { name: "Dienstag", herrscher: "Mars" }, { name: "Mittwoch", herrscher: "Merkur" },
  { name: "Donnerstag", herrscher: "Jupiter" }, { name: "Freitag", herrscher: "Venus" },
  { name: "Samstag", herrscher: "Saturn" },
];

export interface Panchanga {
  zeitpunkt: Date;
  zeitzone: string;
  /** 1 bis 30; 1 bis 15 zunehmend, 16 bis 30 abnehmend. */
  tithi: { nr: number; haelfte: "zunehmend" | "abnehmend"; nrInHaelfte: number };
  nakshatra: { nr: number; name: string; herrscher: Graha };
  /** Wochentag in der Zeitzone, 0 = Sonntag. */
  vara: { wochentag: number; name: string; herrscher: Graha };
  /** 1 bis 27; Namen sind nicht recherchiert. */
  yoga: { nr: number };
}

export function panchanga(t: Date, zeitzone: string = STANDARD_ZEITZONE): Panchanga {
  const sonne = siderischeLaenge("Sonne", t);
  const mond = siderischeLaenge("Mond", t);
  // Die Elongation ist tropisch und siderisch gleich, weil sich das Ayanamsha aufhebt.
  const elongation = norm360(mond - sonne);
  const tithiNr = Math.min(Math.floor(elongation / 12), 29) + 1;
  const zunehmend = tithiNr <= 15;
  const nakshatra = NAKSHATRAS[nakshatraVon(mond) - 1];
  const wochentag = ortszeitVon(t, zeitzone).wochentag;
  return {
    zeitpunkt: t,
    zeitzone,
    tithi: { nr: tithiNr, haelfte: zunehmend ? "zunehmend" : "abnehmend", nrInHaelfte: zunehmend ? tithiNr : tithiNr - 15 },
    nakshatra: { nr: nakshatra.nr, name: nakshatra.name, herrscher: nakshatra.herrscher },
    vara: { wochentag, ...VARA[wochentag] },
    yoga: { nr: Math.min(Math.floor(norm360(sonne + mond) / NAKSHATRA_BREITE), 26) + 1 },
  };
}
