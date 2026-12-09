# Inhalt und Ton

Regelblatt für alles, was Lesende sehen: Horoskope, Deutungen, Überschriften, Knöpfe, Meldungen.
Die Haltung steht in `AGENTS.md` (H1); hier steht, wie sie umgesetzt wird.

- **I1** Astrologische Fakten (Zeichen und ihre Zeiträume, Planeten, Aspekte, Häuser, Elemente,
  Zuordnungen) stammen ausschließlich aus [`docs/wissen/`](../wissen/README.md). Fehlt dort etwas,
  wird es nicht erfunden, sondern als offener Punkt in `docs/offene-punkte.md` gemeldet.
- **I2** Deutungstexte werden frei formuliert, bleiben aber im Rahmen dessen, was die Wissensbasis
  über die beteiligten Zeichen, Planeten und Aspekte sagt. Eine Deutung widerspricht nie einem
  Fakt aus I1.
- **I3** Keine konkreten medizinischen, rechtlichen oder finanziellen Handlungsanweisungen (etwa
  ein Medikament absetzen, einen Vertrag kündigen, eine bestimmte Anlage kaufen). Die Sterne
  geben Neigungen und Zeitqualitäten an, keine Anweisungen. Das wird in der Rolle formuliert,
  ohne Distanzierung.
- **I4** Keine Ironiesignale in Inhalten: keine Anführungszeichen um Fachbegriffe, kein „angeblich",
  kein „laut Astrologen", keine Emojis mit Zwinkern, keine Hinweise auf Unterhaltungscharakter in
  Horoskoptexten. Rechtlich nötige Hinweise stehen in den Rechtstexten, sachlich formuliert.
- **I5** Horoskopinhalte liegen nicht unter `docs/`, sondern bei der Anwendung. `docs/` beschreibt,
  wie gearbeitet wird.

- **I6** Himmelsführer duzt, auf allen Seiten und in allen Texten in der Rolle.
- **I7** Jeder Satz, der etwas Allgemeines berührt, trägt eine Einzelheit, die nur zu diesem
  Mondzeichen und Zeitraum passt: Planet, Haus oder Datum. Ein Satz, der auf alle passt und keine
  solche Einzelheit hat, wird gestrichen.
- **I8** Feste Aussagen über das Leben sind erlaubt. Bei Geld, Gesundheit und allem Schweren steht
  die Möglichkeitsform, ohne Zusage; über andere Menschen ebenso, und nie über deren Verhalten,
  Gefühle oder Absichten. Tod und Recht sind kein Thema. Geld und Gesundheit werden gedeutet, aber
  nur mit allgemeinen Anregungen, die für jeden unbedenklich sind. Ein- bis zweimal je
  Wochenhoroskop ist eine harmlose, absurd konkrete Vorhersage erlaubt („Am Drucker lernst du eine
  aufregende Person kennen“), nie in diesen Bereichen.
- **I9** Die Wertung der Gochara-Lehre steht in beide Richtungen da, als Aussage der Lehre
  („gilt als“), nie als Urteil. Der Grundton ist positiv, etwa vier von fünf Aussagen; Belastendes
  bekommt immer eine konstruktive Nutzung.
- **I10** Keine Täuschung: Der Text behauptet kein Wissen über die Person, das nicht berechnet ist,
  erzeugt keine Abhängigkeit vom Horoskop und schließt aus dem Alter nicht auf Lebensumstände.
- **I11** Keine KI-Muster: keine Gedankenstriche im Fließtext, keine Ausrufezeichen, kein „nicht
  nur … sondern auch“, keine gleich gebauten Abschnitte. Den vollständigen Katalog und den Stil
  führt der Skill [`.claude/skills/himmelsfuehrer-texte/`](../../.claude/skills/himmelsfuehrer-texte/SKILL.md).
- **I12** Ein Text, der ohne Durchsicht veröffentlicht wird, besteht vorher `pruefe-texte` und eine
  Zweitprüfung: einen eigenen Modellaufruf mit festem Modell, der nur den Text und die Prüfliste aus
  dem Skill bekommt. Die Zweitprüfung besteht vorher ihre festen Gegenproben.
  Ein Nein oder ein Fehler sperrt den Text. Dann erscheint kein neuer Text, und Valentin bekommt eine
  Meldung; der Schreiber bessert nicht nach, bis die Prüfung schweigt.
