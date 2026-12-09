// Aszendent (Lagna). Formel der sphärischen Astronomie aus der Wissensbasis (Datei 14, Abschnitt 5);
// die Tests prüfen sie mit einer unabhängigen Horizontrechnung.
import { schiefe } from "./bahnen.ts";
import { ayanamsha, nakshatraVon, zeichenVon } from "./tierkreis.ts";
import { julianischesDatum, jahrhunderteSeitJ2000, schlyterTag } from "./zeit.ts";
import { atan2G, cosG, norm360, sinG } from "./winkel.ts";

export interface Ort {
  /** Geografische Breite in Grad, Nord positiv. */
  breite: number;
  /** Geografische Länge in Grad, Ost positiv. */
  laenge: number;
}

// Innerhalb der Polarkreise kann die Ekliptik mit dem Horizont zusammenfallen; dort ist der
// Aszendent nicht eindeutig.
const GRENZBREITE = 66;

/** Mittlere Sternzeit Greenwich in Grad (IAU 1982, Meeus Formel 12.4). */
export function sternzeitGreenwich(t: Date): number {
  const T = jahrhunderteSeitJ2000(t);
  return norm360(280.46061837 + 360.98564736629 * (julianischesDatum(t) - 2451545.0)
    + 0.000387933 * T * T - (T * T * T) / 38710000);
}

export function schiefeDerEkliptik(t: Date): number {
  return schiefe(schlyterTag(t));
}

function pruefeOrt(o: Ort): void {
  if (!(Math.abs(o.breite) <= GRENZBREITE)) {
    throw new RangeError(`Aszendent nur zwischen ${GRENZBREITE}° Süd und Nord, nicht bei Breite ${o.breite}`);
  }
  if (!(Math.abs(o.laenge) <= 180)) throw new RangeError(`Ungültige geografische Länge ${o.laenge}`);
}

/** Tropischer Aszendent in Grad. */
export function aszendentTropisch(t: Date, breite: number, laenge: number): number {
  pruefeOrt({ breite, laenge });
  const theta = sternzeitGreenwich(t) + laenge;
  const eps = schiefeDerEkliptik(t);
  const tanPhi = sinG(breite) / cosG(breite);
  return norm360(atan2G(cosG(theta), -(sinG(theta) * cosG(eps) + tanPhi * sinG(eps))));
}

export interface Lagna {
  laengeTropisch: number;
  laengeSiderisch: number;
  zeichen: number;
  gradImZeichen: number;
  nakshatra: number;
}

export function lagna(t: Date, ort: Ort): Lagna {
  const laengeTropisch = aszendentTropisch(t, ort.breite, ort.laenge);
  const laengeSiderisch = norm360(laengeTropisch - ayanamsha(t));
  return {
    laengeTropisch, laengeSiderisch, zeichen: zeichenVon(laengeSiderisch),
    gradImZeichen: laengeSiderisch % 30, nakshatra: nakshatraVon(laengeSiderisch),
  };
}
