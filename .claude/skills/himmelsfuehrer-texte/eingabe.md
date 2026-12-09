# Eingabe für das Wochenhoroskop

Der Rechenkern liefert je Woche und Mondzeichen ein JSON-Objekt. Du rechnest nichts selbst nach
und ergänzt nichts aus dem Gedächtnis. Was nicht in der Eingabe steht, kommt im Text nicht vor.

```json
{
  "woche": { "von": "2026-12-07", "bis": "2026-12-13" },
  "stichtag": "2026-12-09T12:00:00Z",
  "mondzeichen": { "name": "Jungfrau", "sanskrit": "Kanya", "herrscher": "Merkur" },
  "grahas": [
    { "name": "Mond", "zeichen": "Jungfrau", "grad": "…", "nakshatra": "…", "haus": 1,
      "rueckläufig": false, "wuerde": null, "gochara": "" },
    { "name": "Saturn", "zeichen": "Fische", "grad": "13° 42′", "nakshatra": "Uttara Bhadrapada",
      "haus": 7, "rueckläufig": true, "wuerde": null, "gochara": "nicht günstig",
      "hinweis": "direktläufig ab 11.12." }
  ],
  "blicke": [
    { "von": "Saturn", "blick": 7, "auf_haus": 1, "auf_zeichen": "Jungfrau", "gilt_als": "belastend" },
    { "von": "Jupiter", "blick": 5, "auf_haus": 4, "gilt_als": "fördernd" }
  ],
  "ereignisse": [
    { "datum": "2026-12-11", "typ": "station", "graha": "Saturn", "richtung": "direktläufig", "haus": 7 },
    { "datum": "2026-12-09", "typ": "neumond", "zeichen": "Skorpion", "haus": 3 }
  ],
  "doppeltransit": [4],
  "sade_sati": null,
  "vorwochen": ["Text der Vorwoche …"]
}
```

- `grad` und `nakshatra` gelten für den `stichtag`. Im Text immer mit Stichtag nennen.
- `haus` ist vom Mondzeichen aus gezählt (Ganzzeichenhäuser).
- `grahas` enthält alle neun Grahas einschließlich Mond (immer Haus 1). Rahu und Ketu sind die
  mittleren Mondknoten und laufen immer rückläufig.
- `wuerde` ist „eigenes Zeichen“, „Erhöhung“, „Fall“ oder `null`.
- `gochara` ist die Einordnung der Gochara-Tabelle (docs/wissen, Datei 13): „günstig“,
  „nicht günstig“ oder leer, wo die Wissensbasis nichts sagt oder ihre Angabe als unsicher markiert.
- `gilt_als` gibt die Lehre zu Blicken wieder: Jupiter fördernd, Saturn und Mars belastend, alle
  anderen leer.
- `hinweis` ist ein kurzer Zusatz des Rechenkerns (Ende einer Rückläufigkeit), `auf_zeichen` das
  Zeichen des Hauses, auf das ein Blick fällt.
- `sade_sati` ist `null` oder `{ "phase": 1 | 2 | 3, "haus": 12 | 1 | 2 }`, wenn Saturn im 12., 1.
  oder 2. Haus steht.
- `ereignisse` enthält Stationen, Zeichenwechsel, Neu- und Vollmonde mit Datum. Alle Daten und
  Uhrzeiten sind deutsche Zeit (Europe/Berlin).
- `vorwochen` enthält die Texte der letzten Wochen für dieses Mondzeichen, damit du dich nicht
  wiederholst.
