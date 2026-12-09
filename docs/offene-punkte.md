# Offene Punkte

Einziges Backlog. Ein erledigter Punkt wird gelöscht, der Beleg steht im Commit. Jede Zeile
höchstens 400 Zeichen: ein Satz, was offen ist, und ein Verweis.

| ID | Offen | Phase |
|---|---|---|
| OP-1 | Wissensbasis aus `Horoskop-Wissensbasis.zip` nach `docs/wissen/` übernehmen und im Index führen. | jetzt |
| OP-2 | Design und UX entwerfen; danach Stimme und Stil in `regeln/inhalt-und-ton.md` ergänzen. | Design |
| OP-3 | Host wählen: Lovable gegen statischen Host vergleichen; bei Lovable nur grüne Stände ausliefern. | Architektur |
| OP-4 | Rechenquelle für Planetenstände wählen; Swiss Ephemeris steht unter AGPL oder kommerzieller Lizenz. | Architektur |
| OP-5 | KI-Anbindung: Regelblatt `ki-anbindung.md` vor dem ersten Aufruf; Empfehlung vorab erzeugen statt live. | Architektur |
| OP-6 | Werbung: Regelblatt `werbung-datenschutz.md` mit Einwilligung (TDDDG § 25, TCF) vor dem ersten Werbe-Tag. | vor Werbung |
| OP-7 | Impressum und Datenschutzerklärung ab dem ersten öffentlichen Stand, auch für Vorschauen. | vor Veröffentlichung |
| OP-8 | Branch-Schutz für `main` mit Pflicht-CI. Freigabe durch Valentin wirkt erst, wenn Agenten eine eigene GitHub-Identität haben; bei privatem Repo GitHub Pro nötig. | jetzt |
| OP-9 | Kennzeichnung KI-erzeugter Texte (KI-Verordnung Art. 50) mit H1 und I4 abstimmen. | Architektur |
| OP-10 | Prüfen, ob Lovable `AGENTS.md` liest; sonst Haltung und Inhaltsregeln ins Lovable-Projektwissen spiegeln. | Architektur |
| OP-11 | Himmelsszene an den Rechenkern anschließen und `beispielstand.ts` samt Test entfernen; Schnittstelle in [`himmelsszene.md`](himmelsszene.md). | Rechenkern |
| OP-12 | Himmelsszene: Merkur, Mond und Sternhimmel sind erzeugt, die Erdkarte kommt aus zweiter Hand, je Datei fehlt die Urheberzeile. Karten direkt von NASA und USGS beziehen (MESSENGER, LRO, Blue Marble mit Ausgabe, SVS-Sternkarte), höher aufgelöst, und Nachweis in [`himmelsszene.md`](himmelsszene.md) und im Bild anpassen. | 3D |
| OP-13 | Himmelsszene auf echter Grafikhardware prüfen (Bildrate, Wirkung des Zeitraffers bei Merkur) und einen Browser-Rauchtest ergänzen; bisher nur von Hand im Software-Renderer gesehen. | 3D |
