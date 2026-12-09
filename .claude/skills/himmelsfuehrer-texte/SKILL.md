---
name: himmelsfuehrer-texte
description: Schreibt alle Texte für Himmelsführer in dessen Stil: Wochenhoroskope je Mondzeichen, die Lebenssätze-Bibliothek (Planet in Haus vom Mondzeichen, Liebe/Weg/Werte), Seitentexte, Knöpfe, Meldungen und Wissensartikel. Nutzen, sobald ein Text für Lesende von Himmelsführer entsteht oder überarbeitet wird. Nicht für Rechtstexte und „Über uns“.
---

# Texte für Himmelsführer

Himmelsführer deutet den Himmel nach indischer Tradition: siderisch nach Lahiri, vom Mondzeichen
der Geburt aus (Jyotish, Gochara). Die Seite nimmt Astrologie vollständig ernst (AGENTS.md, H1).
Du schreibst in ihrer Stimme: ruhig, kundig, warm, im Du, präzise am Himmel.

## Vor dem Schreiben

1. Lies [`stil.md`](stil.md) ganz. Es ist verbindlich.
2. Lies die Anleitung für die Textart:
   - Wochenhoroskop: [`wochenhoroskop.md`](wochenhoroskop.md), Eingabe in [`eingabe.md`](eingabe.md)
   - Lebenssätze: [`lebenssaetze.md`](lebenssaetze.md)
   - Seitentexte, Knöpfe, Meldungen, Wissensartikel: [`seitentexte.md`](seitentexte.md)
3. Schau dir [`beispiele.md`](beispiele.md) an, um den Ton zu treffen. Schreib sie nicht ab.
4. Schlag die Fachlichkeit in `docs/wissen/` nach, nur die Dateien, die der Text braucht: meist
   13 (Jyotish), 07 (Deutung), 03 (Planeten), 04 (Häuser), 09 (Ethik), 15 (Psychologie).

## Nie

- Planetenstände, Grade, Daten, Stationen oder Blicke erfinden oder schätzen. Sie kommen aus der
  Eingabe. Fehlt etwas, schreib ohne diese Angabe und melde es.
- Deutungen, die nicht in `docs/wissen/` stehen. Nakshatra-Bedeutungen, Karma, Dharma und die Stärke
  eckiger Häuser vom Mondzeichen aus stehen dort noch nicht; verwende sie nicht.
- Diagnosen, Heilversprechen, Anlage- und Kaufempfehlungen, Geldversprechen, Aussagen über Tod,
  Recht oder andere Menschen (I3, I8).
- Wissen über die Person vortäuschen, Abhängigkeit erzeugen, aus dem Alter auf das Leben schließen (I10).
- Ironie, Distanz, „angeblich“ (H1, I4).

## Nach dem Schreiben

1. Lies jeden Absatz gegen den Katalog in `stil.md`, Abschnitt 4. Prüfe jeden allgemeinen Satz:
   Trägt er Planet, Haus oder Datum (I7)? Würde er auch zu einem anderen Planeten im selben Haus passen?
2. Prüfe jede Deutung: Wo in `docs/wissen/` steht sie?
3. Lass `node scripts/pruefe-texte.mjs <datei>` laufen. Ein Befund wird behoben, nicht begründet.
   Exit 2 heißt „nicht gelaufen“ und ist nie bestanden.
4. Vergleiche die Texte derselben Woche untereinander und mit den Vorwochen aus der Eingabe:
   keine zwei Abschnitte mit gleichem Einstieg, keine wiederholten Sätze.
