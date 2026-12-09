import assert from "node:assert/strict";
import { test } from "node:test";
import { ABLAUF, ablauf } from "./ablauf.ts";

const GEBURT = Date.UTC(1987, 7, 1);
const HEUTE = Date.UTC(2026, 11, 9);
const startZeitraffer = ABLAUF.anflug + ABLAUF.halt;

test("am Anfang steht der Himmel der Geburt, die Kamera ist nah an der Erde", () => {
  assert.deepEqual(ablauf(0, GEBURT, HEUTE), { abschnitt: "geburt", zeit: GEBURT, uebersicht: 0 });
});

test("die Kamerafahrt endet in der Übersicht, bevor die Zeit läuft", () => {
  assert.deepEqual(ablauf(ABLAUF.anflug, GEBURT, HEUTE), { abschnitt: "geburt", zeit: GEBURT, uebersicht: 1 });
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
});

test("die Zeit läuft nie rückwärts", () => {
  let zuvor = GEBURT;
  for (let s = 0; s <= startZeitraffer + ABLAUF.zeitraffer + 5; s += 0.25) {
    const { zeit } = ablauf(s, GEBURT, HEUTE);
    assert.ok(zeit >= zuvor);
    zuvor = zeit;
  }
});

test("am Ende steht genau der heutige Himmel", () => {
  const ende = startZeitraffer + ABLAUF.zeitraffer;
  assert.deepEqual(ablauf(ende, GEBURT, HEUTE), { abschnitt: "heute", zeit: HEUTE, uebersicht: 1 });
  assert.deepEqual(ablauf(ende + 600, GEBURT, HEUTE), { abschnitt: "heute", zeit: HEUTE, uebersicht: 1 });
});
