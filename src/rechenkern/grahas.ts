// Geozentrische Stände der Grahas und der westlichen Ergänzungsplaneten.
import { geozentrisch, mond, sonne } from "./bahnen.ts";
import { GRAHAS, ayanamsha, nakshatraVon, zeichenVon, type Graha } from "./tierkreis.ts";
import { jahrhunderteSeitJ2000, schlyterTag } from "./zeit.ts";
import { norm180, norm360 } from "./winkel.ts";

/** Uranus, Neptun und Pluto gehören nicht zur klassischen indischen Astrologie (Wissensbasis 13). */
export type Westlich = "Uranus" | "Neptun" | "Pluto";
export type Koerper = Graha | Westlich;

export const WESTLICHE: readonly Westlich[] = ["Uranus", "Neptun", "Pluto"];

// Gültigkeit der Verfahren: Schlyters Pluto etwa 1800 bis 2100 (Wissensbasis 14, Fehlerquelle 6).
const GUELTIG_VON = Date.UTC(1800, 0, 1);
const GUELTIG_BIS = Date.UTC(2100, 11, 31);

function pruefeZeitraum(t: Date): void {
  const ms = t.getTime();
  if (!(ms >= GUELTIG_VON && ms <= GUELTIG_BIS)) {
    throw new RangeError(`Zeitpunkt außerhalb des gültigen Bereichs 1800 bis 2100: ${t.toISOString()}`);
  }
}

/** Mittlerer aufsteigender Mondknoten nach Meeus, tropisch. */
function mittlererKnoten(t: Date): number {
  const T = jahrhunderteSeitJ2000(t);
  return norm360(125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000);
}

/** Geozentrische tropische Länge (Äquinoktium des Datums) in Grad. */
export function tropischeLaenge(k: Koerper, t: Date): number {
  pruefeZeitraum(t);
  const d = schlyterTag(t);
  switch (k) {
    case "Sonne": return sonne(d).laenge;
    case "Mond": return mond(d).laenge;
    case "Rahu": return mittlererKnoten(t);
    case "Ketu": return norm360(mittlererKnoten(t) + 180);
    default: return geozentrisch(k, d).laenge;
  }
}

export function siderischeLaenge(k: Koerper, t: Date): number {
  return norm360(tropischeLaenge(k, t) - ayanamsha(t));
}

export interface Stand {
  koerper: Koerper;
  laengeTropisch: number;
  laengeSiderisch: number;
  /** 1 (Widder) bis 12 (Fische), siderisch. */
  zeichen: number;
  gradImZeichen: number;
  /** 1 bis 27. */
  nakshatra: number;
  /** Tagesbewegung in Grad, siderisch. */
  tempo: number;
  rueckläufig: boolean;
}

const HALBER_TAG = 43_200_000;

export function stand(k: Koerper, t: Date): Stand {
  const laengeTropisch = tropischeLaenge(k, t);
  const laengeSiderisch = norm360(laengeTropisch - ayanamsha(t));
  // Mittlere Differenz über einen Tag um t; Sonne und Mond werden so nie, Rahu und Ketu immer rückläufig.
  const tempo = norm180(
    siderischeLaenge(k, new Date(t.getTime() + HALBER_TAG)) - siderischeLaenge(k, new Date(t.getTime() - HALBER_TAG)),
  );
  return {
    koerper: k, laengeTropisch, laengeSiderisch,
    zeichen: zeichenVon(laengeSiderisch), gradImZeichen: laengeSiderisch % 30,
    nakshatra: nakshatraVon(laengeSiderisch), tempo, rueckläufig: tempo < 0,
  };
}

export interface Himmel {
  zeitpunkt: Date;
  ayanamsha: number;
  grahas: Record<Graha, Stand>;
  /** Nur auf Wunsch, als westliche Ergänzung gekennzeichnet. */
  westliche?: Record<Westlich, Stand>;
}

export function himmel(t: Date, optionen: { westliche?: boolean } = {}): Himmel {
  const grahas = Object.fromEntries(GRAHAS.map((g) => [g, stand(g, t)])) as Record<Graha, Stand>;
  const ergebnis: Himmel = { zeitpunkt: t, ayanamsha: ayanamsha(t), grahas };
  if (optionen.westliche) {
    ergebnis.westliche = Object.fromEntries(WESTLICHE.map((w) => [w, stand(w, t)])) as Record<Westlich, Stand>;
  }
  return ergebnis;
}
