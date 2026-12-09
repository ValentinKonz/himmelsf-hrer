// Suche nach Zeichenwechseln und Stationen: grobes Raster, dann Intervallhalbierung.
import { siderischeLaenge, stand, type Koerper } from "./grahas.ts";
import { zeichenVon } from "./tierkreis.ts";

const STUNDE = 3_600_000;
const GENAUIGKEIT_MS = 1_000;

// Rasterweiten nach Wissensbasis 14, Abschnitt 4. Merkur, Venus und Mars mit 6 h, weil sie bei
// Stationen kurz hin und zurück über eine Grenze laufen können.
const RASTER: Record<Koerper, number> = {
  Mond: 1 * STUNDE, Sonne: 6 * STUNDE, Merkur: 6 * STUNDE, Venus: 6 * STUNDE, Mars: 6 * STUNDE,
  Jupiter: 24 * STUNDE, Saturn: 24 * STUNDE, Uranus: 24 * STUNDE, Neptun: 24 * STUNDE, Pluto: 24 * STUNDE,
  Rahu: 24 * STUNDE, Ketu: 24 * STUNDE,
};

export interface Wechsel<T> {
  zeitpunkt: Date;
  vorher: T;
  nachher: T;
}

/**
 * Alle Zeitpunkte in [von, bis), an denen sich eine ganzzahlige Eigenschaft ändert. Das Raster muss
 * feiner sein als der kürzeste Abschnitt, sonst werden Hin- und Rückwechsel übersehen.
 */
export function findeWechsel<T>(
  eigenschaft: (t: Date) => T, von: Date, bis: Date, raster: number,
): Wechsel<T>[] {
  if (!(bis.getTime() > von.getTime())) throw new RangeError("bis muss nach von liegen");
  const ergebnis: Wechsel<T>[] = [];
  let a = von.getTime();
  let wertA = eigenschaft(von);
  while (a < bis.getTime()) {
    const b = Math.min(a + raster, bis.getTime());
    const wertB = eigenschaft(new Date(b));
    if (wertB !== wertA) {
      let lo = a;
      let hi = b;
      while (hi - lo > GENAUIGKEIT_MS) {
        const mitte = Math.floor((lo + hi) / 2);
        if (eigenschaft(new Date(mitte)) === wertA) lo = mitte; else hi = mitte;
      }
      ergebnis.push({ zeitpunkt: new Date(hi), vorher: wertA, nachher: wertB });
    }
    a = b;
    wertA = wertB;
  }
  return ergebnis;
}

/** Eintritte eines Körpers in ein neues siderisches Zeichen (1 bis 12), auch rückläufige. */
export function zeichenwechsel(k: Koerper, von: Date, bis: Date): Wechsel<number>[] {
  return findeWechsel((t) => zeichenVon(siderischeLaenge(k, t)), von, bis, RASTER[k]);
}

export interface Station {
  zeitpunkt: Date;
  richtung: "rückläufig" | "direkt";
}

/** Zeitpunkte, an denen ein Planet still steht und die Richtung wechselt. */
export function stationen(k: Koerper, von: Date, bis: Date): Station[] {
  return findeWechsel((t) => stand(k, t).rueckläufig, von, bis, 24 * STUNDE).map((w) => ({
    zeitpunkt: w.zeitpunkt,
    richtung: w.nachher ? "rückläufig" : "direkt",
  }));
}
