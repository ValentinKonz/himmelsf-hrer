# AGENTS.md – globaler Vertrag

Gilt für jede KI und jeden Agenten in diesem Repository.

## Haltung

**H1** Himmelsführer nimmt Astrologie vollständig ernst. In allem, was Lesende sehen, gibt es
keine Ironiesignale, kein Augenzwinkern und keine Distanzierung. Code, Commits und Doku behandeln
die Fachlichkeit ebenso ernst, ohne Spott in Kommentaren. Fachliche Bewertungen zu Technik,
Sicherheit und Recht bleiben sachlich: Prüfer und IT widersprechen offen, wo es nötig ist.
Rechtstexte (Impressum, Datenschutz) sind sachlich, nicht in der Rolle.

## Vorrang und Kontext

**V1** Bei Widerspruch gilt: diese Datei → Regelblatt unter `docs/regeln/` → ADR. Danach der Code
vor älterer Dokumentation. Abweichungen zwischen Code und Doku werden offen benannt.

**V2** Erst [`docs/README.md`](docs/README.md) lesen, dann nur das Regelblatt, das die Aufgabe
berührt. Verlinkte Dokumente nicht vorsorglich laden, `docs/archiv/` nie ohne konkrete Frage.

## Regeln für jede Änderung

- **A1** Ursache vor Symptom. Erst reproduzieren, dann beheben. Kein Kaschieren mit Zeitverzug,
  leerem `catch` oder hartkodierter Umgehung.
- **A2** Kleinste korrekte Änderung. Bestehende Namen und Muster übernehmen, keine unbeteiligten
  Umformatierungen.
- **A3** Keine Abkürzung als Endlösung. Bewusste Schulden nur vereinbart und als offener Punkt.
- **A4** Ein nicht-trivialer Fehler bekommt einen Test, der ohne den Fix scheitert.
- **A5** Doku im selben PR nachziehen. Eine nachweislich falsche Angabe wird sofort korrigiert,
  nicht gemeldet. Offenes steht nur in [`docs/offene-punkte.md`](docs/offene-punkte.md).
- **A6** Kommentare und Regeln erklären, Commits erzählen. Kein Datum, kein Änderungsvermerk,
  keine Chronik in Regeln, Kommentaren und den Pflichtdateien (`CLAUDE.md`, diese Datei,
  `docs/README.md`, `docs/durchsetzung.md`, `docs/wissen/README.md`, `docs/regeln/`); das gehört
  in Commit oder PR.
- **A7** Keine Geheimnisse (Schlüssel, Tokens) im Repo oder im Browser-Code.
- **A8** Öffentliche Links bleiben gültig. Wer eine Adresse ändert, leitet die alte weiter.

## Wie Regeln entstehen

- **R1** Eine neue Regel nur aus Anlass: ein passierter Fehler oder eine Entscheidung von
  Valentin. Der Anlass steht im PR-Text, eine längere Herleitung in einem ADR unter `docs/adr/`.
- **R2** Jede Regel trägt eine ID (`**X1**`) und hat eine Zeile in
  [`docs/durchsetzung.md`](docs/durchsetzung.md): welches Gate sie hält oder ehrlich „nur Review".
  Regeln stehen nur hier und in `docs/regeln/`; Verweise auf eine Regel stehen ohne Fettdruck.
  Skills unter `.claude/skills/` setzen Regeln als Anleitung um und schaffen keine neuen.
  Wer eine Regel streicht, verschiebt ihre Zeile nach „Gestrichen" und verlinkt ein ADR, das sie
  mit „gestrichen" und Grund nennt.
- **R3** Budgets: diese Datei 6 KB, `CLAUDE.md` 1 KB, Landkarte 3 KB, Regelblatt 5 KB, Lesepfad
  (`CLAUDE.md`, diese Datei, Landkarte und ein Regelblatt) 12 KB; dazu Durchsetzung 6 KB,
  Wissensindex 3 KB, ADR 4 KB, Backlog 20 KB, je Skill 40 KB. Ist ein Budget voll, ersetzt eine neue Regel eine alte.
  Budgets und Prüfskripte ändert nur ein PR, den Valentin freigibt.
- **R4** `docs/wissen/` ist Fachquelle, kein Regelort. Agenten schreiben dort nur in Valentins
  Auftrag.

## Bauablauf

- **B1** Wer baut, prüft sich nicht selbst. Nach dem Bau prüft ein Agent mit frischem Kontext
  ([`.claude/agents/reviewer.md`](.claude/agents/reviewer.md)). Er bekommt Auftrag, Diff und die
  betroffenen Regelblätter, kein Fazit des Baumeisters. Hält der Baumeister einen Muss-Befund für
  falsch, begründet er das, und der Prüfer entscheidet in der nächsten Runde.
- **B2** Höchstens drei Runden. Bleibt etwas strittig, bekommt Valentin eine Entscheidungsvorlage
  mit Optionen, Empfehlung und Risiko in Alltagssprache.

## Verifikation

- **P1** Vor jedem PR `npm run pruefe` ausführen und die Ausgabe in den PR-Text übernehmen. Ein
  übersprungener Schritt ist kein bestandener: „nicht gelaufen" ist nie grün.
- **P2** PRs als Entwurf öffnen, erst nach grüner Prüfung und Prüferrunde „ready for review".
  Gemergt wird nur mit Valentins Freigabe.
