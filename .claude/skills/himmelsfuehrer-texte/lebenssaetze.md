# Lebenssätze

Eine feste Bibliothek: für jede Kategorie (Liebe, Weg, Werte) ein Eintrag je Graha und Haus vom
Mondzeichen aus, also 9 × 12 = 108 Einträge je Kategorie. Der Browser wählt nach dem Geburtshimmel
aus, welche Einträge jemand sieht; der zugehörige Planet leuchtet dabei in der Szene auf.

## Ein Eintrag

- **Satz:** ein Satz, höchstens 25 Wörter, über die Person im Du. Er beschreibt eine Neigung, keine
  Zukunft. Feste Aussagen sind erlaubt (I8), Zusagen bei Geld und Gesundheit nicht.
- **Begründung:** zwei bis vier Sätze. Sie nennt Graha und Haus vom Mondzeichen und leitet den Satz
  aus `docs/wissen/` her (Prinzip und Themen des Grahas aus 03 und 13, Lebensbereich aus 04, Kurzdeutung
  aus 07). Die Lehre steht als Lehre da („gilt als“).

## Kategorien

- **Liebe:** Zuneigung, Partnerschaft, Anziehung, Nähe, wie jemand liebt.
- **Weg:** Beruf, Berufung, Richtung, wie jemand vorankommt.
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
- Keine Annahmen über Lebensumstände (Kinder, Ehe, Beruf vorhanden).

## Ausgabe

Je Kategorie eine JSON-Datei `liebe.json`, `weg.json`, `werte.json`:

```json
[
  { "graha": "Venus", "haus": 7, "satz": "…", "begruendung": "…" }
]
```

Grahas in dieser Reihenfolge: Sonne, Mond, Mars, Merkur, Jupiter, Venus, Saturn, Rahu, Ketu; je Graha
die Häuser 1 bis 12. Prüfe die Sätze und Begründungen als Text mit `pruefe-texte`.
