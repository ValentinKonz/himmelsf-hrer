// Zeichenwechsel und Stationen gegen die Ereignis-Tests der Wissensbasis (Datei 14, Abschnitt 6)
// und gegen veröffentlichte Saturn-Transitdaten von drikpanchang.com (Lahiri, Ortszeit dort in UT
// umgerechnet). Drik Panchang rechnet mit dem exakten Lahiri-Wert, wir linear; dazu kommt die
// Schlyter-Toleranz von 0,03° bei Saturn, also rund ein Tag. Erlaubt sind deshalb zwei Tage.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { himmel, stationen, zeichenwechsel } from "../index.ts";
import { utc, winkelNahe, zeitNahe } from "./hilfen.ts";

describe("Sankranti 2027 (Wissensbasis)", () => {
  it("Makar Sankranti: Sonne tritt am 14.1.2027 gegen 16 Uhr UT in den Steinbock", () => {
    const w = zeichenwechsel("Sonne", utc("2027-01-10T00:00:00Z"), utc("2027-01-20T00:00:00Z"));
    assert.equal(w.length, 1);
    assert.equal(w[0].nachher, 10);
    zeitNahe(w[0].zeitpunkt, "2027-01-14T16:00:00Z", 120, "Makar Sankranti");
  });
  it("Mesha Sankranti: Sonne tritt am 14.4.2027 gegen 10 Uhr UT in den Widder", () => {
    const w = zeichenwechsel("Sonne", utc("2027-04-10T00:00:00Z"), utc("2027-04-20T00:00:00Z"));
    assert.equal(w.length, 1);
    assert.equal(w[0].vorher, 12);
    assert.equal(w[0].nachher, 1);
    zeitNahe(w[0].zeitpunkt, "2027-04-14T10:00:00Z", 120, "Mesha Sankranti");
  });
});

describe("Mondphasen und Stationen 2027 (Wissensbasis)", () => {
  it("Neumond 2.8.2027: Sonne und Mond auf rund 15,8° siderischem Krebs", () => {
    // Zeitpunkt des Neumonds über die kleinste Elongation im Stundenraster.
    let besteZeit = 0;
    let besteElongation = 360;
    for (let h = 0; h < 48; h++) {
      const t = new Date(Date.UTC(2027, 7, 1, h));
      const g = himmel(t).grahas;
      const e = Math.abs((((g.Mond.laengeSiderisch - g.Sonne.laengeSiderisch) % 360) + 540) % 360 - 180);
      if (e < besteElongation) { besteElongation = e; besteZeit = t.getTime(); }
    }
    const g = himmel(new Date(besteZeit)).grahas;
    assert.equal(new Date(besteZeit).getUTCDate(), 2);
    assert.equal(g.Sonne.zeichen, 4);
    winkelNahe(g.Sonne.gradImZeichen, 15.8, 0.3, "Sonne im Krebs");
    winkelNahe(g.Mond.gradImZeichen, 15.8, 0.5, "Mond im Krebs");
  });
  it("Merkur wird am 9.2.2027 rückläufig", () => {
    const s = stationen("Merkur", utc("2027-02-01T00:00:00Z"), utc("2027-02-20T00:00:00Z"));
    assert.equal(s.length, 1);
    assert.equal(s[0].richtung, "rückläufig");
    // Die Wissensbasis nennt den Tag in US-Ostküstenzeit; in UT und MEZ kann es der 9. oder 10. sein.
    zeitNahe(s[0].zeitpunkt, "2027-02-09T18:00:00Z", 24 * 60, "Merkur-Station");
  });
});

describe("Saturn-Zeichenwechsel (drikpanchang.com)", () => {
  const w = zeichenwechsel("Saturn", utc("2022-01-01T00:00:00Z"), utc("2027-12-31T00:00:00Z"));
  const erwartet: [string, number, number][] = [
    ["2022-04-29T06:47:00Z", 10, 11],
    ["2022-07-12T04:57:00Z", 11, 10],
    ["2023-01-17T14:32:00Z", 10, 11],
    ["2025-03-29T12:00:00Z", 11, 12],
    ["2027-06-02T21:53:00Z", 12, 1],
    ["2027-10-19T21:35:00Z", 1, 12],
  ];
  it("genau sechs Wechsel, auch die rückläufigen", () => {
    assert.deepEqual(w.map((x) => [x.vorher, x.nachher]), erwartet.map(([, v, n]) => [v, n]));
  });
  erwartet.forEach(([zeit, vorher, nachher], i) => {
    it(`${vorher} → ${nachher} um ${zeit.slice(0, 10)}`, () => {
      zeitNahe(w[i].zeitpunkt, zeit, 2 * 24 * 60, "Saturnwechsel");
    });
  });
});
