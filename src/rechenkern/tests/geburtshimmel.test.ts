// Gesamtrechnung für eine Geburt: 1.8.1987, 18:30, München (48,137° N, 11,575° O, Europe/Berlin).
// Erwartungswerte aus NASA JPL Horizons (siehe positionen.test.ts): Mond 181,66° siderisch =
// Waage (7), Nakshatra 14 (Chitra); Saturn Skorpion (8), Jupiter Widder (1), Sonne Krebs (4).
// Häuser vom Mondzeichen: Skorpion = 2., Widder = 7., Krebs = 10.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { geburtshimmel, hausVom } from "../index.ts";

describe("geburtshimmel", () => {
  const mitOrt = geburtshimmel({
    jahr: 1987, monat: 8, tag: 1, stunde: 18, minute: 30,
    ort: { breite: 48.137, laenge: 11.575, zeitzone: "Europe/Berlin" },
  });
  it("Zeitpunkt in UT", () => {
    assert.equal(mitOrt.zeit.zeitpunkt.toISOString(), "1987-08-01T16:30:00.000Z");
  });
  it("Mondzeichen und Nakshatra", () => {
    assert.equal(mitOrt.mondzeichen, 7);
    assert.equal(mitOrt.nakshatra.nr, 14);
    assert.equal(mitOrt.nakshatra.name, "Chitra");
  });
  it("Häuser vom Mondzeichen", () => {
    assert.equal(mitOrt.haeuserVomMond.Saturn, 2);
    assert.equal(mitOrt.haeuserVomMond.Jupiter, 7);
    assert.equal(mitOrt.haeuserVomMond.Sonne, 10);
    assert.equal(mitOrt.haeuserVomMond.Mond, 1);
  });
  it("mit Ort: Lagna und Häuser vom Lagna", () => {
    assert.ok(mitOrt.lagna);
    assert.ok(mitOrt.haeuserVomLagna);
    assert.equal(mitOrt.haeuserVomLagna.Mond, hausVom(mitOrt.lagna.zeichen, 7));
  });
  it("Dasha beginnt mit Mars", () => {
    assert.equal(mitOrt.dasha[0].herrscher, "Mars");
  });
  it("ohne Ort: deutsche Zeit, kein Lagna", () => {
    const ohne = geburtshimmel({ jahr: 1987, monat: 8, tag: 1, stunde: 18, minute: 30 });
    assert.equal(ohne.zeit.zeitpunkt.toISOString(), "1987-08-01T16:30:00.000Z");
    assert.equal(ohne.lagna, null);
    assert.equal(ohne.haeuserVomLagna, null);
  });
});

describe("hausVom", () => {
  it("zählt Ganzzeichenhäuser ab dem Ausgangszeichen", () => {
    assert.equal(hausVom(7, 7), 1);
    assert.equal(hausVom(7, 8), 2);
    assert.equal(hausVom(7, 6), 12);
    assert.equal(hausVom(12, 1), 2);
  });
});
