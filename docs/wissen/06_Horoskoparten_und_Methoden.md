# 06 Horoskoparten und Methoden

Diese Datei ist das Herzstück. Sie beschreibt, wie Astrolog:innen tatsächlich zu einer Aussage kommen.

## Überblick der Horoskoparten

| Horoskopart | Was wird betrachtet | benötigte Daten |
|---|---|---|
| **Geburtshoroskop (Radix)** | Himmel im Moment der Geburt; beschreibt Anlagen und Persönlichkeit | Datum, genaue Zeit, Ort |
| **Transite** | Wo die Planeten **jetzt** stehen und wie sie das Geburtshoroskop berühren | Radix + Betrachtungszeitraum |
| **Sekundärprogression** | Symbolische Zeitrechnung: 1 Tag nach Geburt = 1 Lebensjahr; zeigt innere Entwicklung | Radix + Alter |
| **Solarbogen-Direktion** | Alle Punkte rücken um den Weg der progressiven Sonne vor (ca. 1° pro Jahr) | Radix + Alter |
| **Solarhoroskop (Solar Return)** | Horoskop für den Moment, in dem die Sonne jährlich auf ihren Geburtsstand zurückkehrt; Klima des Lebensjahres | Radix + Aufenthaltsort am Geburtstag [Konvention] |
| **Lunar Return** | wie Solar, für den Mond; Klima eines Monats | Radix |
| **Synastrie** | Vergleich zweier Geburtshoroskope; Beziehungsdynamik | zwei Radixe |
| **Composit** | Mittelpunkt-Horoskop zweier Personen; die Beziehung als eigenes Wesen | zwei Radixe |
| **Mundanhoroskop** | Ereignisse, Staaten, Gründungen | Gründungsdaten |
| **Stundenhoroskop (Horar)** | Horoskop für den Moment einer Frage | Zeitpunkt der Frage |
| **Elektion** | Suche nach einem günstigen Zeitpunkt | Vorhaben, Zeitraum |
| **Sternzeichen-Horoskop** | Laufende Planeten, gezählt ab dem Sonnenzeichen | nur das Sternzeichen |

## Die Methode hinter dem Sternzeichen-Horoskop

### Prinzip
Ernsthafte Astrolog:innen schreiben Sternzeichen-Horoskope nicht frei. Sie setzen das Sternzeichen symbolisch an die Stelle des Aszendenten und zählen von dort aus die Häuser. Dahinter steht die Annahme eines **Sonnenaufgangshoroskops**: Wer bei Sonnenaufgang geboren ist, hat die Sonne am Aszendenten, Sonnenzeichen und Aszendent sind dann gleich. Diese Technik heißt auch **Solarhäuser** oder **Sonnenzeichen-Häuser**.

Konsequenz, die viele Astrolog:innen offen nennen: Wer seinen Aszendenten kennt, sollte das Horoskop seines **Aszendenten** lesen. Dann stimmen die Häuser mit dem persönlichen Horoskop überein. Das Sternzeichen-Horoskop ist die vereinfachte Fassung.

### Arbeitsschritte (nach Praxisbeschreibung einer Zeitungsastrologin, ergänzt)

1. **Planetenstände berechnen** für den Zeitraum (Software oder Ephemeride).
2. **Allgemeine Tendenzen** bestimmen: In welchen Zeichen stehen die Planeten? Wer wechselt das Zeichen? Wer wird rückläufig oder direkt?
3. **Aspekte zwischen den laufenden Planeten** ermitteln, mit dem Datum der Exaktheit.
4. **Häuser zählen:** Für jedes der zwölf Zeichen wird berechnet, in welches Haus jeder Planet fällt, gezählt ab dem Zeichen selbst.
5. **Hausthemen zuordnen:** Das Haus bestimmt den Lebensbereich, in dem sich der Planet für dieses Zeichen zeigt.
6. **Gewichten und deuten** (siehe `07`).
7. **Formulieren**, allgemein verständlich.

### Siderisch und vom Mondzeichen (Entscheidung 9.12.2026)
Die Methode funktioniert im siderischen Tierkreis genauso. Alle Planetenstände sind dann **siderische** Längen (`14`). In der indischen Tradition ist der Ausgangspunkt der Zählung das **Mondzeichen der Geburt** statt des Sonnenzeichens (*Gochara*, siehe `13`, Abschnitte 4 und 6). Die Rechenregel bleibt gleich, nur `Index_Sternzeichen` wird durch den Index des Ausgangszeichens ersetzt.

### Rechenregel Häuser

Zeichen werden durchnummeriert: Widder = 0, Stier = 1, … Fische = 11.

```
Haus = ((Index_Planetenzeichen − Index_Sternzeichen + 12) mod 12) + 1
```

**Beispiel:** Merkur steht in den Zwillingen (2), Horoskop für Stier (1). Haus = ((2 − 1 + 12) mod 12) + 1 = 2. Merkur läuft also für Stiere durch das 2. Haus: Kommunikation (Merkur) im Bereich Geld und Werte (2. Haus), z. B. Verhandlungen über Geld, Gedanken über Finanzen.

Derselbe Merkur steht gleichzeitig für Widder im 3. Haus (sein eigenes Thema, Kommunikation verstärkt), für Zwillinge im 1. Haus (Merkur im eigenen Zeichen, Kopf und Auftreten), für Schütze im 7. Haus (Gespräche in Partnerschaften) usw. **So entstehen zwölf verschiedene Horoskope aus demselben Himmel.** Das ist der Kern einer ehrlichen Methode.

### Aspekt eines Planeten zum Sternzeichen [Konvention]
Ein laufender Planet steht zum Sternzeichen selbst in einem Zeichen-Aspekt:

| Haus | Zeichen-Aspekt zum Sternzeichen | Deutungsrichtung |
|---|---|---|
| 1 | Konjunktion | Thema betrifft die Person direkt, stark spürbar |
| 3, 11 | Sextil | Unterstützung, Gelegenheit |
| 4, 10 | Quadrat | Spannung, Handlungsdruck |
| 5, 9 | Trigon | Rückenwind, Leichtigkeit |
| 7 | Opposition | Thema kommt über andere Menschen, Gegenüber |
| 2, 6, 8, 12 | kein Hauptaspekt (Halbsextil/Quinkunx) | eher indirekt, im Hintergrund |

### Feinere Variante [Konvention, unsicher]
Manche Astrolog:innen verwenden einen festen Grad des Zeichens (z. B. 15°, die Mitte) als symbolischen Sonnenstand und rechnen gradgenaue Aspekte dazu. Das ist **kein einheitlicher Standard**. Empfehlung: bei der Zeichen-Logik bleiben.

## Drei Ausbaustufen für das Produkt

| Stufe | Eingabe | Methode | Aussagekraft im astrologischen Sinn |
|---|---|---|---|
| **1 Sternzeichen** | Sternzeichen | Solarhäuser, Zeichen-Aspekte (oben) | gering, aber methodisch sauber |
| **2 Sonnenstand** | Geburtsdatum | wie Stufe 1, zusätzlich gradgenaue **Transite zum Geburts-Sonnenstand** und zu Merkur, Venus, Mars, Jupiter, Saturn usw. der Geburt (Mond ohne Geburtszeit unsicher, da er ca. 13° pro Tag läuft) | mittel |
| **3 Vollständig** | Datum, Zeit, Ort | echte Häuser, Aszendent, Transite zu allen Radix-Punkten, optional Progressionen und Solar | hoch |

Stufe 2 ist ein in der Praxis verbreiteter Mittelweg, wenn die Geburtszeit fehlt. Astrolog:innen arbeiten dann oft mit einem Horoskop für 12 Uhr mittags oder für Sonnenaufgang [Konvention].

## Welche Faktoren für welchen Zeitraum zählen

Grundsatz: **Je kürzer der Zeitraum, desto schnellere Faktoren.** Langsame Planeten bilden den Hintergrund, schnelle die Ereignisse.

### Tageshoroskop
1. **Mond**: In welchem Zeichen und damit welchem Haus (relativ zum Sternzeichen) steht er? Wechselt er heute das Zeichen? Der Mond färbt die Tagesstimmung und den Tagesfokus.
2. **Mondaspekte des Tages**: Welche Planeten berührt der Mond heute exakt? (z. B. Mond Trigon Venus am Nachmittag.)
3. **Exakte Aspekte schneller Planeten** (Sonne, Merkur, Venus, Mars) an diesem Tag.
4. **Neumond, Vollmond, Viertel**, falls an diesem Tag.
5. **Zeichenwechsel und Stationen** (Planet wird rückläufig oder direkt).
6. **Mond ohne Kurs (void of course)** [Konvention]: Zeit zwischen dem letzten Hauptaspekt des Mondes in einem Zeichen und seinem Zeichenwechsel. Gilt als ungünstig für Neuanfänge. 2026 gab es rund 160 solcher Phasen. Nur erwähnen, wenn sie einen großen Teil des Tages umfasst.

### Wochenhoroskop
1. Stellung und Zeichenwechsel von **Sonne, Merkur, Venus, Mars** (Häuser relativ zum Sternzeichen)
2. Alle **exakten Aspekte** zwischen Planeten in dieser Woche, mit Wochentag
3. **Lunation** der Woche (Neumond oder Vollmond) und ihr Haus
4. **Stationen** (besonders Merkur, Venus, Mars)
5. Hintergrund: Jupiter- und Saturn-Haus nur kurz

### Monatshoroskop
1. **Sonnenhaus**: Die Sonne läuft etwa einen Monat durch ein Zeichen = **Monatsthema** des jeweiligen Hauses.
2. **Neumond** (Saat, Beginn, Absicht) und **Vollmond** (Höhepunkt, Ergebnis, Bewusstwerdung; immer auf einer Achse) mit Häusern
3. Ingresse und Rückläufigkeiten von **Merkur, Venus, Mars**
4. Wichtige Aspekte mit Jupiter, Saturn, Uranus, Neptun, Pluto
5. **Finsternisse**, falls im Monat

### Jahreshoroskop
1. **Jupiter-Haus** (Wachstum, Chancen) und **Saturn-Haus** (Aufbau, Prüfung, Verantwortung); bei Zeichenwechsel beide Phasen
2. **Finsternis-Achse**: In welchen Häusern liegen die Finsternisse des Jahres? Finsternisse gelten als Wendepunkte mit Nachwirkung über Monate.
3. **Uranus, Neptun, Pluto**: Haus und Zeichenwechsel (langfristige Entwicklungen)
4. Rückläufigkeiten von **Venus und Mars**, falls im Jahr
5. Große Aspekte langsamer Planeten untereinander (z. B. Jupiter Trigon Saturn)
6. Optional: Mondknoten-Achse

## Lunationen: Mondphasen deuten

Der Mondzyklus (synodischer Monat, ca. 29,5 Tage) ist ein Grundrhythmus astrologischer Kalender. Dane Rudhyar hat ein achtstufiges Modell geprägt (*The Lunation Cycle*, 1967).

| Phase | Winkel Sonne–Mond | Thema |
|---|---|---|
| Neumond | 0° | Saat, Anfang, Absicht, Rückzug nach innen |
| zunehmende Sichel | ca. 45° | erste Schritte, Widerstand des Alten überwinden |
| erstes Viertel | 90° | Entscheidung, Handeln, Krise des Handelns |
| zunehmender Dreiviertelmond | ca. 135° | verfeinern, nachbessern, vorbereiten |
| Vollmond | 180° | Höhepunkt, Sichtbarkeit, Ergebnis, Gefühlsintensität, Bewusstwerdung |
| abnehmender Dreiviertelmond | ca. 225° | teilen, weitergeben, verbreiten |
| letztes Viertel | 270° | überprüfen, loslassen, neu ausrichten |
| Balsamischer Mond | ca. 315° | Abschluss, Ruhe, Vorbereitung auf Neues |

Für Horoskope zählt außerdem, **in welchem Haus** Neu- und Vollmond für das jeweilige Sternzeichen fallen. Ein Vollmond aktiviert immer eine **Achse** (Sonne in einem Haus, Mond im gegenüberliegenden).

## Finsternisse

- **Sonnenfinsternis** = besonderer Neumond nahe den Mondknoten: starker Neubeginn, oft mit Unerwartetem.
- **Mondfinsternis** = besonderer Vollmond nahe den Mondknoten: Abschluss, emotionale Klärung, Loslassen.
- Finsternisse kommen in Phasen (meist zwei bis drei im Abstand von zwei Wochen) zweimal im Jahr und wandern etwa alle 1,5 Jahre auf eine neue Zeichenachse.
- Sie gelten in fast allen Schulen als bedeutende Wendepunkte. Seriöse Texte stellen sie nicht als Gefahr dar.

## Transite im persönlichen Horoskop (Stufe 2 und 3)

- **Wichtigster Faktor**: Aspekte laufender Planeten zu Planeten und Achsen des Geburtshoroskops.
- **Gewicht nach Tempo:** Transite von Pluto, Neptun, Uranus und Saturn wirken über Monate und gelten als prägend; Jupiter als förderlich; Mars, Venus, Merkur, Sonne als kurze Impulse; Mond als Stundenstimmung.
- **Orben eng:** ca. 1°, Höhepunkt bei Exaktheit. Langsame Planeten werden durch Rückläufigkeit oft **dreimal exakt** (direkt, rückläufig, wieder direkt).
- **Rückkehren** (Return): Planet kehrt an seine Geburtsposition zurück. Jupiter-Rückkehr etwa alle 12 Jahre, Saturn-Rückkehr mit ca. 29–30 und 58–59 Jahren, Uranus-Opposition um ca. 42 Jahre ("Midlife").
- **Transite durch Häuser**: Wo ein langsamer Planet gerade durchläuft, liegt ein Lebensthema für längere Zeit.

## Progression und Solar kurz

- **Sekundärprogression:** Für das 30. Lebensjahr wird das Horoskop für den 30. Tag nach der Geburt berechnet. Die meisten Astrolog:innen halten diese Form für die wichtigste Progression. Besonders beachtet: progressiver Mond (wechselt etwa alle 2,5 Jahre das Zeichen) und progressive Mondphase.
- **Solarhoroskop:** zeigt das Klima eines Lebensjahres zwischen zwei Geburtstagen. Hat nur im Zusammenhang mit dem Geburtshoroskop Bedeutung.
- Beide sind für ein Horoskop-Produkt in Stufe 3 interessant (z. B. "Geburtstagshoroskop"), aber kein Muss.
