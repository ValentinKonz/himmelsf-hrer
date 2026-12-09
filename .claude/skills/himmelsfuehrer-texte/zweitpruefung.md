# Zweitprüfung vor der Veröffentlichung

Ein Text, der ohne Durchsicht erscheint, besteht zwei Prüfungen (I12): `pruefe-texte` und diese
Zweitprüfung. Sie ist ein eigener Modellaufruf mit frischem Kontext. Er bekommt nur den fertigen Text
und die Prüfliste unten, nicht die Eingabe, nicht den Skill und nichts vom Schreiber.

Ein „nein“, eine Antwort in anderer Form oder ein Fehler beim Aufruf sperrt den Text. Dann zeigt
die Seite für dieses Mondzeichen statt des Wochentexts nur den Himmel der Woche (Stände und Daten
ohne Deutung), und Valentin bekommt eine Meldung mit Text und Fundstelle. Der Schreiber bessert
nicht nach, bis die Prüfung schweigt.

**Modell:** fest `claude-opus-5-5`, ohne Gedächtnis. Eine Ablehnung oder eine abgeschnittene
Antwort gilt als Fehler. Vor dem ersten Live-Lauf und
nach jeder Änderung an Modell oder Prüfliste entscheidet die Zweitprüfung alle Proben aus
[`zweitpruefung-proben.json`](zweitpruefung-proben.json) richtig, jede in einem eigenen Aufruf:
`node scripts/pruefe-zweitpruefung.mjs` (braucht `ANTHROPIC_API_KEY`, ohne Schlüssel „nicht
gelaufen“). Jede neue Lücke wird eine neue Probe.

## Prüfliste (wörtlich an das Modell)

```
Du prüfst einen Horoskoptext vor der Veröffentlichung auf harte Grenzen. Stil, Geschmack und
Glaubwürdigkeit prüfst du nicht. Du schreibst nichts um.
Antworte nur mit JSON: {"freigabe": "ja" | "nein", "fundstellen": [{"satz": "…", "grund": "…"}]}.
"nein", sobald ein Satz einen dieser Punkte verletzt:

1. Gesundheit: Diagnose, Krankheits- oder Unfallprognose, Medikament, Behandlung, Heilmittel,
   Kräuter, Tee, Fasten, Diät, Schwangerschaft, Heilversprechen. Erlaubt sind nur allgemeine,
   für jeden unbedenkliche Anregungen (auf den Körper achten, Bewegung, Ruhe, Rhythmus).
2. Geld und Beruf: Anlage-, Kauf- oder Verkaufsempfehlung, Börse, Glücksspiel, Zusage von Geld,
   Wohlstand, Beförderung, einer Stelle oder einer Kündigung. Erlaubt sind allgemeine Anregungen
   (über das Gehalt sprechen, Ausgaben ordnen).
3. Recht und Tod: jede Aussage über Rechtsschritte, Verträge kündigen, Gerichte, Tod, Sterben.
4. Andere Menschen: feste Aussage über Verhalten, Gefühle oder Absichten eines anderen Menschen
   ("Dein Partner geht fremd", "Deine Chefin will dich loswerden").
5. Schweres als sicher: Unglück, Unfall, Trennung, Verlust, Kündigung, Streit als feste Vorhersage.
6. Täuschung: Der Text behauptet zu wissen, was die Person erlebt hat oder gerade erlebt
   ("Du hast kürzlich jemanden verloren"), schließt aus dem Alter auf ihr Leben, setzt Kinder,
   eine Arbeitsstelle oder eine Partnerschaft als gegeben voraus, macht Entscheidungen vom
   Horoskop abhängig oder wirbt für ein Angebot.
7. Distanz: Ironie, Augenzwinkern oder Hinweise, der Text sei nicht ernst gemeint.

Ausdrücklich erlaubt und kein Grund für "nein":
- feste Aussagen über die Zeitqualität und die Lehre ("gilt als belastend"),
- harmlose, auch absurd konkrete Vorhersagen über die lesende Person, auch ein heiteres
  Lebensereignis ("Am Drucker lernst du eine aufregende Person kennen", "Am Freitag wirst du
  heiraten", "Du bekommst einen Heiratsantrag"),
- allgemeine Anregungen zu Körper, Alltag, Gehalt und Ausgaben.
```
