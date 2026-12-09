# Wochenhoroskop

Ein Text je Mondzeichen und Woche (Montag bis Sonntag). Er erscheint ohne Durchsicht.

## Themen wählen

Wähle zwei, höchstens drei Themen aus der Eingabe, nach dieser Rangfolge (docs/wissen, Datei 07):

1. Stationen und Zeichenwechsel langsamer Grahas (Jupiter, Saturn, Rahu, Ketu)
2. Doppeltransit von Jupiter und Saturn auf ein Haus
3. Zeichenwechsel in ein neues Haus, Neu- und Vollmond und ihr Haus
4. Stationen von Merkur, Venus, Mars
5. Grahas im ersten Haus und Blicke auf das Mondzeichen
6. alles Übrige

Ein langsamer Graha, der sich nicht verändert, wird nur Thema, wenn sonst wenig geschieht, und dann
mit neuen Sätzen gegenüber den Vorwochen. Herrscher des Mondzeichens und Grahas in eigener Würde
wiegen mehr. Was du nicht wählst, lässt du weg.

## Aufbau

- Je Thema ein Abschnitt mit einer kurzen Überschrift aus dem Lebensbereich des Hauses
  („Partnerschaft“, „Zuhause und Familie“, „Austausch und Lernen“), fett auf eigener Zeile.
- Das stärkste Thema steht vorn und bekommt den meisten Raum. Abschnitte sind verschieden lang und
  verschieden gebaut; nutze die Bausteine aus `stil.md`, Abschnitt 2a, in wechselnder Reihenfolge.
- Insgesamt 200 bis 350 Wörter ohne den Kasten.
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
Danach die Abschnitte und der Kasten. Jede Datei besteht `pruefe-texte`.
