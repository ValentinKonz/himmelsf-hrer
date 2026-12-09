// Heliozentrische Positionen für die 3D-Szene: Sonne im Ursprung, Ekliptik des Datums, AE.
// Die Erde ist der Gegenvektor der geozentrischen Sonne. Der Mond ist zur Erde addiert und steht
// damit maßstabsgetreu dicht an ihr; die Szene wird seinen Abstand für die Darstellung vergrößern.
import { heliozentrisch, mond, sonne, type Ort3D } from "./bahnen.ts";
import { tropischeLaenge } from "./grahas.ts";
import { schlyterTag } from "./zeit.ts";
import { atan2G, norm360 } from "./winkel.ts";

export type Himmelskoerper = "Merkur" | "Venus" | "Erde" | "Mond" | "Mars" | "Jupiter" | "Saturn" | "Uranus" | "Neptun" | "Pluto";

const AE_IN_ERDRADIEN = 23_454.8;

function ort(x: number, y: number, z: number): Ort3D {
  const abstand = Math.hypot(x, y, z);
  return { x, y, z, abstand, laenge: norm360(atan2G(y, x)), breite: atan2G(z, Math.hypot(x, y)) };
}

export function sonnensystem(t: Date): Record<Himmelskoerper, Ort3D> {
  // tropischeLaenge prüft den gültigen Zeitraum, bevor gerechnet wird.
  tropischeLaenge("Sonne", t);
  const d = schlyterTag(t);
  const s = sonne(d);
  const erde = ort(-s.x, -s.y, -s.z);
  const m = mond(d);
  return {
    Merkur: heliozentrisch("Merkur", d),
    Venus: heliozentrisch("Venus", d),
    Erde: erde,
    Mond: ort(erde.x + m.x / AE_IN_ERDRADIEN, erde.y + m.y / AE_IN_ERDRADIEN, erde.z + m.z / AE_IN_ERDRADIEN),
    Mars: heliozentrisch("Mars", d),
    Jupiter: heliozentrisch("Jupiter", d),
    Saturn: heliozentrisch("Saturn", d),
    Uranus: heliozentrisch("Uranus", d),
    Neptun: heliozentrisch("Neptun", d),
    Pluto: heliozentrisch("Pluto", d),
  };
}
