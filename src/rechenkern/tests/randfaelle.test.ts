// Randfälle: 0°/360°-Grenze und Fehlermeldungen ohne persönliche Angaben (C6).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { geburtshimmel, lagna, ortszeitZuUt, stand, vimshottari, ZEICHEN } from "../index.ts";
import { norm360 } from "../winkel.ts";
import { nakshatraVon, zeichenVon } from "../tierkreis.ts";

describe("0°/360°-Grenze", () => {
  it("ein winziger negativer Winkel wird 0, nicht 360", () => {
    assert.equal(norm360(-1e-15), 0);
    assert.equal(zeichenVon(-1e-15), 1);
    assert.equal(nakshatraVon(-1e-15), 1);
    assert.equal(zeichenVon(360), 1);
    assert.ok(ZEICHEN[zeichenVon(-1e-15) - 1]);
  });
});

/** Führt f aus und gibt die Meldung des geworfenen Fehlers zurück. */
function meldung(f: () => unknown): string {
  try {
    f();
  } catch (fehler) {
    return fehler instanceof Error ? fehler.message : String(fehler);
  }
  throw new Error("Es wurde kein Fehler geworfen");
}

describe("Fehlermeldungen ohne Geburtsdaten und Orte", () => {
  it("ungültige Ortszeit", () => {
    const m = meldung(() => ortszeitZuUt({ jahr: 1987, monat: 2, tag: 30, stunde: 18, minute: 30 }));
    assert.doesNotMatch(m, /1987|18|30/);
  });
  it("unbekannte Zeitzone", () => {
    const m = meldung(() => ortszeitZuUt({ jahr: 1987, monat: 8, tag: 1, stunde: 18, minute: 30 }, "Europe/Muenchen"));
    assert.doesNotMatch(m, /Muenchen|1987/);
  });
  it("Geburtsort im Polargebiet", () => {
    const m = meldung(() => lagna(new Date("1987-08-01T16:30:00Z"), { breite: 69.6492, laenge: 18.9553 }));
    assert.doesNotMatch(m, /69|18\.9|1987/);
  });
  it("Zeitpunkt außerhalb des gültigen Bereichs", () => {
    const m = meldung(() => stand("Mond", new Date("1777-07-07T07:07:00Z")));
    assert.doesNotMatch(m, /1777|07/);
  });
  it("ungültige Mondlänge für Dasha", () => {
    const m = meldung(() => vimshottari(Number.NaN, new Date("1987-08-01T16:30:00Z")));
    assert.doesNotMatch(m, /1987|NaN/);
  });
  it("Geburt mit Ort im Polargebiet", () => {
    const m = meldung(() => geburtshimmel({
      jahr: 1987, monat: 8, tag: 1, stunde: 18, minute: 30,
      ort: { breite: 69.6492, laenge: 18.9553, zeitzone: "Europe/Oslo" },
    }));
    assert.doesNotMatch(m, /69|Oslo|1987/);
  });
});
