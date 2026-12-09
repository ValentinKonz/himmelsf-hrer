// Namen und Herrscher gegen die Tabellen der Wissensbasis (Datei 13, Abschnitte 3 und 7).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { GRAHAS, NAKSHATRAS, ZEICHEN } from "../index.ts";

describe("Tabellen", () => {
  it("zwölf Zeichen mit Sanskrit-Namen", () => {
    assert.deepEqual(ZEICHEN.map((z) => `${z.nr} ${z.name} ${z.sanskrit}`), [
      "1 Widder Mesha", "2 Stier Vrishabha", "3 Zwillinge Mithuna", "4 Krebs Karka",
      "5 Löwe Simha", "6 Jungfrau Kanya", "7 Waage Tula", "8 Skorpion Vrischika",
      "9 Schütze Dhanu", "10 Steinbock Makara", "11 Wassermann Kumbha", "12 Fische Meena",
    ]);
  });
  it("27 Nakshatras mit Herrschern", () => {
    assert.equal(NAKSHATRAS.length, 27);
    assert.deepEqual(NAKSHATRAS[0], { nr: 1, name: "Ashwini", herrscher: "Ketu" });
    assert.deepEqual(NAKSHATRAS[13], { nr: 14, name: "Chitra", herrscher: "Mars" });
    assert.deepEqual(NAKSHATRAS[17], { nr: 18, name: "Jyeshtha", herrscher: "Merkur" });
    assert.deepEqual(NAKSHATRAS[26], { nr: 27, name: "Revati", herrscher: "Merkur" });
  });
  it("neun Grahas", () => {
    assert.deepEqual([...GRAHAS], ["Sonne", "Mond", "Mars", "Merkur", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"]);
  });
});
