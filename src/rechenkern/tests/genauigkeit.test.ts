// Genauigkeit über den Gültigkeitsbereich, wie sie das README angibt. Erwartungswerte von NASA JPL
// Horizons (DE441, QUANTITIES=31, scheinbare ekliptikale Länge des Datums), je Zeitpunkt der
// Körper, den die Prüfung als ungünstigsten Fall fand. Die Toleranzen sind die Grenzen aus dem
// README, nicht die der Wissensbasis: Saturn überschreitet um 2045 deren 0,03°.
import { describe, it } from "node:test";
import { stand, type Koerper } from "../index.ts";
import { utc, winkelNahe } from "./hilfen.ts";

const FAELLE: [string, Koerper, number, number][] = [
  ["1950-06-15T00:00:00Z", "Mond", 75.9445371, 3 / 60],
  ["2045-03-01T00:00:00Z", "Saturn", 251.4555611, 3 / 60],
  ["2099-12-01T00:00:00Z", "Pluto", 32.7245553, 1.5 / 60],
  ["2099-12-01T00:00:00Z", "Uranus", 18.0065049, 1.5 / 60],
];

describe("Genauigkeit 1900 bis 2099 (NASA JPL Horizons)", () => {
  for (const [zeit, koerper, laenge, toleranz] of FAELLE) {
    it(`${koerper} ${zeit.slice(0, 10)}`, () => {
      winkelNahe(stand(koerper, utc(zeit)).laengeTropisch, laenge, toleranz, koerper);
    });
  }
});
