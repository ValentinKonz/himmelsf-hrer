// Datenform für die Himmelsszene. Mondbreite gegen NASA JPL Horizons (1.8.1987 16:30 UT,
// ObsEcLat −1,8847167°, Ekliptik des Datums); heliozentrische Orte gegen JPL wie in
// sonnensystem.test.ts (9.12.2026 12:00 UT, J2000-Werte plus 0,3763° Präzession).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { himmel, szenenstand } from "../index.ts";
import { utc, winkelNahe } from "./hilfen.ts";

describe("szenenstand", () => {
  it("Mond geozentrisch mit Breite", () => {
    const s = szenenstand(utc("1987-08-01T16:30:00Z"));
    winkelNahe(s.mond.laenge, 205.3467219, 0.05, "Mondlänge");
    assert.ok(Math.abs(s.mond.breite - -1.8847167) < 0.05, `Mondbreite ${s.mond.breite}`);
  });
  it("Planeten heliozentrisch, Rahu geozentrisch", () => {
    const s = szenenstand(utc("2026-12-09T12:00:00Z"));
    assert.deepEqual(Object.keys(s.planeten), ["merkur", "venus", "erde", "mars", "jupiter", "saturn"]);
    winkelNahe(s.planeten.erde.laenge, 77.0392 + 0.3763, 0.05, "Erde");
    assert.ok(Math.abs(s.planeten.erde.abstand - 0.984989) < 0.001);
    winkelNahe(s.planeten.mars.laenge, 118.3382 + 0.3763, 0.05, "Mars");
    winkelNahe(s.planeten.jupiter.laenge, 136.6468 + 0.3763, 0.05, "Jupiter");
    assert.ok(Math.abs(s.planeten.jupiter.abstand - 5.328925) < 0.005);
    winkelNahe(s.rahu, 324.033, 0.03, "Rahu (Wissensbasis)");
    assert.ok(Math.abs(s.ayanamsha - 24.233) < 0.001, `Ayanamsha ${s.ayanamsha} (Wissensbasis: 24,233°)`);
  });
  it("von der Erde aus gesehen ergeben sich die geozentrischen Längen", () => {
    const t = utc("2026-12-09T12:00:00Z");
    const s = szenenstand(t);
    const g = himmel(t).grahas;
    const RAD = Math.PI / 180;
    const xy = (o: { laenge: number; breite: number; abstand: number }) => [
      o.abstand * Math.cos(o.breite * RAD) * Math.cos(o.laenge * RAD),
      o.abstand * Math.cos(o.breite * RAD) * Math.sin(o.laenge * RAD),
    ];
    const [ex, ey] = xy(s.planeten.erde);
    for (const [name, graha] of [["merkur", "Merkur"], ["venus", "Venus"], ["mars", "Mars"], ["jupiter", "Jupiter"], ["saturn", "Saturn"]] as const) {
      const [px, py] = xy(s.planeten[name]);
      winkelNahe(Math.atan2(py - ey, px - ex) / RAD, g[graha].laengeTropisch, 1e-6, name);
    }
  });
});
