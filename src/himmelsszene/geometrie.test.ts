import assert from "node:assert/strict";
import { test } from "node:test";
import { geozentrischeLaenge, MONDBAHN_RADIUS, mondbahnpunkt, szenenabstand, szenenort, zwischenlaenge } from "./geometrie.ts";

const nahe = (ist: number, soll: number, toleranz = 1e-9) =>
  assert.ok(Math.abs(ist - soll) <= toleranz, `${ist} statt ${soll}`);

test("Abstände werden mit der Wurzel gestaucht, die Erde liegt bei 10", () => {
  nahe(szenenabstand(1), 10);
  nahe(szenenabstand(4), 20);
  nahe(szenenabstand(9), 30);
});

test("die Stauchung erhält die Reihenfolge der Bahnen", () => {
  const abstaende = [0.31, 0.47, 0.72, 1, 1.38, 1.67, 4.95, 10.07].map(szenenabstand);
  for (let i = 1; i < abstaende.length; i += 1) assert.ok(abstaende[i] > abstaende[i - 1]);
});

test("Länge 0 zeigt zum Frühlingspunkt auf +x", () => {
  const [x, y, z] = szenenort(0, 0, 10);
  nahe(x, 10);
  nahe(y, 0);
  nahe(z, 0);
});

test("die Länge wächst von Norden gesehen gegen den Uhrzeigersinn", () => {
  const [x, y, z] = szenenort(90, 0, 10);
  nahe(x, 0);
  nahe(y, 0);
  nahe(z, -10);
});

test("nördliche Breite hebt den Ort über die Ekliptik", () => {
  const [x, y, z] = szenenort(0, 30, 10);
  nahe(x, 10 * Math.cos(Math.PI / 6));
  nahe(y, 5);
  nahe(z, 0);
});

test("der Winkel zwischen zwei Längen bleibt in der Szene erhalten", () => {
  const a = szenenort(40, 0, szenenabstand(0.39));
  const b = szenenort(165, 0, szenenabstand(9.5));
  const cos = (a[0] * b[0] + a[2] * b[2]) / (Math.hypot(a[0], a[2]) * Math.hypot(b[0], b[2]));
  nahe((Math.acos(cos) * 180) / Math.PI, 125, 1e-9);
});

test("die Mondbahn schneidet die Ekliptik aufsteigend bei Rahu", () => {
  const rahu = 70;
  const knoten = mondbahnpunkt(rahu, 0);
  const erwartet = szenenort(rahu, 0, MONDBAHN_RADIUS);
  knoten.forEach((wert, i) => nahe(wert, erwartet[i]));
  assert.ok(mondbahnpunkt(rahu, 10)[1] > 0);
  nahe(mondbahnpunkt(rahu, 180)[1], 0);
  // Größte Breite der Mondbahn: 5,145 Grad, ein Viertelumlauf nach dem Knoten.
  nahe(mondbahnpunkt(rahu, 90)[1], MONDBAHN_RADIUS * Math.sin((5.145 * Math.PI) / 180));
});

const ort = (laenge: number, abstand: number, breite = 0) => ({ laenge, breite, abstand });

test("ein äußerer Planet in Opposition steht von der Erde aus der Sonne gegenüber", () => {
  nahe(geozentrischeLaenge(ort(40, 5.2), ort(40, 1)), 40);
});

test("ein innerer Planet zwischen Erde und Sonne steht in Richtung der Sonne", () => {
  nahe(geozentrischeLaenge(ort(40, 0.7), ort(40, 1)), 220);
});

test("ein Planet im gleichen Abstand, ein Viertel voraus, steht 135 Grad von der Erdlänge", () => {
  nahe(geozentrischeLaenge(ort(90, 1), ort(0, 1)), 135);
});

test("die geozentrische Länge rechnet mit wahren Abständen, nicht mit gestauchten", () => {
  // Erde bei 0 Grad, Jupiter bei 90 Grad in 5 AE: wahr atan(5/1) über der Gegenrichtung der Erde.
  nahe(geozentrischeLaenge(ort(90, 5), ort(0, 1)), 180 - (Math.atan(5) * 180) / Math.PI);
});

test("die Breite des Planeten verschiebt seine geozentrische Länge nicht über die Projektion hinaus", () => {
  nahe(geozentrischeLaenge(ort(90, 1 / Math.cos(Math.PI / 3), 60), ort(0, 1)), 135);
});

test("zwischen zwei Längen führt der kurze Weg, auch über null hinweg", () => {
  nahe(zwischenlaenge(350, 30, 0.5), 10);
  nahe(zwischenlaenge(30, 350, 0.25), 20);
  nahe(zwischenlaenge(100, 200, 0), 100);
  nahe(zwischenlaenge(100, 200, 1), 200);
});
