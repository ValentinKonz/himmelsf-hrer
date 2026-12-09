// Heliozentrische Positionen für die 3D-Szene. Erwartungswerte von NASA JPL Horizons
// (QUANTITIES=18, heliozentrisch geometrisch, Ekliptik J2000) für den 9.12.2026, 12:00 UT. Der
// Rechenkern rechnet in der Ekliptik des Datums; umgerechnet wird mit der Präzession von 50,29″
// pro Jahr über 26,94 Jahre = 0,3763°. Abstände in AE.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { himmel, sonnensystem } from "../index.ts";
import { utc, winkelNahe } from "./hilfen.ts";

const T = utc("2026-12-09T12:00:00Z");

describe("sonnensystem", () => {
  const s = sonnensystem(T);
  const faelle: ["Erde" | "Mars" | "Jupiter", number, number, number][] = [
    ["Erde", 77.0392 + 0.3763, 0.984989, 0.001],
    ["Mars", 118.3382 + 0.3763, 1.630801, 0.002],
    ["Jupiter", 136.6468 + 0.3763, 5.328925, 0.005],
  ];
  for (const [name, laenge, abstand, abstandToleranz] of faelle) {
    it(name, () => {
      winkelNahe(s[name].laenge, laenge, 0.05, `${name} Länge`);
      assert.ok(Math.abs(s[name].abstand - abstand) < abstandToleranz, `${name} Abstand ${s[name].abstand}`);
    });
  }
  it("Vektor und Kugelkoordinaten passen zusammen", () => {
    for (const k of Object.values(s)) {
      assert.ok(Math.abs(Math.hypot(k.x, k.y, k.z) - k.abstand) < 1e-9);
    }
  });
  it("von der Erde aus gesehen ergeben sich die geozentrischen Längen", () => {
    const g = himmel(T, { westliche: true });
    for (const name of ["Merkur", "Venus", "Mars", "Jupiter", "Saturn"] as const) {
      const dx = s[name].x - s.Erde.x, dy = s[name].y - s.Erde.y;
      winkelNahe(Math.atan2(dy, dx) * 180 / Math.PI, g.grahas[name].laengeTropisch, 1e-6, name);
    }
  });
  it("der Mond steht rund 0,0026 AE von der Erde", () => {
    const d = Math.hypot(s.Mond.x - s.Erde.x, s.Mond.y - s.Erde.y, s.Mond.z - s.Erde.z);
    assert.ok(d > 0.0023 && d < 0.0028, `${d}`);
  });
});
