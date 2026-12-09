# Offene Punkte

Einziges Backlog. Ein erledigter Punkt wird gelöscht, der Beleg steht im Commit. Jede Zeile
höchstens 400 Zeichen: ein Satz, was offen ist, und ein Verweis.

| ID | Offen | Phase |
|---|---|---|
| OP-1 | Wissensbasis aus `Horoskop-Wissensbasis.zip` nach `docs/wissen/` übernehmen und im Index führen. | jetzt |
| OP-2 | Design und UX entwerfen; danach Stimme und Stil in `regeln/inhalt-und-ton.md` ergänzen. | Design |
| OP-3 | Host wählen: Lovable gegen statischen Host vergleichen; bei Lovable nur grüne Stände ausliefern. | Architektur |
| OP-5 | KI-Anbindung: Regelblatt `ki-anbindung.md` vor dem ersten Aufruf; Empfehlung vorab erzeugen statt live. | Architektur |
| OP-6 | Werbung: Regelblatt `werbung-datenschutz.md` mit Einwilligung (TDDDG § 25, TCF) vor dem ersten Werbe-Tag. | vor Werbung |
| OP-7 | Impressum und Datenschutzerklärung ab dem ersten öffentlichen Stand, auch für Vorschauen. | vor Veröffentlichung |
| OP-8 | Branch-Schutz für `main` mit Pflicht-CI. Freigabe durch Valentin wirkt erst, wenn Agenten eine eigene GitHub-Identität haben; bei privatem Repo GitHub Pro nötig. | jetzt |
| OP-9 | Kennzeichnung KI-erzeugter Texte (KI-Verordnung Art. 50) mit H1 und I4 abstimmen. | Architektur |
| OP-10 | Prüfen, ob Lovable `AGENTS.md` liest; sonst Haltung und Inhaltsregeln ins Lovable-Projektwissen spiegeln. | Architektur |
| OP-14 | Wissensbasis bestätigen, was der Rechenkern als Grundwissen nutzt: Lagna-Formel, Vimshottari, Nakshatra-Herrscher; dazu mittlerer oder wahrer Knoten und Dasha-Jahr (365,25 Tage). Siehe `src/rechenkern/README.md`. | vor Dein Himmel |
| OP-15 | Panchanga: Tagesbeginn (Sonnenaufgang oder feste Uhrzeit), Bezugsort, Karana und Namen von Tithi und Yoga klären; bis dahin rechnet der Kern für den übergebenen Zeitpunkt. | vor Mondkalender |
| OP-16 | Text für Geburtsorte jenseits von 66° Breite, für die der Rechenkern keinen Lagna rechnet (Nordnorwegen, Lappland, Nordisland). | vor Dein Himmel |
