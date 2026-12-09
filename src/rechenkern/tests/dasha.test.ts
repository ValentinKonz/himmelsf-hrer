// Vimshottari Dasha. Erwartungswerte von Hand aus dem Mond nach NASA JPL Horizons
// (1.8.1987 16:30 UT, siderisch 181,66320°):
//   Nakshatra 14 (Chitra, Herrscher Mars) beginnt bei 173,33333°; verstrichen 8,32987/13,33333
//   = 0,624740; Rest der Mars-Periode 0,375260 × 7 Jahre = 2,626819 Jahre = 959,44 Tage
//   (Jahr zu 365,25 Tagen) → Ende Mars 18.3.1990 gegen 03 Uhr UT.
//   Danach Rahu 18 und Jupiter 16, zusammen 34 × 365,25 = 12418,5 Tage. Die 34 Kalenderjahre
//   bis zum 18.3.2024 haben 12419 Tage (neun Schalttage), Saturn beginnt also am 17.3.2024
//   gegen 15 Uhr UT.
//   Erste Unterperiode in Saturn ist Saturn selbst: 19 × 19 / 120 = 3,0083 Jahre → bis März 2027.
// Die Mond-Toleranz von 0,05° entspricht hier 0,05/13,333 × 7 Jahre ≈ 10 Tagen.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dashaZu, vimshottari } from "../index.ts";
import { utc, zeitNahe } from "./hilfen.ts";

const GEBURT = utc("1987-08-01T16:30:00Z");

describe("vimshottari", () => {
  const exakt = vimshottari(181.6632, GEBURT);
  it("Reihenfolge ab Mars und Jahreslängen", () => {
    assert.deepEqual(exakt.map((p) => p.herrscher),
      ["Mars", "Rahu", "Jupiter", "Saturn", "Merkur", "Ketu", "Venus", "Sonne", "Mond"]);
    assert.deepEqual(exakt.map((p) => p.jahre), [7, 18, 16, 19, 17, 7, 20, 6, 10]);
  });
  it("Mars-Periode endet am 18.3.1990", () => {
    zeitNahe(exakt[0].bis, "1990-03-18T03:00:00Z", 60, "Ende Mars");
  });
  it("die erste Periode beginnt vor der Geburt, zusammen 120 Jahre", () => {
    assert.ok(exakt[0].von < GEBURT);
    const jahre = (exakt.at(-1)!.bis.getTime() - exakt[0].von.getTime()) / (365.25 * 86400_000);
    assert.ok(Math.abs(jahre - 120) < 1e-9, `${jahre}`);
  });
  it("Unterperioden schließen lückenlos an und beginnen mit dem eigenen Herrscher", () => {
    for (const p of exakt) {
      assert.equal(p.unterperioden[0].herrscher, p.herrscher);
      assert.equal(p.unterperioden[0].von.getTime(), p.von.getTime());
      assert.equal(p.unterperioden.at(-1)!.bis.getTime(), p.bis.getTime());
    }
  });
  it("am 9.12.2026: Saturn-Periode, Unterperiode Saturn", () => {
    const d = dashaZu(exakt, utc("2026-12-09T12:00:00Z"));
    assert.equal(d.periode.herrscher, "Saturn");
    assert.equal(d.unterperiode.herrscher, "Saturn");
    zeitNahe(d.periode.von, "2024-03-17T15:00:00Z", 60, "Beginn Saturn");
  });
  it("außerhalb der 120 Jahre wirft dashaZu", () => {
    assert.throws(() => dashaZu(exakt, utc("2200-01-01T00:00:00Z")), RangeError);
  });
});
