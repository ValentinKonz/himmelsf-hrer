# Eingabe für das Wochenhoroskop

Der Rechenkern liefert je Woche und Mondzeichen ein JSON-Objekt. Du rechnest nichts selbst nach
und ergänzt nichts aus dem Gedächtnis. Was nicht in der Eingabe steht, kommt im Text nicht vor.

```json
{
  "woche": { "von": "2026-12-07", "bis": "2026-12-13" },
  "stichtag": "2026-12-09T12:00:00Z",
  "mondzeichen": { "name": "Jungfrau", "sanskrit": "Kanya", "herrscher": "Merkur" },
  "grahas": [
    { "name": "Saturn", "zeichen": "Fische", "grad": "13° 42′", "nakshatra": "Uttara Bhadrapada",
      "haus": 7, "rueckläufig": true, "wuerde": null, "gochara": "nicht günstig" }
  ],
  "blicke": [
    { "von": "Saturn", "blick": 7, "auf_haus": 1, "gilt_als": "belastend" },
    { "von": "Jupiter", "blick": 5, "auf_haus": 4, "gilt_als": "fördernd" }
  ],
  "ereignisse": [
    { "datum": "2026-12-11", "typ": "station", "graha": "Saturn", "richtung": "direktläufig", "haus": 7 },
    { "datum": "2026-12-09", "typ": "neumond", "zeichen": "Skorpion", "haus": 3 }
  ],
  "doppeltransit": [4],
  "vorwochen": ["Text der Vorwoche …"]
}
```

- `grad` und `nakshatra` gelten für den `stichtag`. Im Text immer mit Stichtag nennen.
- `haus` ist vom Mondzeichen aus gezählt (Ganzzeichenhäuser).
- `gochara` ist die Einordnung der Gochara-Tabelle (docs/wissen, Datei 13): „günstig“,
  „nicht günstig“ oder leer, wo die Wissensbasis nichts sagt.
- `gilt_als` gibt die Lehre zu Blicken wieder: Jupiter fördernd, Saturn und Mars belastend.
- `ereignisse` enthält Stationen, Zeichenwechsel, Neu- und Vollmonde mit Datum.
- `vorwochen` enthält die Texte der letzten Wochen für dieses Mondzeichen, damit du dich nicht
  wiederholst.
