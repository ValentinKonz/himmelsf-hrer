// Vimshottari Dasha (Wissensbasis 13, Abschnitt 9, dort als Grundwissen markiert): 120-Jahre-Zyklus,
// Startperiode vom Herrscher des Geburts-Nakshatras, Rest nach dem noch offenen Anteil des Nakshatras.
// Ein Dasha-Jahr hat hier 365,25 Tage; andere Schulen rechnen mit 360 oder 365,2422 Tagen.
import { NAKSHATRA_BREITE, NAKSHATRA_HERRSCHER, nakshatraVon, type Graha } from "./tierkreis.ts";
import { norm360 } from "./winkel.ts";

const JAHRE: Record<Graha, number> = {
  Ketu: 7, Venus: 20, Sonne: 6, Mond: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Merkur: 17,
};
const ZYKLUS = 120;
const MS_PRO_JAHR = 365.25 * 86_400_000;

export interface Periode {
  herrscher: Graha;
  jahre: number;
  von: Date;
  bis: Date;
}

export interface Mahadasha extends Periode {
  /** Antardashas, beginnend mit dem eigenen Herrscher. */
  unterperioden: Periode[];
}

function folgeAb(start: Graha): Graha[] {
  const i = NAKSHATRA_HERRSCHER.indexOf(start);
  return [...NAKSHATRA_HERRSCHER.slice(i), ...NAKSHATRA_HERRSCHER.slice(0, i)];
}

/**
 * Die neun Mahadashas eines vollen Zyklus. Die erste beginnt rechnerisch vor der Geburt; ab der
 * Geburt läuft nur ihr Rest.
 */
export function vimshottari(mondLaengeSiderisch: number, geburt: Date): Mahadasha[] {
  if (!Number.isFinite(mondLaengeSiderisch) || !Number.isFinite(geburt.getTime())) {
    throw new RangeError("Mondlänge und Geburtszeitpunkt müssen gültige Zahlen sein");
  }
  const l = norm360(mondLaengeSiderisch);
  const start = NAKSHATRA_HERRSCHER[(nakshatraVon(l) - 1) % 9];
  const verstrichen = (l % NAKSHATRA_BREITE) / NAKSHATRA_BREITE;
  let beginn = geburt.getTime() - verstrichen * JAHRE[start] * MS_PRO_JAHR;
  return folgeAb(start).map((herrscher) => {
    const jahre = JAHRE[herrscher];
    const von = beginn;
    let unterBeginn = von;
    const unterperioden = folgeAb(herrscher).map((u) => {
      const uJahre = (jahre * JAHRE[u]) / ZYKLUS;
      const p = { herrscher: u, jahre: uJahre, von: new Date(unterBeginn), bis: new Date(unterBeginn + uJahre * MS_PRO_JAHR) };
      unterBeginn += uJahre * MS_PRO_JAHR;
      return p;
    });
    beginn += jahre * MS_PRO_JAHR;
    // Die letzte Unterperiode endet exakt mit der Hauptperiode, ohne Rundungsrest.
    unterperioden[unterperioden.length - 1].bis = new Date(beginn);
    return { herrscher, jahre, von: new Date(von), bis: new Date(beginn), unterperioden };
  });
}

/** Laufende Haupt- und Unterperiode zu einem Zeitpunkt. */
export function dashaZu(perioden: Mahadasha[], t: Date): { periode: Mahadasha; unterperiode: Periode } {
  const ms = t.getTime();
  const enthaelt = (p: Periode) => p.von.getTime() <= ms && ms < p.bis.getTime();
  const periode = perioden.find(enthaelt);
  if (!periode) throw new RangeError("Zeitpunkt außerhalb des Dasha-Zyklus");
  const unterperiode = periode.unterperioden.find(enthaelt);
  if (!unterperiode) throw new RangeError("Keine Unterperiode gefunden");
  return { periode, unterperiode };
}
