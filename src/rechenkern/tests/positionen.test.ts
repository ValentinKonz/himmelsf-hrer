// Planetenstände gegen feste Erwartungswerte (C8).
//
// Quelle A: Wissensbasis, Datei 14 „Berechnung der Planetenpositionen", Abschnitt 6. Tropisch =
// geozentrisch scheinbar, Äquinoktium des Datums; siderisch = Lahiri linear. Toleranzen von dort:
// Sonne bis Mars 0,02°, Jupiter bis Pluto und Rahu 0,03°, Mond 0,05°.
//
// Quelle B: NASA JPL Horizons (DE441), Abfrage QUANTITIES=31 „ecliptic-of-date longitude, apparent",
// 1.8.1987 16:30 UT (18:30 MESZ, München). Siderisch = JPL-Wert minus 23,68352° (Lahiri linear für
// diesen Zeitpunkt, von Hand: 23,857° + 50,29″ × (−12,41838 Jahre)).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ayanamsha, himmel, stand, type Koerper } from "../index.ts";
import { utc, winkelNahe } from "./hilfen.ts";

type Zeile = [Koerper, number, number];

const TOLERANZ: Record<Koerper, number> = {
  Sonne: 0.02, Mond: 0.05, Merkur: 0.02, Venus: 0.02, Mars: 0.02,
  Jupiter: 0.03, Saturn: 0.03, Uranus: 0.03, Neptun: 0.03, Pluto: 0.03, Rahu: 0.03, Ketu: 0.03,
};

const WISSENSBASIS: { zeitpunkt: string; ayanamsha: number; zeilen: Zeile[] }[] = [
  {
    zeitpunkt: "2000-01-01T12:00:00Z",
    ayanamsha: 23.857,
    zeilen: [
      ["Sonne", 280.369, 256.512], ["Mond", 223.324, 199.467], ["Merkur", 271.889, 248.032],
      ["Venus", 241.565, 217.708], ["Mars", 327.964, 304.107], ["Jupiter", 25.254, 1.397],
      ["Saturn", 40.396, 16.539], ["Uranus", 314.806, 290.949], ["Neptun", 303.195, 279.338],
      ["Pluto", 251.455, 227.598], ["Rahu", 125.044, 101.187],
    ],
  },
  {
    zeitpunkt: "2026-12-09T12:00:00Z",
    ayanamsha: 24.233,
    zeilen: [
      ["Sonne", 257.418, 233.185], ["Mond", 262.492, 238.258], ["Merkur", 244.777, 220.544],
      ["Venus", 213.549, 189.315], ["Mars", 154.862, 130.629], ["Jupiter", 147.004, 122.770],
      ["Saturn", 7.930, 343.697], ["Uranus", 63.113, 38.880], ["Neptun", 1.620, 337.386],
      ["Pluto", 303.746, 279.513], ["Rahu", 324.033, 299.799],
    ],
  },
  {
    zeitpunkt: "2027-04-14T12:00:00Z",
    ayanamsha: 24.238,
    zeilen: [
      ["Sonne", 24.324, 0.086], ["Mond", 121.471, 97.233], ["Merkur", 9.659, 345.421],
      ["Venus", 353.140, 328.902], ["Mars", 141.895, 117.657], ["Jupiter", 136.999, 112.761],
      ["Saturn", 18.520, 354.282], ["Uranus", 63.403, 39.165], ["Neptun", 4.854, 340.616],
      ["Pluto", 307.045, 282.806], ["Rahu", 317.360, 293.122],
    ],
  },
];

describe("Planetenstände nach Wissensbasis", () => {
  for (const fall of WISSENSBASIS) {
    describe(fall.zeitpunkt, () => {
      const t = utc(fall.zeitpunkt);
      it("Ayanamsha (Lahiri linear)", () => {
        assert.ok(Math.abs(ayanamsha(t) - fall.ayanamsha) < 0.001, `${ayanamsha(t)} statt ${fall.ayanamsha}`);
      });
      for (const [koerper, tropisch, siderisch] of fall.zeilen) {
        it(koerper, () => {
          const s = stand(koerper, t);
          winkelNahe(s.laengeTropisch, tropisch, TOLERANZ[koerper], `${koerper} tropisch`);
          winkelNahe(s.laengeSiderisch, siderisch, TOLERANZ[koerper], `${koerper} siderisch`);
          assert.equal(s.zeichen, Math.floor(siderisch / 30) + 1, `${koerper} Zeichen`);
        });
      }
      it("Ketu steht Rahu genau gegenüber", () => {
        const rahu = stand("Rahu", t).laengeSiderisch;
        winkelNahe(stand("Ketu", t).laengeSiderisch, (rahu + 180) % 360, 1e-9, "Ketu");
      });
    });
  }
});

describe("Kennzahlen nach Wissensbasis", () => {
  it("1.1.2000: Mond-Nakshatra 15 (Swati)", () => {
    assert.equal(stand("Mond", utc("2000-01-01T12:00:00Z")).nakshatra, 15);
  });
  it("9.12.2026: Mond-Nakshatra 18 (Jyeshtha)", () => {
    assert.equal(stand("Mond", utc("2026-12-09T12:00:00Z")).nakshatra, 18);
  });
  it("9.12.2026: Saturn, Uranus und Neptun rückläufig, Sonne, Mond, Mars, Jupiter direkt", () => {
    const h = himmel(utc("2026-12-09T12:00:00Z"), { westliche: true });
    assert.equal(h.grahas.Saturn.rueckläufig, true);
    assert.equal(h.westliche?.Uranus.rueckläufig, true);
    assert.equal(h.westliche?.Neptun.rueckläufig, true);
    for (const g of ["Sonne", "Mond", "Mars", "Jupiter"] as const) assert.equal(h.grahas[g].rueckläufig, false, g);
  });
  it("Rahu und Ketu laufen immer rückläufig", () => {
    const h = himmel(utc("2026-12-09T12:00:00Z"));
    assert.equal(h.grahas.Rahu.rueckläufig, true);
    assert.equal(h.grahas.Ketu.rueckläufig, true);
  });
  it("himmel liefert die neun Grahas und ohne Wunsch keine westlichen Planeten", () => {
    const h = himmel(utc("2026-12-09T12:00:00Z"));
    assert.deepEqual(Object.keys(h.grahas).sort(),
      ["Jupiter", "Ketu", "Mars", "Merkur", "Mond", "Rahu", "Saturn", "Sonne", "Venus"]);
    assert.equal(h.westliche, undefined);
  });
});

describe("Planetenstände nach NASA JPL Horizons, 1.8.1987 16:30 UT", () => {
  const t = utc("1987-08-01T16:30:00Z");
  const JPL: Zeile[] = [
    ["Sonne", 128.8978284, 105.21431], ["Mond", 205.3467219, 181.66320],
    ["Merkur", 111.1272156, 87.44370], ["Venus", 122.9588213, 99.27530],
    ["Mars", 136.5578581, 112.87434], ["Jupiter", 29.1910895, 5.50757],
    ["Saturn", 254.7824628, 231.09894],
  ];
  for (const [koerper, tropisch, siderisch] of JPL) {
    it(koerper, () => {
      const s = stand(koerper, t);
      winkelNahe(s.laengeTropisch, tropisch, TOLERANZ[koerper], `${koerper} tropisch`);
      winkelNahe(s.laengeSiderisch, siderisch, TOLERANZ[koerper], `${koerper} siderisch`);
    });
  }
  it("Mond in Waage (7), Nakshatra 14 (Chitra)", () => {
    const m = stand("Mond", t);
    assert.equal(m.zeichen, 7);
    assert.equal(m.nakshatra, 14);
  });
});
