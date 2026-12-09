# Codestandard

Regelblatt für jeden Code, unabhängig vom Stack. Sprach- und werkzeugbezogene Regeln (Typprüfung,
Lint, Testrahmen) kommen nach der Architekturentscheidung hinzu.

- **C1** Kein toter Code: keine auskommentierten Blöcke, keine ungenutzten Exporte, keine
  „für später" angelegten Stellen. Was später kommt, steht im Backlog.
- **C2** Fehler werden behandelt oder sichtbar weitergereicht. Kein leerer `catch`, kein
  Verschlucken, kein stiller Rückfall auf einen Standardwert.
- **C3** Eine neue Abhängigkeit braucht im PR-Text drei Angaben: wozu, Lizenz, Pflegezustand.
  Abhängigkeiten mit Copyleft-Lizenz (etwa AGPL) nur nach Valentins Entscheidung.
- **C4** Konfiguration und Geheimnisse kommen aus Umgebungsvariablen, Geheimnisse nie aus
  solchen, die in den Browser-Code eingebaut werden (A7). Eine `.env` wird nie
  committet, nur eine `.env.example` ohne echte Werte.
- **C5** Die Leseseite startet auch ohne Browser-Speicher und ohne neueste Browser-Funktionen.
  `localStorage` und `sessionStorage` nur in `try/catch` mit Rückfall im Arbeitsspeicher.
- **C6** Persönliche Angaben von Lesenden (etwa das Geburtsdatum) werden nur im Browser
  verarbeitet, nicht gespeichert und nie in Adressen, Protokolle oder Werbe-Aufrufe übergeben.
- **C7** Ein Kommentar sagt, was der Code nicht sagen kann: warum, welche Invariante, welcher
  Randfall. Was sich wann geändert hat, steht im Commit.
- **C8** Was rechnet (Planetenstände, Aspekte, Zeiträume), wird mit festen Erwartungswerten
  getestet. Der Erwartungswert wird vor der Änderung festgelegt, nie aus dem Ergebnis abgeschrieben.
