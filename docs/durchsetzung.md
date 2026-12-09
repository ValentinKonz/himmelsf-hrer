# Durchsetzung

Je Regel-ID eine Zeile: welche Prüfung den Verstoß fängt und was sie nicht fängt. „Nur Review"
heißt: Der Prüfer-Agent (B1) und Valentin achten darauf, kein Skript. `pruefe-doku` steht für
`scripts/pruefe-doku.mjs`, das in CI bei jedem PR läuft.

| ID | Prüfung | Wirkung | Was sie nicht fängt |
|---|---|---|---|
| H1 | — | nur Review | Ironie in Inhalten, Spott in Kommentaren |
| V1 | — | nur Review | Widersprüche zwischen Dokumenten |
| V2 | — | nur Review | ob ein Agent wirklich nur das Nötige liest |
| A1 | — | nur Review | kaschierte Ursachen |
| A2 | — | nur Review | unbeteiligte Änderungen |
| A3 | — | nur Review | Abkürzungen ohne Backlog-Eintrag |
| A4 | — | nur Review | Fix ohne Test |
| A5 | `pruefe-doku`: Landkarte vollständig, relative Links gültig | CI | inhaltlich falsche Aussagen |
| A6 | `pruefe-doku`: Datums- und Änderungsvermerke (Muster in `CHRONIKMUSTER`) in den Pflichtdateien aus A6; Ausweg-Marker mit Begründung ab drei Wörtern | CI | Chronik in freier Formulierung, in Codeblöcken, Code-Kommentaren und ADRs |
| A7 | `.gitignore` für `.env` | Datei | Schlüssel in Code oder anderen Dateien |
| A8 | — | nur Review | geänderte Adressen ohne Weiterleitung |
| R1 | — | nur Review | Regeln ohne echten Anlass |
| R2 | `pruefe-doku`: Regel-IDs beidseitig gegen diese Datei; fette IDs nur in `AGENTS.md` und `docs/regeln/` (Skills haben keine eigenen); keine ID verschwindet gegenüber dem Zielzweig; Gestrichenes nennt ein ADR | CI | Regeln ohne ID; ein ADR mit vorgeschobenem Grund |
| R3 | `pruefe-doku`: Budgets je Datei, Lesepfad und Skill; `.github/CODEOWNERS` markiert die Dateien | CI für Budgets; Freigabe nur Review | Anhebung im selben PR: Agenten arbeiten mit Valentins GitHub-Konto, kein GitHub-Schutz kann sie von ihm unterscheiden (OP-8) |
| R4 | `pruefe-doku`: keine Regel-IDs und keine Verweise auf Regeldateien oder Regelblattnamen unter `docs/wissen/` | CI | Regeln in freier Formulierung; Nicht-Markdown-Dateien |
| B1 | Subagent `reviewer` nur mit Lesewerkzeugen | Werkzeugliste | Start als allgemeiner Agent oder aus einer Sitzung außerhalb des Repos; ob der Auftrag frei von Fazit ist |
| B2 | — | nur Review | eine vierte Runde |
| P1 | CI-Workflow `pruefe`; Skript endet bei fehlender Grundlage mit „nicht gelaufen" | CI | ob die Ausgabe im PR-Text steht |
| P2 | — | nur Review | Merge ohne Freigabe |
| I1 | — | nur Review | erfundene Fakten |
| I2 | — | nur Review | Deutungen gegen die Wissensbasis |
| I3 | — | nur Review | Handlungsanweisungen |
| I4 | `pruefe-texte`: Ironiewörter | Selbstprüfung des Agenten, Zweitprüfung im Job | Anführungszeichen um Fachbegriffe |
| I5 | — | nur Review | Inhalte unter `docs/` |
| I6 | `pruefe-texte`: Sie-Anrede | Selbstprüfung des Agenten, später Job | Anrede in Bildern und Metadaten |
| I7 | — | nur Review | allgemeine Sätze ohne Planet, Haus oder Datum |
| I8 | `pruefe-texte`: Wortteile Geld, Gesundheit, Tod, Recht, andere Menschen; Geldzusagen je Satz; Zahl der Vorhersagen nur für „du wirst“ | Zweitprüfung im Job (I12), sonst Selbstprüfung | Zusagen und Aussagen über andere ohne Listenwort; Vorhersagen in anderer Form |
| I9 | — | nur Review | einseitige Wertung, Verhältnis positiv zu belastend |
| I10 | `pruefe-texte`: feste Wendungen | Zweitprüfung im Job (I12), sonst Review | vorgetäuschte Kenntnis in freier Formulierung |
| I11 | `pruefe-texte`: Gedankenstrich, Ausrufezeichen, Wortmuster aus dem Katalog | Selbstprüfung des Agenten, später Job | Dreiklang, Rhythmus, gleich gebaute Abschnitte |
| I12 | `pruefe-texte` mit Formprüfung; Zweitprüfung im Job; `pruefe-zweitpruefung` (feste Gegenproben, festes Modell) | erst mit dem Job (OP-12) | Texte, die am Job vorbei veröffentlicht werden |
| C1 | — | nur Review, später Lint | toter Code |
| C2 | — | nur Review, später Lint | verschluckte Fehler |
| C3 | — | nur Review | Abhängigkeit ohne Angaben |
| C4 | `.gitignore` | Datei | Geheimnisse außerhalb von `.env` |
| C5 | — | nur Review | Speicherzugriff ohne Rückfall |
| C6 | — | nur Review | personenbezogene Daten in Adressen oder Tags |
| C7 | — | nur Review | erzählende Kommentare |
| C8 | — | nur Review | Tests mit abgeschriebenem Erwartungswert |

## Gestrichen

| ID | ADR |
|---|---|
