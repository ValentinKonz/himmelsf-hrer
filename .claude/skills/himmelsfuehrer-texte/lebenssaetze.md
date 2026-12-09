# Lebenssätze

Eine feste Bibliothek: für jede Kategorie (Liebe, Weg, Werte) ein Eintrag je Graha und Haus vom
Mondzeichen aus. Der Mond steht vom eigenen Mondzeichen aus immer im 1. Haus; Mond in den Häusern 2
bis 12 gibt es nicht. Das sind 8 × 12 + 1 = 97 Einträge je Kategorie. Der Browser wählt nach dem Geburtshimmel
aus, welche Einträge jemand sieht; der zugehörige Planet leuchtet dabei in der Szene auf.

## Ein Eintrag

- **Satz:** ein Satz, höchstens 25 Wörter, über die Person im Du. Er beschreibt eine Neigung, keine
  Zukunft. Feste Aussagen sind erlaubt (I8), Zusagen bei Geld und Gesundheit nicht.
- **Begründung:** zwei bis vier Sätze. Sie nennt Graha und Haus vom Mondzeichen und leitet den Satz
  aus `docs/wissen/` her. Die Lehre steht als Lehre da („gilt als“).

## Geburt, nicht Transit

Lebenssätze deuten die Stellung bei der Geburt. Grundlage sind das Prinzip des Grahas (03, 13) und
der Lebensbereich des Hauses (04). Die Kurzdeutung aus 07 darf als Themenrahmen für Planet und Haus
dienen, ohne ihre Zeitwörter (Monat, Jahr). Die Gochara-Wertung (günstig, nicht günstig) und die
Wachstumshäuser aus 13 sind Transitlehre und kommen in Lebenssätzen nicht vor. Mond, Rahu und Ketu
haben in 07 keine Kurzdeutung: Für sie tragen nur 03 (Mond: Gefühl, Geist; Nordknoten:
Entwicklungsrichtung, Lernaufgabe; Südknoten: Vertrautes, Gewohntes) und 13, nichts darüber hinaus.

## Kategorien

- **Liebe:** Zuneigung, Partnerschaft, Anziehung, Nähe, wie jemand liebt.
- **Weg:** Richtung, Berufung, wie jemand vorankommt und arbeitet. Der Satz beschreibt eine
  Neigung („Im Beruf überzeugst du durch …“ geht, „Dein Chef schätzt …“ nicht), denn nicht jeder
  hat einen Beruf.
- **Werte:** was jemandem wichtig ist, Besitz und Selbstwert, Haltung.

Jeder Graha in jedem Haus braucht einen Eintrag in jeder Kategorie, auch wenn er klassisch nicht
für dieses Thema steht (Saturn im fünften Haus für Liebe). Dann schlägt die Begründung die Brücke
vom Prinzip des Grahas zur Kategorie, ohne Fakten zu erfinden.

## Proben

- Der Satz passt nicht auch zu einem anderen Graha im selben Haus und nicht zum selben Graha in
  einem anderen Haus.
- Belastende Stellungen (Saturn, Mars, Rahu, Ketu, Sonne) bekommen einen ehrlichen Satz mit
  konstruktiver Seite. Im Grundton bleibt die Bibliothek positiv.
- Kein Kalenderspruch: kein Chiasmus, keine Paarformel aus abstrakten Wörtern, keine gleich gebauten
  Sätze über die Bibliothek hinweg. Sätze unterschiedlich lang und unterschiedlich gebaut.
- Keine Annahmen über Lebensumstände (Kinder, Ehe, eine Arbeitsstelle, ein Partner).

## Ausgabe

Je Kategorie eine JSON-Datei `liebe.json`, `weg.json`, `werte.json`:

```json
[
  { "graha": "Venus", "haus": 7, "satz": "…", "begruendung": "…" }
]
```

Grahas in dieser Reihenfolge: Sonne, Mond, Mars, Merkur, Jupiter, Venus, Saturn, Rahu, Ketu; je Graha
die Häuser 1 bis 12, beim Mond nur Haus 1. Prüfe jede JSON-Datei direkt mit `pruefe-texte`: Es prüft
jeden Eintrag als eigenen Text und die Bibliothek auf gehäuft gleiche Einstiege.
