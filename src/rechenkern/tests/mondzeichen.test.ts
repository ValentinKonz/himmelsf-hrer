// Mondzeichen am Geburtstag mit Erkennung des Zeichenwechsels.
//
// 1.8.1987 (Europe/Berlin, MESZ): Nach NASA JPL Horizons steht der Mond um 12:00 UT auf 202,94498°
// und um 15:00 UT auf 204,54482° tropisch. Die Grenze Jungfrau/Waage liegt siderisch bei 180°,
// tropisch bei 180° + 23,68352° = 203,68352°. Linear dazwischen: 12:00 UT + 1,3849 h = 13:23 UT
// (15:23 MESZ). Schlyter darf beim Mond 0,05° abweichen, das sind bei 0,53°/h rund 6 Minuten.
// Der Tag läuft von 31.7. 22:00 UT bis 1.8. 22:00 UT: 15,4 h Jungfrau, 8,6 h Waage.
//
// 1.1.2000 (MEZ): Mond um 12:00 UT auf 19,47° Waage (Wissensbasis), höchstens rund 7° Bewegung in
// den zwölf Stunden davor und danach, also kein Wechsel.
//
// 9.12.2026 (MEZ): Mond um 12:00 UT auf 28,26° Skorpion (Wissensbasis), bei rund 0,55° pro Stunde
// Wechsel in den Schützen gegen 15 Uhr UT. Der Tag läuft von 8.12. 23:00 UT bis 9.12. 23:00 UT:
// rund 16 h Skorpion, 8 h Schütze.
//
// Regel ohne Uhrzeit: Rückfrage „vor" oder „nach" dem Wechsel, bei „weiß ich nicht" das Zeichen
// mit der längeren Verweildauer (Valentins Designentscheidung zur Rückfrage).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mondAmGeburtstag, mondzeichenOhneUhrzeit } from "../index.ts";
import { zeitNahe } from "./hilfen.ts";

describe("mondAmGeburtstag", () => {
  it("1.8.1987: Wechsel Jungfrau → Waage gegen 15:23 MESZ", () => {
    const g = mondAmGeburtstag({ jahr: 1987, monat: 8, tag: 1 });
    assert.equal(g.zeitzone, "Europe/Berlin");
    assert.equal(g.tagesbeginn.toISOString(), "1987-07-31T22:00:00.000Z");
    assert.equal(g.tagesende.toISOString(), "1987-08-01T22:00:00.000Z");
    assert.equal(g.wechselt, true);
    assert.deepEqual(g.zeichen.map((a) => a.nr), [6, 7]);
    assert.ok(g.wechselzeit);
    zeitNahe(g.wechselzeit, "1987-08-01T13:23:00Z", 8, "Wechselzeit");
    assert.equal(g.zeichen[0].bis.getTime(), g.wechselzeit.getTime());
    assert.equal(g.zeichen[1].von.getTime(), g.wechselzeit.getTime());
  });
  it("1.8.1987 ohne Uhrzeit: vor → Jungfrau, nach → Waage, weiß nicht → Jungfrau (15,4 h)", () => {
    const g = mondAmGeburtstag({ jahr: 1987, monat: 8, tag: 1 });
    assert.equal(mondzeichenOhneUhrzeit(g, "vor"), 6);
    assert.equal(mondzeichenOhneUhrzeit(g, "nach"), 7);
    assert.equal(mondzeichenOhneUhrzeit(g, "weiss-nicht"), 6);
    assert.equal(mondzeichenOhneUhrzeit(g), 6);
  });
  it("1.1.2000: kein Wechsel, Waage", () => {
    const g = mondAmGeburtstag({ jahr: 2000, monat: 1, tag: 1 });
    assert.equal(g.wechselt, false);
    assert.deepEqual(g.zeichen.map((a) => a.nr), [7]);
    assert.equal(g.wechselzeit, null);
    for (const antwort of ["vor", "nach", "weiss-nicht"] as const) assert.equal(mondzeichenOhneUhrzeit(g, antwort), 7);
  });
  it("9.12.2026: Skorpion → Schütze, ohne Uhrzeit Skorpion", () => {
    const g = mondAmGeburtstag({ jahr: 2026, monat: 12, tag: 9 }, "Europe/Berlin");
    assert.deepEqual(g.zeichen.map((a) => a.nr), [8, 9]);
    assert.equal(mondzeichenOhneUhrzeit(g), 8);
  });
  it("die Zeichen decken den ganzen Tag lückenlos ab", () => {
    const g = mondAmGeburtstag({ jahr: 1987, monat: 8, tag: 1 });
    assert.equal(g.zeichen[0].von.getTime(), g.tagesbeginn.getTime());
    assert.equal(g.zeichen.at(-1)!.bis.getTime(), g.tagesende.getTime());
  });
  it("ohne Uhrzeit gibt es kein Nakshatra: das Ergebnis enthält nur Zeichen", () => {
    const g = mondAmGeburtstag({ jahr: 1987, monat: 8, tag: 1 });
    assert.deepEqual(Object.keys(g).sort(), ["tagesbeginn", "tagesende", "wechselt", "wechselzeit", "zeichen", "zeitzone"]);
  });
  it("Tag der Zeitumstellung hat 23 Stunden", () => {
    const g = mondAmGeburtstag({ jahr: 2026, monat: 3, tag: 29 });
    assert.equal(g.tagesende.getTime() - g.tagesbeginn.getTime(), 23 * 3600_000);
  });
});
