import assert from "node:assert/strict";
import { test } from "node:test";
import { MONDBAHN_RADIUS, mondbahnpunkt, szenenabstand, szenenort } from "./geometrie.ts";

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
