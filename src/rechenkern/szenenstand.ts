// Datenform für die Himmelsszene (3D): heliozentrische Orte der inneren sechs Körper, Mond und
// Rahu geozentrisch, alles tropisch in der Ekliptik des Datums. Die Szene ruft das im Zeitraffer
// für jedes Bild auf; deshalb nur die nötigen Bahnen, ohne Tagesbewegung.
import { heliozentrisch, mond, sonne } from "./bahnen.ts";
import { tropischeLaenge } from "./grahas.ts";
import { ayanamsha } from "./tierkreis.ts";
import { schlyterTag } from "./zeit.ts";
import { norm360 } from "./winkel.ts";

export interface SzenenBahnort {
  laenge: number;
  breite: number;
  /** Abstand von der Sonne in AE. */
  abstand: number;
}

export interface Szenenstand {
  planeten: Record<"merkur" | "venus" | "erde" | "mars" | "jupiter" | "saturn", SzenenBahnort>;
  /** Geozentrisch. */
  mond: { laenge: number; breite: number };
  /** Geozentrische Länge des mittleren aufsteigenden Mondknotens. */
  rahu: number;
  /** Lahiri-Ayanamsha: die tropische Länge, bei der der siderische Widder beginnt. */
  ayanamsha: number;
}

const bahnort = ({ laenge, breite, abstand }: SzenenBahnort): SzenenBahnort => ({ laenge, breite, abstand });

export function szenenstand(t: Date): Szenenstand {
  // tropischeLaenge prüft zugleich den gültigen Zeitraum.
  const rahu = tropischeLaenge("Rahu", t);
  const d = schlyterTag(t);
  const s = sonne(d);
  const m = mond(d);
  return {
    planeten: {
      merkur: bahnort(heliozentrisch("Merkur", d)),
      venus: bahnort(heliozentrisch("Venus", d)),
      // Die Erde steht der geozentrischen Sonne genau gegenüber.
      erde: { laenge: norm360(s.laenge + 180), breite: -s.breite, abstand: s.abstand },
      mars: bahnort(heliozentrisch("Mars", d)),
      jupiter: bahnort(heliozentrisch("Jupiter", d)),
      saturn: bahnort(heliozentrisch("Saturn", d)),
    },
    mond: { laenge: m.laenge, breite: m.breite },
    rahu,
    ayanamsha: ayanamsha(t),
  };
}
