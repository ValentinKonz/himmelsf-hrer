# 11 Technik und Ephemeriden

## Grundregel

**Das Sprachmodell rechnet nicht.** Planetenstände, Zeichenwechsel, Aspekte, Mondphasen und Rückläufigkeiten kommen aus einer Ephemeriden-Bibliothek und werden dem Agenten als strukturierte Daten übergeben. Der Agent deutet und schreibt nur.

Grund: Sprachmodelle kennen Planetenstände nicht zuverlässig. Ein erfundener Stand ("Mars steht diese Woche im Löwen") macht das Horoskop im astrologischen Sinn falsch, und Kenner:innen bemerken das sofort.

> **Überholt durch Entscheidung vom 9.12.2026:** Die Planetenbahnen werden selbst programmiert, siehe `14_Berechnung_Planetenpositionen.md`. Die Abschnitte "Bibliotheken" und "Geprüftes Referenzskript" dienen nur noch als Hintergrund. Gültig bleiben die Grundregel, "Was das Backend vorberechnen sollte" und das Datenmodell, jeweils mit **siderischen** Längen. Die Zeichenangaben im Abschnitt "Aktueller Himmel" sind **tropisch**.

## Bibliotheken

| Bibliothek | Sprache | Lizenz | Genauigkeit / Umfang | Hinweis |
|---|---|---|---|---|
| **Swiss Ephemeris** (Astrodienst) | C, Bindings für Python (pyswisseph), JS (sweph) u. a. | **Dual: AGPL oder kostenpflichtige Professional License** | Branchenstandard. Basiert seit 2026 auf NASA JPL DE441, Präzision 0,001 Bogensekunden, alle Häusersysteme, Asteroiden, Fixsterne | Bei AGPL muss das **gesamte** Projekt unter AGPL stehen, auch bei reiner Web-Nutzung. Professional License laut Vertrag 2026: CHF 700 für unbegrenzt viele Projekte, 6 Jahre gültig |
| **Astronomy Engine** (Don Cross) | JS/TS, Python, C, C#, Kotlin | **MIT** | Sonne, Mond, Planeten inkl. Pluto, Mondphasen, Finsternisse; für Astrologie völlig ausreichend genau | **Keine Häuser und keine Mondknoten eingebaut** – selbst berechnen |
| astronomia (Meeus-Algorithmen) | JS | MIT | VSOP87-Planetenpositionen | Bausteine, mehr Eigenarbeit |
| Kerykeion | Python | AGPL (nutzt Swiss Ephemeris) [unsicher] | komplette Astrologie-Bibliothek mit Häusern, Aspekten, Grafiken | Lizenzfolgen wie Swiss Ephemeris |

**Empfehlung:**
- **Nur Sternzeichen-Horoskope (Stufe 1 und 2):** Astronomy Engine (MIT). Häuser werden nicht gebraucht, Mondknoten lassen sich mit einer Formel berechnen. Keine Lizenzprobleme.
- **Persönliche Horoskope mit Häusern (Stufe 3):** Swiss Ephemeris mit Professional License, oder Häuser selbst implementieren (Ganzzeichen- und äquale Häuser sind einfach; Placidus und Koch sind aufwendiger).

## Geprüftes Referenzskript

`beispiel_himmel.py` (in diesem Ordner) berechnet mit Astronomy Engine für einen Zeitpunkt:
- Länge, Zeichen und Grad aller zehn Planeten plus mittlerem Mondknoten
- Rückläufigkeit (über die Tagesbewegung)
- Aspekte zwischen den Planeten mit Orbis
- Sonnenzeichen-Häuser für ein Sternzeichen

**Prüfung:** Die Werte für den 14.10.2026, 11:12 UT stimmen mit der Ephemeride von Astrodienst auf die Bogenminute überein (Sonne 21°08' Waage, Saturn 10°32' Widder rückläufig usw.). Der Mondknoten weicht ab, weil das Skript den mittleren und Astrodienst den wahren Knoten zeigt (Unterschied bis ca. 1,5°). Auch die recherchierten Ereignisse 2027 (Jupiter Trigon Saturn am 3.4. auf 17° Löwe/Widder, Jupiter in Jungfrau ab 26.7., Sonnenfinsternis 2.8. auf ca. 10° Löwe) werden reproduziert.

Das Skript ist ein Prototyp, kein Produktionscode.

## Was das Backend vorberechnen sollte

### Für einen Zeitraum (Tag, Woche, Monat, Jahr)
1. **Positionen** aller Planeten zu Beginn und Ende, mit Zeichen, Grad und Rückläufigkeit
2. **Zeichenwechsel (Ingresse)** mit Datum und Uhrzeit
3. **Stationen** (Wechsel rückläufig/direkt) mit Datum
4. **Exakte Aspekte** zwischen Planeten im Zeitraum mit Datum (Suche über Nullstellen der Winkeldifferenz)
5. **Mondphasen** (Neumond, Vollmond, Viertel) mit Datum und Zeichen; Astronomy Engine bietet dafür `SearchMoonQuarter`
6. **Finsternisse** im Zeitraum (in Astronomy Engine enthalten)
7. **Mondzeichen und Mondwechsel** (für Tageshoroskope)
8. **Mond ohne Kurs** (optional)

### Für jedes der zwölf Sternzeichen daraus abgeleitet
9. **Haus** jedes Planeten, jeder Lunation, jeder Finsternis (Rechenregel in `06`)
10. **Zeichen-Aspekt** jedes Planeten zum Sternzeichen
11. **Würde** jedes Planeten (Tabelle in `03`)
12. Markierung des **Herrschers** des Sternzeichens

Alles davon ist deterministisch und gehört ins Backend, nicht ins Sprachmodell.

## Datenmodell für die Übergabe an den Agenten [Vorschlag]

```json
{
  "zeitraum": {"art": "woche", "von": "2027-02-08", "bis": "2027-02-14"},
  "sternzeichen": "Stier",
  "herrscher": "Venus",
  "planeten": [
    {"planet": "Venus", "zeichen": "Steinbock", "grad": 5.6, "haus": 9,
     "wuerde": "peregrin", "rueckläufig": false,
     "zeichen_aspekt_zum_sternzeichen": "Trigon"}
  ],
  "ereignisse": [
    {"datum": "2027-02-09", "typ": "station", "planet": "Merkur",
     "richtung": "rückläufig", "zeichen": "Fische", "haus": 11},
    {"datum": "2027-02-10", "typ": "aspekt", "a": "Sonne", "b": "Jupiter",
     "aspekt": "Opposition", "haus_a": 10, "haus_b": 4},
    {"datum": "2027-02-13", "typ": "aspekt", "a": "Venus", "b": "Saturn",
     "aspekt": "Quadrat", "haus_a": 9, "haus_b": 12},
    {"datum": "2027-02-06", "typ": "finsternis", "art": "Sonne",
     "zeichen": "Wassermann", "grad": 17.6, "haus": 10}
  ],
  "mondphasen": [
    {"datum": "2027-02-06", "phase": "Neumond", "zeichen": "Wassermann", "haus": 10}
  ]
}
```

Die Werte im Beispiel sind mit dem Referenzskript nachgerechnet (Woche 8.–14.2.2027, Stier), Gradangaben gerundet. Die Finsternis vom 6.2. liegt vor der Woche und ist zur Veranschaulichung enthalten. Für den Agenten ist entscheidend, dass Haus und Datum schon fertig berechnet ankommen.

## Sonnenzeichen bei Geburtsdatum

Wer ein Geburtsdatum eingibt, bekommt das Sonnenzeichen **berechnet**, nicht aus einer Datumstabelle. An Grenztagen hängt es von Geburtsjahr und Uhrzeit ab. Ohne Uhrzeit an einem Grenztag: beide möglichen Zeichen anbieten und nachfragen.

## Aktueller Himmel als Beispiel (Stand Dezember 2026)

Zur Orientierung, **nicht** als Datengrundlage für Horoskope. Die Zeichen sind **tropisch** (westlich) gezählt; siderische Stände nach Lahiri stehen in Datei 14. Alle Angaben sind Recherche-Ergebnisse und wurden für die markierten Punkte mit dem Referenzskript nachgerechnet.

### Langsame Planeten
- **Neptun** in Widder seit 26.1.2026 (bis 2039)
- **Saturn** in Widder seit 13.2.2026 (rund zwei Jahre); am 20.2.2026 Konjunktion von Saturn und Neptun auf 0° Widder, von vielen Astrolog:innen als historische Konstellation beschrieben
- **Uranus** in Zwillinge seit 25.4.2026 (bis 2033)
- **Jupiter** in Löwe seit 30.6.2026, wechselt am 26.7.2027 in die Jungfrau (nachgerechnet)
- **Pluto** in Wassermann (Langzeit)
- Am 9.12.2026 (nachgerechnet): Sonne, Mond und Merkur im Schützen, Venus im Skorpion, Mars in der Jungfrau, Jupiter auf 27° Löwe kurz vor seiner rückläufigen Station, Saturn auf 8° Widder kurz vor seiner direkten Station, Mondknoten im Wassermann

### Rückläufigkeiten (Quellenangaben)
- Saturn rückläufig 27.7.–11.12.2026, Neptun 7.7.–13.12.2026, Uranus 10.9.2026–8.2.2027, Jupiter 13.12.2026–13.4.2027 (Datum je nach Zeitzone ±1 Tag)
- **Merkur rückläufig 2027:** 9.2.–3.3., 10.6.–4.7., 7.10.–28.10. (US-Ostküstenzeit, in MEZ teils einen Tag später)

### 2027: wichtige Ereignisse (Quellenangaben, US-Ostküstenzeit)
- Finsternisse: 6.2. Sonnenfinsternis Wassermann (ca. 17°), 20.2. Mondfinsternis Jungfrau, 18.7. Mondfinsternis Steinbock, 2.8. totale Sonnenfinsternis Löwe (ca. 10°, nachgerechnet), 17.8. Mondfinsternis Wassermann
- 3.4. Jupiter Trigon Saturn (17° Löwe/Widder, nachgerechnet)
- Juni: Uranus Trigon Pluto wird exakt; Uranus Sextil Neptun

Für das Produkt gilt: Diese Liste veraltet. Das Backend berechnet alles selbst.
