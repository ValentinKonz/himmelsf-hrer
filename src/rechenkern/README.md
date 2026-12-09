# Rechenkern

Eigene Rechenbibliothek für alle astrologischen Größen von Himmelsführer. Sie ist reine Rechnung:
kein Netz, kein Speicher, kein Zugriff auf die Seite, keine Protokollausgabe. Deshalb läuft sie
unverändert im Browser („Dein Himmel"), auf dem Server (Mondkalender, Zeichenseiten) und im
Wochenjob. Geburtsdaten gehen nur als Rückgabewert an den Aufrufer zurück.

Die Typprüfung erzwingt das: `tsconfig.json` kennt nur die Sprachbibliothek, also scheitert jeder
Aufruf von `console`, `fetch`, `localStorage`, `document` oder `process`. Fehlermeldungen nennen
keine Geburtsdaten, Orte oder Zeitzonen, weil sie beim Aufrufer in Protokollen landen können.

## Verfahren

| Größe | Verfahren | Quelle |
|---|---|---|
| Sonne, Mond, Merkur bis Neptun | Bahnelemente und Störungsterme nach Paul Schlyter | Wissensbasis 14 |
| Pluto | Schlyters Kurvenanpassung | Wissensbasis 14 |
| Rahu, Ketu | mittlerer Mondknoten nach Meeus, Ketu = Rahu + 180° | Wissensbasis 14 |
| Ayanamsha | Lahiri linear: 23,857° zu J2000, 50,29″ pro Jahr | Wissensbasis 13 und 14 |
| Zeichen, Nakshatra, Häuser | 30°-Zeichen, 13°20′-Nakshatras, Ganzzeichenhäuser | Wissensbasis 13 |
| Aszendent (Lagna) | Sternzeit nach IAU 1982 (Meeus 12.4), Formel aus Wissensbasis 14 | Wissensbasis 14 |
| Vimshottari Dasha | Herrscher des Geburts-Nakshatras, Rest nach Mondstand | Wissensbasis 13 |
| Sade Sati | Saturn im 12., 1. oder 2. Zeichen vom Mondzeichen | Wissensbasis 13 |
| Panchanga | Tithi, Nakshatra, Vara, Yoga | Wissensbasis 13 und 14 |
| Zeitzonen | IANA-Datenbank über `Intl`, Umrechnung selbst geschrieben | Architektur, Frage 7 |

Ohne Ort gilt `Europe/Berlin`. Eine Ortszeit, die es wegen der Zeitumstellung nicht oder doppelt
gab, meldet `ortszeitZuUt` mit `eindeutigkeit: "luecke"` oder `"mehrdeutig"`; die Seite fragt dann
nach.

## Schnittstelle

Alles kommt aus `index.ts`. Die wichtigsten Einstiege:

- `himmel(t)`: die neun Grahas mit tropischer und siderischer Länge, Zeichen, Nakshatra,
  Tagesbewegung und Rückläufigkeit; mit `{ westliche: true }` zusätzlich Uranus, Neptun, Pluto.
- `mondAmGeburtstag(datum, zeitzone?)` und `mondzeichenOhneUhrzeit(geburtstag, antwort?)`: für
  Geburten ohne Uhrzeit, siehe unten.
- `geburtshimmel(angaben)`: Gesamtrechnung für Datum und Uhrzeit mit Nakshatra und Dasha, mit Ort
  auch Lagna und Häuser vom Lagna.
- `panchanga(t, zeitzone?)`, `sadeSati(mondzeichen, t)`, `sadeSatiAbschnitte(…)`,
  `vimshottari(…)`, `dashaZu(…)`, `zeichenwechsel(…)`, `stationen(…)`.
- `szenenstand(t)`: Datenform der 3D-Szene: Merkur bis Saturn heliozentrisch (AE), Mond und Rahu
  geozentrisch, tropisch in der Ekliptik des Datums, dazu das Ayanamsha; rund 12 µs je Aufruf.

## Geburt ohne Uhrzeit

Ohne Uhrzeit gibt der Kern nur das Mondzeichen an. Wechselt der Mond am Geburtstag das Zeichen
(`wechselt`, `wechselzeit`), fragt die Seite, ob die Geburt vor oder nach dem Wechsel lag; bei
„weiß ich nicht" gilt das Zeichen, in dem der Mond an diesem Tag länger stand. Nakshatra, Dasha
und Lagna gibt es nur mit Uhrzeit, weil der Mond in einer Stunde rund ein halbes Grad weiterläuft
und ein Nakshatra nur 13°20′ breit ist. Die Regel folgt der Wissensbasis (13, Abschnitt 4) und
Valentins Designentscheidung zur Rückfrage.

## Genauigkeit

Größte Abweichung der tropischen Länge, gemessen gegen NASA JPL Horizons an fünf Zeitpunkten
zwischen 1900 und 2099 (1.1.1900, 15.6.1950, 1.8.1987, 1.3.2045, 1.12.2099) und gegen die
Testwerte der Wissensbasis (2000, 2026, 2027):

| Sonne | Mond | Merkur | Venus | Mars | Jupiter | Saturn | Uranus | Neptun | Pluto |
|---|---|---|---|---|---|---|---|---|---|
| 0,8′ | 2,9′ | 1,1′ | 0,9′ | 0,7′ | 1,1′ | 2,6′ | 1,3′ | 1,1′ | 1,4′ |

Saturn liegt um 2045 bei 2,6′ und damit über der Toleranz der Wissensbasis (0,03° = 1,8′); das ist
die Grenze von Schlyters Störungstermen. Die Testwerte der Wissensbasis trifft der Kern innerhalb
ihrer Toleranzen. `tests/genauigkeit.test.ts` hält die ungünstigsten
Fälle fest.

Was das für Zeitpunkte bedeutet:

- Ein Mondwechsel liegt bis zu etwa 6 Minuten neben dem wahren Zeitpunkt. Im Test trifft der
  Wechsel am 1.8.1987 den Wert aus JPL auf die Minute.
- Sonnenwechsel (Sankranti) liegen bis zu etwa 25 Minuten daneben, Saturnwechsel bis zu rund
  eineinhalb Tagen, bei einer Station auch mehr, weil Saturn dort fast stillsteht.
- Eine Viertelstunde Unsicherheit in der Geburtszeit verschiebt den Aszendenten im Mittel um rund
  4°; die Rechnung selbst trägt nur etwa 0,01° bei (Nutation fehlt).

Nicht enthalten, zusammen meist unter 1′: Nutation, Aberration, Lichtlaufzeit, ΔT.

## Konventionen und offene Stellen

- Rahu und Ketu sind der mittlere Knoten. Der wahre Knoten weicht bis etwa 1,5° ab; beide sind in
  Indien in Gebrauch.
- Lahiri linear weicht von der exakten Lahiri-Definition um Bogensekunden ab.
- Ein Dasha-Jahr hat 365,25 Tage; andere Schulen rechnen mit 360 oder 365,2422 Tagen.
- Panchanga gilt für den übergebenen Zeitpunkt. Den Tag mit dem Sonnenaufgang beginnen zu lassen
  ist noch nicht entschieden; der Mondkalender übergibt bis dahin 6 Uhr Ortszeit Berlin.
- Karana, Namen der Tithis und Yogas sowie Würden fehlen, weil die Wissensbasis sie nicht belegt.
- Nakshatra-Herrscher, Vimshottari und die Lagna-Formel sind in der Wissensbasis als Grundwissen
  markiert. Die Tests prüfen Lagna an der Definition (Punkt am Osthorizont), Dasha an einer
  Handrechnung aus dem JPL-Mondstand.
- Gültig von 1800 bis 2100; außerhalb wirft die Rechnung einen Fehler.
- Jenseits von 66° Breite gibt es keinen Aszendenten; die Rechnung wirft. Geburten etwa in
  Nordnorwegen oder Lappland brauchen dafür einen Text auf der Seite.

## Prüfen

`npm run pruefe:rechenkern` prüft die Typen des Kerns (ohne Node- und Browser-Typen) und der Tests
(mit Node-Typen) und führt die Tests unter `tests/` aus. Jede Testdatei
nennt im Kopf, woher ihre Erwartungswerte stammen.

Node führt die TypeScript-Dateien direkt aus (ab 22.18). Deshalb nur Syntax, die sich durch
Weglassen der Typen entfernen lässt (`erasableSyntaxOnly`), und Importe mit Endung `.ts`. Im
Lovable-Projekt braucht die `tsconfig` dafür `allowImportingTsExtensions`.
