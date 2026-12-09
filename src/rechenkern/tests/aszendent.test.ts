// Sternzeit und Aszendent.
//
// Sternzeit und Schiefe gegen Jean Meeus, Astronomical Algorithms (2. Aufl.): Beispiel 12.a
// (10.4.1987, 0h UT: 13h10m46,3668s = 197,693195°), Beispiel 12.b (10.4.1987, 19:21 UT:
// 8h34m57,0896s = 128,737873°), Beispiel 22.a (mittlere Schiefe 23°26′27,407″ = 23,440946°).
//
// Für den Aszendenten nennt die Wissensbasis keine Testwerte. Geprüft wird deshalb die Definition
// selbst, mit einer eigenen, von der Formel im Code unabhängigen Horizontrechnung: Der Aszendent
// ist der Punkt der Ekliptik, der gerade am Osthorizont steht (Höhe 0, Stundenwinkel östlich).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { aszendentTropisch, lagna, schiefeDerEkliptik, sternzeitGreenwich } from "../index.ts";
import { utc, winkelNahe } from "./hilfen.ts";

const RAD = Math.PI / 180;

/** Höhe über dem Horizont und Stundenwinkel eines Ekliptikpunkts (Breite 0). */
function horizont(laenge: number, schiefe: number, sternzeitOrt: number, breite: number) {
  const l = laenge * RAD, e = schiefe * RAD, phi = breite * RAD;
  const rektaszension = Math.atan2(Math.sin(l) * Math.cos(e), Math.cos(l));
  const deklination = Math.asin(Math.sin(l) * Math.sin(e));
  const stundenwinkel = sternzeitOrt * RAD - rektaszension;
  const hoehe = Math.asin(Math.sin(phi) * Math.sin(deklination) +
    Math.cos(phi) * Math.cos(deklination) * Math.cos(stundenwinkel));
  return { hoehe: hoehe / RAD, oestlich: Math.sin(stundenwinkel) < 0 };
}

describe("Sternzeit und Schiefe (Meeus)", () => {
  it("Beispiel 12.a", () => winkelNahe(sternzeitGreenwich(utc("1987-04-10T00:00:00Z")), 197.693195, 0.0001, "GMST"));
  it("Beispiel 12.b", () => winkelNahe(sternzeitGreenwich(utc("1987-04-10T19:21:00Z")), 128.737873, 0.0001, "GMST"));
  it("Beispiel 22.a", () => winkelNahe(schiefeDerEkliptik(utc("1987-04-10T00:00:00Z")), 23.440946, 0.0001, "Schiefe"));
});

describe("Aszendent steht am Osthorizont", () => {
  const faelle: [string, string, number, number][] = [
    ["München 1.8.1987 18:30 MESZ", "1987-08-01T16:30:00Z", 48.137, 11.575],
    ["Berlin 9.12.2026 13:00 MEZ", "2026-12-09T12:00:00Z", 52.52, 13.405],
    ["Chennai 1.1.2000 11:30 IST", "2000-01-01T06:00:00Z", 13.0827, 80.2707],
    ["Reykjavík 14.4.2027", "2027-04-14T22:00:00Z", 64.1466, -21.9426],
    ["Sydney 21.6.2025", "2025-06-21T03:00:00Z", -33.8688, 151.2093],
  ];
  for (const [name, zeit, breite, laenge] of faelle) {
    it(name, () => {
      const t = utc(zeit);
      const asc = aszendentTropisch(t, breite, laenge);
      const lokal = sternzeitGreenwich(t) + laenge;
      const h = horizont(asc, schiefeDerEkliptik(t), lokal, breite);
      assert.ok(Math.abs(h.hoehe) < 1e-6, `Höhe ${h.hoehe}°`);
      assert.equal(h.oestlich, true, "Punkt steht im Westen, das wäre der Deszendent");
    });
  }
});

describe("lagna", () => {
  it("siderisch, mit Zeichen und Nakshatra", () => {
    const t = utc("1987-08-01T16:30:00Z");
    const l = lagna(t, { breite: 48.137, laenge: 11.575 });
    winkelNahe(l.laengeSiderisch, l.laengeTropisch - 23.68352, 0.0001, "Ayanamsha abgezogen");
    assert.equal(l.zeichen, Math.floor(l.laengeSiderisch / 30) + 1);
    assert.equal(l.nakshatra, Math.floor(l.laengeSiderisch / (360 / 27)) + 1);
  });
  it("wirft im Polargebiet und bei unmöglichen Koordinaten", () => {
    const t = utc("2026-12-09T12:00:00Z");
    assert.throws(() => lagna(t, { breite: 70, laenge: 20 }), RangeError);
    assert.throws(() => lagna(t, { breite: 48, laenge: 200 }), RangeError);
  });
});
