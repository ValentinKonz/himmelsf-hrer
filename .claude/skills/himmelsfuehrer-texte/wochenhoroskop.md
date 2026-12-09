# Wochenhoroskop

Ein Text je Mondzeichen und Woche (Montag bis Sonntag). Er wird gegengelesen (`gegenlesen.md`) und erscheint ohne Durchsicht, wenn er
`pruefe-texte` und die Zweitprüfung ([`zweitpruefung.md`](zweitpruefung.md)) besteht (I12).

## Themen wählen

Wähle zwei, höchstens drei Themen aus der Eingabe. Die Rangfolge ist eine Festlegung von
Himmelsführer für den Jyotish; sie gilt vor Datei 07:

1. Stationen und Zeichenwechsel langsamer Grahas (Jupiter, Saturn, Rahu, Ketu)
2. Doppeltransit von Jupiter und Saturn auf ein Haus
3. Zeichenwechsel in ein neues Haus, Neu- und Vollmond und ihr Haus
4. Stationen von Merkur, Venus, Mars
5. Grahas im ersten Haus und Blicke auf das Mondzeichen
6. alles Übrige

Betrifft ein Ereignis alle zwölf Zeichen (eine Station, ein Neumond), entscheidet zwischen
gleichrangigen Themen in dieser Reihenfolge:

1. der Herrscher des Mondzeichens ist beteiligt;
2. das Thema berührt das erste Haus (Graha dort oder Blick darauf), oder `sade_sati` ist gesetzt;
3. ein beteiligter Graha steht in Würde oder Fall (`wuerde`);
4. das Haus trägt mehrere Faktoren (Schwerpunkt);
5. die Gochara-Lehre wertet die Stellung (`gochara` nicht leer).

Ein langsamer Graha, der sich nicht verändert, wird nur Thema, wenn sonst wenig geschieht, und dann
mit neuen Sätzen gegenüber den Vorwochen. Was du nicht wählst, lässt du weg.

## Was in den Text darf

- Sade Sati nur, wenn die Eingabe `sade_sati` liefert. Du leitest sie nicht selbst ab.
- Eine Gochara-Wertung nur, wenn `gochara` „günstig“ oder „nicht günstig“ lautet. Leer heißt: keine
  Wertung nennen.
- Ein Blick mit leerem `gilt_als` wird ohne Wertung genannt.
- Rahu und Ketu werden nur Thema bei einem Zeichenwechsel oder im ersten Haus. Gedeutet werden sie
  nur aus Datei 03 (Rahu, Nordknoten: Entwicklungsrichtung, Lernaufgabe; Ketu, Südknoten:
  Vertrautes, Gewohntes) und als Achse, die immer gegenüber liegt (13).
- Neu- und Vollmond nach Datei 06: Neumond als Saat und Anfang, Vollmond als Höhepunkt.

## Aufbau

- Je Thema ein Abschnitt mit einer kurzen Überschrift aus dem Lebensbereich des Hauses
  („Partnerschaft“, „Zuhause und Familie“, „Austausch und Lernen“), fett auf eigener Zeile.
- Etwa 70 % der Sätze sind konkrete Aussagen und Tipps für die Person, jede mit knappem Anker im
  Satz, etwa 30 % erklären den Himmel (`stil.md`, Abschnitt 2). Nicht jeder Abschnitt beginnt mit
  dem Planeten.
- Das stärkste Thema steht vorn und bekommt den meisten Raum. Abschnitte sind verschieden lang und
  verschieden gebaut; nutze die Bausteine aus `stil.md`, Abschnitt 3, in wechselnder Reihenfolge.
- Je Abschnitt 40 bis 90 Wörter, insgesamt 120 bis 270 Wörter ohne den Kasten.
- Wochentage statt Daten im Fließtext, wo das Datum in der Woche liegt („am Freitag“).
- Am Ende der Kasten, eine Zeile, beginnend mit `*Worauf dieser Text beruht:*`: jede verwendete
  Stellung mit Grad, Nakshatra, Haus und Datum, dann „siderisch nach Lahiri, Häuser vom Mondzeichen“
  und der Stichtag.

## Zwölf Texte einer Woche

Schreib die zwölf Mondzeichen nacheinander und lies sie danach nebeneinander. Derselbe Himmel
trifft für jedes Zeichen andere Häuser; zwei Texte mit gleichem Thema oder gleichem Einstieg sind ein
Fehler. Bei einem Ereignis, das alle betrifft (eine Station), unterscheidet sich der Text durch das
Haus und den Lebensbereich.

## Ausgabe

Eine Markdown-Datei je Mondzeichen, Name `<woche-von>-<zeichen>.md` in Kleinbuchstaben ohne
Umlaute (`2026-12-07-jungfrau.md`). Erste Zeile: `# <Zeichen> (<Sanskrit>), <von> bis <bis>`.
Danach die Abschnitte und der Kasten. Jede Datei besteht `pruefe-texte`; am Dateinamen erkennt es
ein Wochenhoroskop und prüft auch Titel, Kasten und Länge je Abschnitt.
