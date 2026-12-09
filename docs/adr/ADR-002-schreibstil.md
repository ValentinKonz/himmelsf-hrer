# ADR-002: Schreibstil und Text-Agent

**Status:** entschieden, von Valentin freigegeben.

## Kontext

Alle Texte auf Himmelsführer schreibt ein Agent: Wochenhoroskope je Mondzeichen, die
Lebenssätze-Bibliothek und die übrigen Seitentexte. Die Wochenhoroskope gehen ohne Durchsicht live.
Ausgangsmaterial waren die Wissensbasis und eine Anti-Floskeln-Liste, die Valentin für ein
sachliches Projekt eines anderen Kunden geschrieben hatte.

## Entscheidung

- Die Anti-Floskeln-Liste ist nur Richtlinie. Was KI-Texte und Horoskope gemeinsam haben, kommt
  aus derselben Wurzel: beide wollen den Lesenden gefallen. Maßgeblich ist deshalb die Psychologie
  der Textsorte (Wissensbasis 15). Horoskop-Wendungen, alltägliche Redewendungen, Superlative und
  das Vokabular der Tradition sind erwünscht, wenn sie an der Konstellation hängen (I7).
  Verboten bleiben die strukturellen KI-Muster (I11).
- Der Barnum-Effekt wird bewusst genutzt, aber nie ohne Anker: Jeder allgemeine Satz trägt
  Planet, Haus oder Datum (I7). Grund: Ein hergeleitetes Horoskop wirkt nicht von selbst
  treffender als ein Barnum-Text (Wissensbasis 15), es braucht beides.
- Anrede Du auf der ganzen Website (I6). Das Designkonzept sah zunächst Sie vor.
- Abweichungen von der Wissensbasis, bewusst entschieden:
  - Datei 07 schlägt vor, auf Superlative und esoterisches Vokabular zu verzichten; hier sind sie
    gewollt.
  - Datei 09 verlangt durchgehend die Möglichkeitsform; hier sind feste Aussagen erlaubt, außer bei
    Geld, Gesundheit, Recht, Tod, anderen Menschen und Schwerem (I8).
  - Datei 09 (Berufsethik Nr. 3) und die Dateien 04 und 07 lehnen Wertungen ab; hier wird die
    Wertung der Gochara-Lehre in beide Richtungen wiedergegeben, bei positivem Grundton (I9).
    Nur Günstiges zu nennen hätte das Bild über viele Wochen geschönt.
  - Geld und Gesundheit werden gedeutet, mit allgemeinen Anregungen; Diagnosen, Heilversprechen,
    Anlageempfehlungen und Geldversprechen bleiben verboten (I3, I8).
  - Datei 07 nennt eine westliche Rangfolge der Themen und 120 bis 200 Wörter je Woche. Der Skill
    setzt eine eigene Jyotish-Rangfolge (Stationen langsamer Grahas, Doppeltransit nach Datei 13)
    mit Regeln für Gleichstand und 200 bis 350 Wörter, weil der Kasten und die erklärten
    Fachbegriffe Platz brauchen.
  - Lebenssätze deuten die Geburt. Die Gochara-Wertung ist Transitlehre und kommt dort nicht vor;
    die Kurzdeutung aus 07 dient nur als Themenrahmen.
- Der Stil lebt als Skill unter `.claude/skills/himmelsfuehrer-texte/`, das Regelblatt hält nur die
  Kernregeln. Der Skill enthält nur, was gilt, keine Herleitung; die steht hier. Der Job für die
  Wochenhoroskope baut seinen Systemprompt aus denselben Dateien, damit es nur eine Quelle gibt.
- Weil Wochentexte ohne Durchsicht erscheinen, prüft `scripts/pruefe-texte.mjs` jeden Text auf die
  mechanisch findbaren Verstöße, danach ein zweiter Modellaufruf ohne den Kontext des Schreibers
  (I12). Grund: Die erste Prüfprobe und der Testlauf zeigten, dass Wortlisten freie Formulierungen
  nicht fassen und der Schreiber eigene Annahmen übersieht. Die Wortlisten treffen Wortteile und
  nehmen falsche Treffer in Kauf; ein Befund kostet ein Umformulieren, ein durchgerutschter Satz
  steht eine Woche online.

## Folgen

- Bedeutungen der Nakshatras, Karma und Dharma sowie die Stärke der eckigen Häuser vom Mondzeichen
  aus fehlen in der Wissensbasis; bis dahin verwendet der Agent sie nicht (OP-11).
- Was beide Prüfungen nicht finden (Barnum-Sätze ohne Anker, glatte Rhythmen, erfundene Deutungen),
  bleibt Sache der Selbstprüfung des Agenten und der Stichproben.
- Vom Mondzeichen aus steht der Geburtsmond immer im 1. Haus; die Bibliothek hat deshalb 97 Einträge
  je Kategorie. Ob Häuser bei bekannter Zeit und Ort vom Aszendenten zählen, ist offen (OP-13).
