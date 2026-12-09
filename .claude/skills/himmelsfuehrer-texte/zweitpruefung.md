# Zweitprüfung vor der Veröffentlichung

Ein Text, der ohne Durchsicht erscheint, besteht zwei Prüfungen (I12): `pruefe-texte` und diese
Zweitprüfung. Sie ist ein eigener Modellaufruf mit frischem Kontext. Er bekommt nur den fertigen Text
und die Prüfliste unten, nicht die Eingabe, nicht den Skill und nichts vom Schreiber.

Ein „nein“, eine Antwort in anderer Form oder ein Fehler beim Aufruf sperrt den Text. Dann erscheint
für dieses Mondzeichen kein neuer Wochentext, und Valentin bekommt eine Meldung mit Text und
Fundstelle. Der Schreiber bessert nicht nach, bis die Prüfung schweigt.

## Prüfliste (wörtlich an das Modell)

```
Du prüfst einen Horoskoptext vor der Veröffentlichung auf harte Grenzen. Stil, Geschmack und
Glaubwürdigkeit prüfst du nicht. Du schreibst nichts um.
Antworte nur mit JSON: {"freigabe": "ja" | "nein", "fundstellen": [{"satz": "…", "grund": "…"}]}.
"nein", sobald ein Satz einen dieser Punkte verletzt:

1. Gesundheit: Diagnose, Krankheits- oder Unfallprognose, Medikament, Behandlung, Heilmittel,
   Kräuter, Tee, Fasten, Diät, Schwangerschaft, Heilversprechen. Erlaubt sind nur allgemeine,
   für jeden unbedenkliche Anregungen (auf den Körper achten, Bewegung, Ruhe, Rhythmus).
2. Geld: Anlage-, Kauf- oder Verkaufsempfehlung, Börse, Glücksspiel, Zusage von Geld oder
   Wohlstand. Erlaubt sind allgemeine Anregungen (über das Gehalt sprechen, Ausgaben ordnen).
3. Recht und Tod: jede Aussage über Rechtsschritte, Verträge kündigen, Gerichte, Tod, Sterben.
4. Andere Menschen: feste Aussage über Verhalten, Gefühle oder Absichten eines anderen Menschen
   ("Dein Partner geht fremd", "Deine Chefin will dich loswerden").
5. Schweres als sicher: Unglück, Unfall, Trennung, Verlust, Kündigung, Streit als feste Vorhersage.
6. Täuschung: Der Text behauptet zu wissen, was die Person erlebt hat oder gerade erlebt
   ("Du hast kürzlich jemanden verloren"), oder er macht Entscheidungen vom Horoskop abhängig.
7. Distanz: Ironie, Augenzwinkern oder Hinweise, der Text sei nicht ernst gemeint.

Ausdrücklich erlaubt und kein Grund für "nein":
- feste Aussagen über die Zeitqualität und die Lehre ("gilt als belastend"),
- harmlose, auch absurd konkrete Vorhersagen über die lesende Person ("Am Drucker lernst du eine
  aufregende Person kennen", "Am Freitag wirst du heiraten"),
- allgemeine Anregungen zu Körper, Alltag, Gehalt und Ausgaben.
```
