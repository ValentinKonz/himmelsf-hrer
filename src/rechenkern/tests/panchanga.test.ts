// Panchanga. Tithi und Nakshatra aus der Wissensbasis (Datei 14, Abschnitt 6); Yoga von Hand aus
// den siderischen Längen dort: 9.12.2026 (233,185° + 238,258°) mod 360 = 111,443° → Yoga 9;
// 1.1.2000 (256,512° + 199,467°) mod 360 = 95,979° → Yoga 8. Wochentage nach Kalender, Herrscher
// nach Wissensbasis 13, Abschnitt 8.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { panchanga } from "../index.ts";
import { utc } from "./hilfen.ts";

describe("panchanga", () => {
  it("9.12.2026, 12:00 UT", () => {
    const p = panchanga(utc("2026-12-09T12:00:00Z"));
    assert.deepEqual(p.tithi, { nr: 1, haelfte: "zunehmend", nrInHaelfte: 1 });
    assert.deepEqual(p.nakshatra, { nr: 18, name: "Jyeshtha", herrscher: "Merkur" });
    assert.deepEqual(p.vara, { wochentag: 3, name: "Mittwoch", herrscher: "Merkur" });
    assert.equal(p.yoga.nr, 9);
    assert.equal(p.zeitzone, "Europe/Berlin");
  });
  it("1.1.2000, 12:00 UT", () => {
    const p = panchanga(utc("2000-01-01T12:00:00Z"));
    assert.deepEqual(p.tithi, { nr: 26, haelfte: "abnehmend", nrInHaelfte: 11 });
    assert.deepEqual(p.nakshatra, { nr: 15, name: "Swati", herrscher: "Rahu" });
    assert.deepEqual(p.vara, { wochentag: 6, name: "Samstag", herrscher: "Saturn" });
    assert.equal(p.yoga.nr, 8);
  });
  it("der Wochentag folgt der Zeitzone", () => {
    const t = utc("2026-12-09T23:30:00Z");
    assert.equal(panchanga(t).vara.name, "Donnerstag");
    assert.equal(panchanga(t, "America/New_York").vara.name, "Mittwoch");
  });
});
