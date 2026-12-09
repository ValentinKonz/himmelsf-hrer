// Sade Sati: Saturn im 12., 1. oder 2. Zeichen vom Geburtsmond (Wissensbasis 13, Abschnitt 6).
// Saturn steht am 9.12.2026 auf 13,70° Fische (Wissensbasis), am 1.8.1987 auf 21,10° Skorpion
// (JPL). Zeichenwechsel des Saturn nach drikpanchang.com wie in ereignisse.test.ts.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { sadeSati, sadeSatiAbschnitte } from "../index.ts";
import { utc, zeitNahe } from "./hilfen.ts";

const HEUTE = utc("2026-12-09T12:00:00Z");

describe("sadeSati", () => {
  it("Mondzeichen Widder: Saturn im 12. Zeichen, Phase 1", () => {
    assert.deepEqual(sadeSati(1, HEUTE), { aktiv: true, phase: 1, saturnZeichen: 12, haus: 12 });
  });
  it("Mondzeichen Fische: Saturn im 1. Zeichen, Phase 2", () => {
    assert.deepEqual(sadeSati(12, HEUTE), { aktiv: true, phase: 2, saturnZeichen: 12, haus: 1 });
  });
  it("Mondzeichen Wassermann: Saturn im 2. Zeichen, Phase 3", () => {
    assert.deepEqual(sadeSati(11, HEUTE), { aktiv: true, phase: 3, saturnZeichen: 12, haus: 2 });
  });
  it("Mondzeichen Waage: keine Sade Sati", () => {
    assert.deepEqual(sadeSati(7, HEUTE), { aktiv: false, phase: null, saturnZeichen: 12, haus: 6 });
  });
  it("Geburt 1.8.1987 mit Mond in Waage: Phase 3", () => {
    assert.equal(sadeSati(7, utc("1987-08-01T16:30:00Z")).phase, 3);
  });
  it("ungültiges Mondzeichen wirft", () => {
    assert.throws(() => sadeSati(13, HEUTE), RangeError);
  });
});

describe("sadeSatiAbschnitte für Mondzeichen Fische, 2022 bis 2027", () => {
  const a = sadeSatiAbschnitte(12, utc("2022-01-01T00:00:00Z"), utc("2027-12-31T00:00:00Z"));
  it("Phasen in der Reihenfolge der Saturnwechsel, auch rückläufig", () => {
    assert.deepEqual(a.map((x) => x.phase), [1, 1, 2, 3, 2]);
  });
  it("Grenzen", () => {
    zeitNahe(a[0].von, "2022-04-29T06:47:00Z", 2880, "Beginn Phase 1");
    zeitNahe(a[0].bis, "2022-07-12T04:57:00Z", 2880, "Saturn kurz zurück im Steinbock");
    zeitNahe(a[1].von, "2023-01-17T14:32:00Z", 2880, "wieder Phase 1");
    zeitNahe(a[1].bis, "2025-03-29T12:00:00Z", 2880, "Beginn Phase 2");
    zeitNahe(a[2].bis, "2027-06-02T21:53:00Z", 2880, "Beginn Phase 3 im Widder");
    assert.equal(a[2].von.getTime(), a[1].bis.getTime());
    zeitNahe(a[3].bis, "2027-10-19T21:35:00Z", 2880, "Saturn rückläufig zurück in die Fische");
  });
  it("ein Abschnitt am Rand endet am Ende des Suchzeitraums", () => {
    assert.equal(a.at(-1)!.bis.toISOString(), "2027-12-31T00:00:00.000Z");
  });
});
