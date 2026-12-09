import assert from "node:assert/strict";
import { test } from "node:test";
import { ABLAUF, ablauf, GESAMTDAUER } from "./ablauf.ts";

const GEBURT = Date.UTC(1987, 7, 1);
const HEUTE = Date.UTC(2026, 11, 9);
const startZeitraffer = ABLAUF.anflug + ABLAUF.halt;
const endeZeitraffer = startZeitraffer + ABLAUF.zeitraffer;

test("am Anfang steht der Himmel der Geburt, die Kamera ist bei der Erde", () => {
  assert.deepEqual(ablauf(0, GEBURT, HEUTE), { abschnitt: "geburt", zeit: GEBURT, uebersicht: 0, schwenk: 0, fertig: false });
});

test("die Kamerafahrt endet in der Übersicht, bevor die Zeit läuft", () => {
  assert.deepEqual(ablauf(ABLAUF.anflug, GEBURT, HEUTE), { abschnitt: "geburt", zeit: GEBURT, uebersicht: 1, schwenk: 0, fertig: false });
  assert.equal(ablauf(startZeitraffer - 0.01, GEBURT, HEUTE).abschnitt, "geburt");
});

test("die Kamerafahrt beginnt und endet sanft", () => {
  assert.equal(ablauf(ABLAUF.anflug / 2, GEBURT, HEUTE).uebersicht, 0.5);
  assert.ok(ablauf(ABLAUF.anflug * 0.1, GEBURT, HEUTE).uebersicht < 0.05);
  assert.ok(ablauf(ABLAUF.anflug * 0.9, GEBURT, HEUTE).uebersicht > 0.95);
});

test("in der Mitte des Zeitraffers ist die halbe Zeitspanne vergangen", () => {
  const mitte = ablauf(startZeitraffer + ABLAUF.zeitraffer / 2, GEBURT, HEUTE);
  assert.equal(mitte.abschnitt, "zeitraffer");
  assert.equal(mitte.zeit, (GEBURT + HEUTE) / 2);
  assert.equal(mitte.uebersicht, 1);
});

test("die Zeit läuft nie rückwärts", () => {
  let zuvor = GEBURT;
  for (let s = 0; s <= GESAMTDAUER + 5; s += 0.25) {
    const { zeit } = ablauf(s, GEBURT, HEUTE);
    assert.ok(zeit >= zuvor);
    zuvor = zeit;
  }
});

test("der Schwenk der Übersicht ist mit dem Zeitraffer abgeschlossen", () => {
  assert.equal(ablauf(ABLAUF.anflug + (ABLAUF.halt + ABLAUF.zeitraffer) / 2, GEBURT, HEUTE).schwenk, 0.5);
  assert.equal(ablauf(endeZeitraffer, GEBURT, HEUTE).schwenk, 1);
});

test("nach dem Zeitraffer kehrt die Kamera mit dem heutigen Himmel zur Erde zurück", () => {
  assert.deepEqual(ablauf(endeZeitraffer, GEBURT, HEUTE), { abschnitt: "heute", zeit: HEUTE, uebersicht: 1, schwenk: 1, fertig: false });
  assert.equal(ablauf(endeZeitraffer + ABLAUF.rueckkehr / 2, GEBURT, HEUTE).uebersicht, 0.5);
});

test("am Ende ruht das Bild bei der Erde", () => {
  const ruhe = { abschnitt: "heute", zeit: HEUTE, uebersicht: 0, schwenk: 1, fertig: true };
  assert.equal(GESAMTDAUER, endeZeitraffer + ABLAUF.rueckkehr);
  assert.deepEqual(ablauf(GESAMTDAUER, GEBURT, HEUTE), ruhe);
  assert.deepEqual(ablauf(GESAMTDAUER + 600, GEBURT, HEUTE), ruhe);
});
