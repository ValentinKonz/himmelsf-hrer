# ADR-001: Schlanke Dokumentationsstruktur nach dem Vorbild von Konzeptiv

**Status:** entschieden, von Valentin freigegeben.

## Kontext

Konzeptiv (`trainer-sparkle-suite`) verbindet Vertrag, Regelblätter, Backlog und Prüfskripte, die
Textwildwuchs aufhalten sollen. Gemessen dort: 503 Dateien unter `docs/`, 45 Regelblätter mit
zusammen 461 KB, Backlog 147 KB, 205 Einträge unter `scripts/`. Vier Lehren:

1. Ein Budget wird zur Füllmarke: 19 von 45 Regelblättern liegen knapp unter 12 KB.
2. Budgets je Datei halten die Gesamtmenge nicht; selbst die Landkarte hat 36 KB.
3. Begründete Anhebungen werden Routine (`AGENTS.md` mehrfach, Qualitätskatalog bis 110 KB).
4. Gates mit Lücke werden umgangen: Die Zeilengrenze im Backlog galt nur für Punkte, die
   Stand-Zeile im Kopf wuchs auf 6,4 KB.

Himmelsführer ist eine Leseseite mit wenig Logik, später womöglich mit KI-Texten und Werbung.

## Entscheidung

- Übernommen: ein Vertrag (`AGENTS.md`), Vorrangfolge, Landkarte, Regelblatt getrennt von
  Herleitung, Chronikverbot, ein Backlog mit Löschpflicht, Durchsetzungsmatrix, „nicht gelaufen"
  ist nie grün, Rollentrennung Bauen und Prüfen.
- Herleitung steht nur in ADRs; es gibt keine Konzept- oder Befundordner.
- Niedrige Budgets plus Budget je Lesepfad. Der Lesepfad liegt mit 12 KB unter den freigegebenen
  16 KB, weil die Summe der Einzelbudgets (14 KB) 16 KB nie erreicht hätte und die Grenze damit
  wirkungslos gewesen wäre.
- Budgets ändert nur ein PR mit Valentins Freigabe. Mechanisch durchsetzbar ist das erst mit einer
  eigenen GitHub-Identität für Agenten, weil sie heute mit seinem Konto arbeiten (OP-8).
- Statt `regel-diff`: stabile Regel-IDs, die beidseitig gegen `durchsetzung.md` geprüft werden,
  ein Abgleich gegen den Zielzweig und ein ADR, das jede gestrichene ID nennt. Fett gesetzte IDs
  außerhalb von `AGENTS.md` und `docs/regeln/` sind verboten, damit Regeln nicht ausweichen.
- Ein Prüfskript ohne Abhängigkeiten, jede Prüfung mit Gegenprobe.
- Nicht übernommen: Unterverzeichnis-Verträge, Kontext-Router-Skript, Vertrags-Hook, eigene
  Testautor-Rolle (bei Rechenlogik wieder erwägen), Datenbank- und Migrationsregeln.
- Die Prüfung unter `docs/wissen/` sucht keine Regelwörter wie „muss" oder „nie", weil Fachtexte
  sie natürlich enthalten. Sie verbietet dort Regel-IDs und Verweise auf Regeldateien.

## Folgen

Wer eine Regel hinzufügt, muss sie in `durchsetzung.md` einordnen und im Budget unterbringen.
Die IT-Vorfragen (Host, KI, Werbung, Recht, Rechenquelle) stehen im Backlog.
