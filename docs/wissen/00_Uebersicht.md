# Wissensbasis Horoskop-Agent – Übersicht

Stand der Recherche: 9. Dezember 2026

## Zweck

Diese Dateien sind die Wissensgrundlage für einen KI-Agenten, der Horoskope schreibt. Er soll das **innerhalb des astrologischen Weltbilds ernsthaft** tun: Jede Aussage soll sich auf eine echte Himmelskonstellation zurückführen lassen, und zwar so, wie praktizierende Astrolog:innen sie deuten. Ausgedachte Texte, die zu jedem Sternzeichen passen könnten, sind ausdrücklich nicht das Ziel.

Die Wissensbasis beschreibt Astrologie als Deutungssystem. Ob Astrologie wirkt, ist eine andere Frage. Der Stand der Forschung dazu steht in `10_Wissenschaftlicher_Stand.md`.

## Getroffene Entscheidungen (9.12.2026)

1. **Siderischer Tierkreis nach Lahiri**, Orientierung an der indischen Tradition (Jyotish). Details in `13_Siderisch_und_Jyotish.md`. Wo ältere Dateien tropische Daten nennen (`01`, `02`, `11`), gilt `13`.
2. **Planetenbahnen werden selbst programmiert**, ohne Astrologie- oder Astronomie-Bibliothek. Spezifikation und Testwerte in `14_Berechnung_Planetenpositionen.md`.

## Die wichtigste Erkenntnis für den Bau

**Ein ernsthaftes Horoskop entsteht aus berechneten Planetenständen, nicht aus Fantasie.** Astrolog:innen berechnen zuerst, wo die Planeten im Betrachtungszeitraum stehen, welche Winkel sie bilden und in welches "Haus" sie für das jeweilige Zeichen fallen. Erst danach wird gedeutet und formuliert. Siehe `06_Horoskoparten_und_Methoden.md`.

Daraus folgt für die Architektur:

1. **Rechnen** übernimmt der eigene Code (`14`), nicht das Sprachmodell.
2. **Deuten und Schreiben** übernimmt der Agent, mit dieser Wissensbasis als Regelwerk.
3. Das Sprachmodell darf **niemals Planetenstände erfinden oder aus dem Gedächtnis schätzen**.

## Aufbau

| Datei | Inhalt |
|---|---|
| `01_Grundlagen_und_Geschichte.md` | Selbstverständnis der Astrologie, Geschichte, tropischer und siderischer Tierkreis, Entstehung des Zeitungshoroskops |
| `02_Tierkreiszeichen.md` | Die 12 Zeichen mit Element, Modalität, Herrscher, Themen, Licht- und Schattenseiten (Daten dort tropisch, siderische Daten in `13`) |
| `03_Planeten.md` | Planeten mit Bedeutung, Tempo, Würden, Rückläufigkeit, Mondknoten |
| `04_Haeuser.md` | Die 12 Häuser als Lebensbereiche, Häusersysteme, Achsen |
| `05_Aspekte.md` | Westliche Aspekte, Orben, Deutungslogik (Jyotish-Aspekte in `13`) |
| `06_Horoskoparten_und_Methoden.md` | Geburtshoroskop, Transite, Progressionen, **Methode für Zeichen-Horoskope**, Tages- bis Jahreshoroskop |
| `07_Deutung_und_Schreibregeln.md` | Wie man Faktoren gewichtet, kombiniert und in Text übersetzt |
| `08_Schulen_und_Traditionen.md` | Klassische, psychologische und deutschsprachige Schulen, vedische Astrologie |
| `09_Ethik_und_Grenzen.md` | Berufsethik der Astrologie, was der Agent nie tun darf |
| `10_Wissenschaftlicher_Stand.md` | Studienlage, Barnum-Effekt, Gegenpositionen |
| `11_Technik_und_Ephemeriden.md` | Was vorberechnet wird, Datenmodell für den Agenten, Beispiel-Himmel 2026/27 (Bibliotheksteil überholt) |
| `12_Quellen.md` | Alle verwendeten Quellen |
| `13_Siderisch_und_Jyotish.md` | Lahiri-Ayanamsa, siderische Zeichendaten, Mondzeichen, Grahas, Drishti, Gochara, Nakshatras, Panchanga, Dasha |
| `14_Berechnung_Planetenpositionen.md` | Spezifikation für den eigenen Rechencode, Formeln, Testwerte, Fehlerquellen |
| `beispiel_himmel.py` | Prüfreferenz: unabhängiges Rechenskript, mit dem die Testwerte in `14` erzeugt wurden. Nicht Teil des Produkts. |

## Kennzeichnung von Unsicherheit

- **[unsicher]** markiert Angaben, die nicht durch die Recherche belegt sind oder in der Astrologie selbst umstritten sind.
- **[Konvention]** markiert Festlegungen, die Schulen unterschiedlich handhaben. Hier muss für das Produkt eine Entscheidung getroffen werden.
- Alles ohne Markierung ist entweder breit geteiltes astrologisches Grundwissen oder in `12_Quellen.md` belegt.

## Offene Produktentscheidungen

1. **Ausgangspunkt der Horoskope: siderisches Sonnenzeichen oder siderisches Mondzeichen?** Die indische Tradition liest Transite vom Mondzeichen aus. Wer sich auf sie beruft, sollte das übernehmen. Siehe `13`, Abschnitt 4. **Wichtigste offene Frage.**
2. **Deutungsrahmen:** westliche Deutung (Uranus, Neptun, Pluto, westliche Aspekte) oder Jyotish-Deutung (neun Grahas, Drishti, Gochara-Regeln)? Hängt an Frage 1. Gemischte Systeme sind möglich, müssen auf der Website aber ehrlich benannt werden.
3. **Nur Zeichen-Horoskope oder auch persönliche Horoskope** mit Geburtszeit und Geburtsort?
4. **Transparenz**: Nennt der Text die zugrunde liegende Konstellation? Empfehlung: ja, kurz.
