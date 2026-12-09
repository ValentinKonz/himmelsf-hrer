import assert from "node:assert/strict";
import { test } from "node:test";
import { beispielstand } from "./beispielstand.ts";
import { geozentrischeLaenge } from "./geometrie.ts";
import { PLANETEN } from "./typen.ts";

// Kleinster Winkel zwischen zwei Längen in Grad.
const winkel = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

const nahe = (ist: number, soll: number, toleranz: number, was: string) =>
  assert.ok(winkel(ist, soll) <= toleranz, `${was}: ${ist.toFixed(2)} statt ${soll}`);

// Die Erwartungswerte sind bekannte Himmelsereignisse und Tafelwerte, nicht Ausgaben dieses Codes.

test("heliozentrische Längen zur Epoche J2000", () => {
  const { planeten } = beispielstand(new Date(Date.UTC(2000, 0, 1, 12)));
  const tafel = { merkur: 253.8, venus: 182.6, erde: 100.4, mars: 359.4, jupiter: 36.3, saturn: 45.7 };
  for (const planet of PLANETEN) nahe(planeten[planet].laenge, tafel[planet], 0.5, planet);
});

test("Abstände zur Epoche J2000 in Astronomischen Einheiten", () => {
  const { planeten } = beispielstand(new Date(Date.UTC(2000, 0, 1, 12)));
  const tafel = { merkur: 0.466, venus: 0.72, erde: 0.983, mars: 1.391, jupiter: 4.965, saturn: 9.184 };
  // Mittlere Elemente kennen die gegenseitigen Störungen von Jupiter und Saturn nicht, daher zwei Promille.
  for (const planet of PLANETEN) {
    const abweichung = Math.abs(planeten[planet].abstand - tafel[planet]);
    assert.ok(abweichung < 0.001 + 0.002 * tafel[planet], `${planet}: ${planeten[planet].abstand}`);
  }
});

test("zur Frühlings-Tagundnachtgleiche 2026 steht die Erde bei 180 Grad", () => {
  nahe(beispielstand(new Date(Date.UTC(2026, 2, 20, 14, 46))).planeten.erde.laenge, 180, 0.5, "erde");
});

test("zur Marsopposition im Januar 2025 stehen Erde und Mars in einer Linie", () => {
  const { planeten } = beispielstand(new Date(Date.UTC(2025, 0, 16, 2, 30)));
  nahe(planeten.mars.laenge, planeten.erde.laenge, 0.7, "mars");
});

test("zur großen Konjunktion 2020 stehen Jupiter und Saturn von der Sonne aus beieinander", () => {
  const { planeten } = beispielstand(new Date(Date.UTC(2020, 10, 2)));
  nahe(planeten.jupiter.laenge, planeten.saturn.laenge, 1, "jupiter");
});

test("die Breite bleibt innerhalb der Bahnneigung", () => {
  const neigung = { merkur: 7.01, venus: 3.4, erde: 0.01, mars: 1.85, jupiter: 1.31, saturn: 2.49 };
  for (let jahr = 1987; jahr <= 2026; jahr += 1) {
    const { planeten } = beispielstand(new Date(Date.UTC(jahr, 4, 17)));
    for (const planet of PLANETEN) assert.ok(Math.abs(planeten[planet].breite) <= neigung[planet], `${planet} ${jahr}`);
  }
});

test("zur totalen Mondfinsternis im September 2025 steht der Mond der Sonne gegenüber am Knoten", () => {
  const stand = beispielstand(new Date(Date.UTC(2025, 8, 7, 18, 12)));
  // Von der Erde aus steht der Vollmond dort, wo die Erde von der Sonne aus steht.
  nahe(stand.mond.laenge, stand.planeten.erde.laenge, 2, "mond");
  assert.ok(Math.abs(stand.mond.breite) < 1, `Breite ${stand.mond.breite}`);
  const zumKnoten = Math.min(winkel(stand.mond.laenge, stand.rahu), winkel(stand.mond.laenge, stand.rahu + 180));
  assert.ok(zumKnoten < 6, `Abstand zum Knoten ${zumKnoten}`);
});

test("der aufsteigende Mondknoten zur Epoche J2000", () => {
  nahe(beispielstand(new Date(Date.UTC(2000, 0, 1, 12))).rahu, 125.0, 0.5, "rahu");
});

test("die Ayanamsha nach Lahiri zur Epoche J2000 und ein Vierteljahrhundert später", () => {
  assert.ok(Math.abs(beispielstand(new Date(Date.UTC(2000, 0, 1, 12))).ayanamsha - 23.85) < 0.02);
  assert.ok(Math.abs(beispielstand(new Date(Date.UTC(2025, 0, 1, 12))).ayanamsha - 24.2) < 0.03);
});

test("zur großen Konjunktion im Dezember 2020 stehen Jupiter und Saturn von der Erde aus bei 0 Grad Wassermann", () => {
  const { planeten } = beispielstand(new Date(Date.UTC(2020, 11, 21, 18, 20)));
  nahe(geozentrischeLaenge(planeten.jupiter, planeten.erde), 300.5, 0.5, "jupiter");
  nahe(geozentrischeLaenge(planeten.saturn, planeten.erde), 300.5, 0.5, "saturn");
});
