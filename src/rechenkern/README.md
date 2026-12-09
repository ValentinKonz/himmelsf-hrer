# Rechenkern

Eigene Rechenbibliothek für alle astrologischen Größen von Himmelsführer. Sie ist reine Rechnung:
kein Netz, kein Speicher, kein Zugriff auf die Seite, keine Protokollausgabe. Deshalb läuft sie
unverändert im Browser („Dein Himmel"), auf dem Server (Mondkalender, Zeichenseiten) und im
Wochenjob. Geburtsdaten gehen nur als Rückgabewert an den Aufrufer zurück.

Die Typprüfung erzwingt das: `tsconfig.json` kennt nur die Sprachbibliothek, also scheitert jeder
Aufruf von `console`, `fetch`, `localStorage`, `document` oder `process`.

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
- `mondAmGeburtstag(datum, zeitzone?)`: Mondzeichen und Nakshatras im Lauf des Geburtstags mit
  Wechselzeiten; `wechselt` sagt, ob nach der Uhrzeit gefragt werden muss, `zeichenOhneUhrzeit`
  ist das Zeichen mit der längeren Verweildauer.
- `geburtshimmel(angaben)`: Gesamtrechnung für Datum und Uhrzeit, mit Ort auch Lagna und Häuser
  vom Lagna.
- `panchanga(t, zeitzone?)`, `sadeSati(mondzeichen, t)`, `sadeSatiAbschnitte(…)`,
  `vimshottari(…)`, `dashaZu(…)`, `zeichenwechsel(…)`, `stationen(…)`.
- `sonnensystem(t)`: heliozentrische Orte in AE für die 3D-Szene, Ekliptik des Datums.

## Genauigkeit

Gemessen an den Testwerten (Wissensbasis für 1.1.2000, 9.12.2026 und 14.4.2027; NASA JPL Horizons
für 1.8.1987), größte Abweichung der tropischen Länge:

| Sonne | Mond | Merkur | Venus | Mars | Jupiter | Saturn | Uranus | Neptun | Pluto |
|---|---|---|---|---|---|---|---|---|---|
| 0,8′ | 2,9′ | 1,1′ | 0,9′ | 0,7′ | 1,1′ | 1,2′ | 1,3′ | 0,6′ | 0,3′ |

Was das für Zeitpunkte bedeutet:

- Ein Mondwechsel liegt bis zu etwa 6 Minuten neben dem wahren Zeitpunkt. Im Test trifft der
  Wechsel am 1.8.1987 den Wert aus JPL auf die Minute.
- Sonnenwechsel (Sankranti) liegen bis zu etwa 20 Minuten daneben, Saturnwechsel bis zu einem Tag,
  bei einer Station auch mehr, weil Saturn dort fast stillsteht.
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
- Innerhalb der Polarkreise (Breite über 66°) gibt es keinen Aszendenten; die Rechnung wirft.

## Prüfen

`npm run pruefe:rechenkern` prüft Typen und führt die Tests unter `tests/` aus. Jede Testdatei
nennt im Kopf, woher ihre Erwartungswerte stammen.

Node führt die TypeScript-Dateien direkt aus (ab 22.18). Deshalb nur Syntax, die sich durch
Weglassen der Typen entfernen lässt (`erasableSyntaxOnly`), und Importe mit Endung `.ts`. Im
Lovable-Projekt braucht die `tsconfig` dafür `allowImportingTsExtensions`.
