// Ortszeit → Weltzeit. Erwartungswerte aus den gesetzlichen Zeitregeln, nicht aus dem Code:
// MESZ 1987 vom 29.3. bis 27.9.; Umstellung 2026 am 29.3. (02:00 → 03:00) und 25.10.
// (03:00 → 02:00); Hochsommerzeit 1947 (UTC+3) vom 11.5. bis 29.6.; keine Sommerzeit in
// Deutschland 1950 bis 1979; Indien ganzjährig UTC+5:30.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { STANDARD_ZEITZONE, ortszeitVon, ortszeitZuUt } from "../index.ts";

describe("ortszeitZuUt", () => {
  it("ohne Zeitzone gilt Europe/Berlin", () => {
    assert.equal(STANDARD_ZEITZONE, "Europe/Berlin");
    const u = ortszeitZuUt({ jahr: 1987, monat: 8, tag: 1, stunde: 18, minute: 30 });
    assert.equal(u.zeitpunkt.toISOString(), "1987-08-01T16:30:00.000Z");
    assert.equal(u.eindeutigkeit, "eindeutig");
    assert.equal(u.versatzMinuten, 120);
  });
  it("Winterzeit", () => {
    const u = ortszeitZuUt({ jahr: 2026, monat: 12, tag: 9, stunde: 13, minute: 0 }, "Europe/Berlin");
    assert.equal(u.zeitpunkt.toISOString(), "2026-12-09T12:00:00.000Z");
  });
  it("1975 ohne Sommerzeit", () => {
    const u = ortszeitZuUt({ jahr: 1975, monat: 7, tag: 1, stunde: 12, minute: 0 }, "Europe/Berlin");
    assert.equal(u.zeitpunkt.toISOString(), "1975-07-01T11:00:00.000Z");
  });
  it("Hochsommerzeit 1947", () => {
    const u = ortszeitZuUt({ jahr: 1947, monat: 6, tag: 1, stunde: 12, minute: 0 }, "Europe/Berlin");
    assert.equal(u.zeitpunkt.toISOString(), "1947-06-01T09:00:00.000Z");
  });
  it("Indien", () => {
    const u = ortszeitZuUt({ jahr: 2000, monat: 1, tag: 1, stunde: 11, minute: 30 }, "Asia/Kolkata");
    assert.equal(u.zeitpunkt.toISOString(), "2000-01-01T06:00:00.000Z");
  });
  it("Uhrzeit in der Lücke der Frühjahrsumstellung wird gemeldet", () => {
    const u = ortszeitZuUt({ jahr: 2026, monat: 3, tag: 29, stunde: 2, minute: 30 }, "Europe/Berlin");
    assert.equal(u.eindeutigkeit, "luecke");
    // Gelesen mit der Winterzeit von vor der Umstellung, also 03:30 MESZ.
    assert.equal(u.zeitpunkt.toISOString(), "2026-03-29T01:30:00.000Z");
  });
  it("doppelte Stunde der Herbstumstellung wird mit beiden Möglichkeiten gemeldet", () => {
    const u = ortszeitZuUt({ jahr: 2026, monat: 10, tag: 25, stunde: 2, minute: 30 }, "Europe/Berlin");
    assert.equal(u.eindeutigkeit, "mehrdeutig");
    assert.deepEqual(u.moeglichkeiten.map((d) => d.toISOString()),
      ["2026-10-25T00:30:00.000Z", "2026-10-25T01:30:00.000Z"]);
    assert.equal(u.zeitpunkt.toISOString(), "2026-10-25T00:30:00.000Z");
  });
  it("ungültiges Datum und unbekannte Zeitzone werfen", () => {
    assert.throws(() => ortszeitZuUt({ jahr: 2026, monat: 2, tag: 30, stunde: 0, minute: 0 }), RangeError);
    assert.throws(() => ortszeitZuUt({ jahr: 2026, monat: 1, tag: 1, stunde: 24, minute: 0 }), RangeError);
    assert.throws(() => ortszeitZuUt({ jahr: 2026, monat: 1, tag: 1, stunde: 0, minute: 0 }, "Mond/Basis"), RangeError);
  });
});

describe("ortszeitVon", () => {
  it("liefert Datum, Uhrzeit und Wochentag in der Zeitzone", () => {
    const o = ortszeitVon(new Date("2026-12-09T23:30:00Z"));
    assert.deepEqual(o, { jahr: 2026, monat: 12, tag: 10, stunde: 0, minute: 30, wochentag: 4 });
  });
});
