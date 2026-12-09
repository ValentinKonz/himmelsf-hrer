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
- Der Stil lebt als Skill unter `.claude/skills/himmelsfuehrer-texte/`, das Regelblatt hält nur die
  Kernregeln. Der Skill enthält nur, was gilt, keine Herleitung; die steht hier. Der Job für die
  Wochenhoroskope baut seinen Systemprompt aus denselben Dateien, damit es nur eine Quelle gibt.
- Weil Wochentexte ohne Durchsicht erscheinen, prüft `scripts/pruefe-texte.mjs` jeden Text vor der
  Veröffentlichung auf die mechanisch findbaren Verstöße (I12).

## Folgen

- Bedeutungen der Nakshatras, Karma und Dharma sowie die Stärke der eckigen Häuser vom Mondzeichen
  aus fehlen in der Wissensbasis; bis dahin verwendet der Agent sie nicht (OP-11).
- Was das Skript nicht findet (Barnum-Sätze ohne Anker, glatte Rhythmen, erfundene Deutungen),
  bleibt Sache der Selbstprüfung des Agenten und der Stichproben.
