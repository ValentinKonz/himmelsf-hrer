# 13 Siderischer Tierkreis und indische Astrologie (Jyotish)

Entscheidung vom 9.12.2026: **Das Produkt arbeitet siderisch und orientiert sich an der indischen Tradition.** Diese Datei ersetzt für den Tierkreis die Angaben in `01` und `02` (dort tropisch).

## 1 Was siderisch heißt

- Die zwölf Zeichen bleiben **gleich groß (je 30°)**. Sie sind aber an den Fixsternen verankert, nicht am Frühlingspunkt.
- Siderische Länge = tropische Länge − **Ayanamsa** (der Versatz durch die Präzession).
- Siderisch heißt **nicht** "nach den echten Sternbildern". Die Sternbilder der Astronomie sind ungleich groß, und es sind 13. 2027 steht die Sonne zum Beispiel 44,5 Tage in der Jungfrau, aber nur 6,5 Tage im Skorpion und 18,5 Tage im Schlangenträger (berechnet mit den IAU-Sternbildgrenzen von 1930). Auf der Website sollte man das nicht verwechseln.

## 2 Welcher Versatz: Lahiri

Es gibt mehrere Ayanamsa-Varianten. Für eine Orientierung an der indischen Tradition ist **Lahiri (Chitrapaksha)** die richtige Wahl:

- **Definition:** Der Stern Spica (Sanskrit *Chitra*) steht bei genau 180° siderischer Länge, also 0° Waage.
- **Herkunft:** Empfohlen vom Calendar Reform Committee, das der wissenschaftliche Forschungsrat der indischen Regierung 1952 unter dem Physiker Meghnad Saha einsetzte. Der Bericht erschien 1955. Der neue Nationalkalender gilt seit 22. März 1957 (1. Chaitra 1879 Saka). N. C. Lahiri war Sekretär des Komitees.
- **Verbreitung:** Mit großem Abstand das häufigste System in Indien.
- **Werte:** ca. 23,857° zum 1.1.2000 (J2000), ca. 24,23° im Jahr 2027, wächst um ca. 50,29 Bogensekunden pro Jahr.
- **Kritik** [Konvention]: Spica steht tatsächlich etwas vor 0° Waage. Es gibt Varianten wie "True Chitrapaksha" mit nur winzigem Unterschied. Für Horoskope spielt das keine Rolle.

Andere Varianten (zur Einordnung):

| Ayanamsa | Wert J2000 | Tradition |
|---|---|---|
| **Lahiri** | 23,857° | indischer Regierungsstandard, Jyotish |
| Krishnamurti (KP) | ca. 23,76° | indische KP-Schule |
| Raman | ca. 22,4° | B. V. Raman, Indien |
| Fagan-Bradley | ca. 24,74° | **westlich-siderische** Schule (Cyril Fagan, Donald Bradley, Mitte 20. Jh.) |

Zwischen Lahiri und Fagan-Bradley liegen rund 0,9°. Das ändert nur bei Planeten nahe einer Zeichengrenze das Zeichen.

## 3 Siderische Sonnenzeichen 2027 (Lahiri, berechnet)

Diese Daten ersetzen die tropischen Zeiträume aus `02`. Berechnet mit tropischer Sonnenlänge minus linearem Lahiri-Ayanamsa. Uhrzeit in UT, Tag kann je nach Zeitzone ±1 abweichen.

| Zeichen (Sanskrit) | Sonne tritt ein am | Zeitraum ca. |
|---|---|---|
| Steinbock (Makara) | 14.1. | 14.1.–12.2. |
| Wassermann (Kumbha) | 13.2. | 13.2.–14.3. |
| Fische (Meena) | 15.3. | 15.3.–13.4. |
| Widder (Mesha) | 14.4. | 14.4.–14.5. |
| Stier (Vrishabha) | 15.5. | 15.5.–14.6. |
| Zwillinge (Mithuna) | 15.6. | 15.6.–16.7. |
| Krebs (Karka) | 17.7. | 17.7.–16.8. |
| Löwe (Simha) | 17.8. | 17.8.–16.9. |
| Jungfrau (Kanya) | 17.9. | 17.9.–16.10. |
| Waage (Tula) | 17.10. | 17.10.–15.11. |
| Skorpion (Vrischika) | 16.11. | 16.11.–15.12. |
| Schütze (Dhanu) | 16.12. | 16.12.–13.1. |

**Kontrolle:** Der Eintritt der Sonne in den siderischen Widder (*Mesha Sankranti*) am 14. April und in den Steinbock (*Makar Sankranti*) am 14. Januar sind in Indien bekannte Feiertage. Die Rechnung trifft beide.

**Folge für Nutzer:innen:** Die meisten rutschen gegenüber ihrem gewohnten Sternzeichen eins zurück. Wer am 1. Mai geboren ist, ist tropisch Stier, siderisch Widder. Die Website muss das erklären.

## 4 Die zentrale Konsequenz: In Indien zählt das Mondzeichen

**Das ist der wichtigste Punkt dieser Datei.** In der indischen Astrologie werden Transite (*Gochara*) vom **Mondzeichen der Geburt** aus gelesen (*Janma Rashi* oder *Chandra Lagna*), nicht vom Sonnenzeichen. Begründung der Tradition: Der Mond steht für Geist, Gefühl und das tägliche Erleben. Die Deutung nach dem Sonnenzeichen ist eine westliche Konvention. Indische Tages- und Wochenhoroskope erscheinen deshalb nach den 12 Mondzeichen.

Für das Produkt heißt das:

| Variante | Ausgangspunkt | Daten nötig | Passt zur Aussage "indische Tradition" |
|---|---|---|---|
| **A Westlich-siderisch** | siderisches Sonnenzeichen | nichts oder Geburtsdatum | nur eingeschränkt; ehrlicher wäre "an den Sternen ausgerichtet" |
| **B Jyotish-orientiert** | siderisches **Mondzeichen** (Rashi) | Geburtsdatum, besser mit Uhrzeit | ja |

Zu B: Der Mond wechselt etwa alle 2,25 Tage das Zeichen. An rund 44 % aller Tage wechselt er also im Tagesverlauf. Ohne Geburtszeit lässt sich das Mondzeichen an diesen Tagen nicht sicher bestimmen. Lösung: Das Programm rechnet aus, ob am Geburtstag ein Wechsel stattfand, und fragt nur dann nach der ungefähren Uhrzeit.

Die Rechentechnik ist für A und B identisch. Nur der Ausgangspunkt der Häuserzählung ändert sich (Regel aus `06`, mit dem Mondzeichen statt dem Sonnenzeichen).

## 5 Grundbausteine des Jyotish

### Neun Grahas (Planeten)
Sonne (*Surya*), Mond (*Chandra*), Mars (*Mangala*), Merkur (*Budha*), Jupiter (*Guru*), Venus (*Shukra*), Saturn (*Shani*), **Rahu** (aufsteigender Mondknoten), **Ketu** (absteigender Mondknoten).

- **Uranus, Neptun und Pluto gehören nicht zur klassischen indischen Astrologie.** Wer sich auf die indische Tradition beruft, lässt sie weg oder kennzeichnet sie als westliche Ergänzung.
- Rahu und Ketu gelten als "Schattenplaneten" und laufen immer rückläufig, genau gegenüber.
- [Konvention] Mittlerer oder wahrer Knoten: beide sind in Indien in Gebrauch.

### Herrschaft und Würden
Herrscher der Zeichen wie in der klassischen westlichen Tabelle in `03` (ohne moderne Herrscher). Erhöhung und Fall haben im Jyotish einen **exakten Grad** [unsicher, Grundwissen, nicht durch die Recherche belegt]:

| Graha | Erhöhung (*Uccha*) | Fall (*Neecha*) |
|---|---|---|
| Sonne | 10° Widder | 10° Waage |
| Mond | 3° Stier | 3° Skorpion |
| Mars | 28° Steinbock | 28° Krebs |
| Merkur | 15° Jungfrau | 15° Fische |
| Jupiter | 5° Krebs | 5° Steinbock |
| Venus | 27° Fische | 27° Jungfrau |
| Saturn | 20° Waage | 20° Widder |

Rahu und Ketu: Zuordnungen schulabhängig [Konvention].

### Häuser (*Bhavas*)
Klassisch **Ganzzeichenhäuser**: Das ganze Zeichen des Aszendenten (*Lagna*) ist das 1. Haus. Die Lebensbereiche entsprechen weitgehend `04`.

### Aspekte (*Drishti*)
Ganz anders als im Westen:
- Aspekte gelten **zeichenweise**, ohne Orben.
- **Jeder Graha** aspektiert das 7. Zeichen von sich aus (Gegenzeichen).
- **Sonderaspekte:** Mars zusätzlich das 4. und 8., Jupiter das 5. und 9., Saturn das 3. und 10. Zeichen. Manche Schulen geben Rahu und Ketu ebenfalls das 5. und 9. [Konvention].
- Sonderaspekte wirken **nur in eine Richtung**.
- Jupiters Blick gilt als schützend und fördernd, der von Saturn und Mars als belastend.

### Wohltäter und Übeltäter
Natürliche Wohltäter: Jupiter, Venus, zunehmender Mond, Merkur (wenn nicht belastet). Natürliche Übeltäter: Saturn, Mars, Sonne, Rahu, Ketu, abnehmender Mond. Jyotish wertet also deutlicher als die moderne westliche Astrologie. Für die Texte gelten trotzdem die Ethik-Regeln aus `09`: Herausforderungen als Aufgabe beschreiben, keine Angst.

## 6 Gochara: Transite vom Mondzeichen aus

Die Häuser werden vom Mondzeichen aus gezählt (Mondzeichen = 1. Haus). Für jeden Graha gibt es Häuser, in denen sein Transit als **günstig** gilt:

| Graha | Verweildauer pro Zeichen | günstige Häuser vom Mondzeichen |
|---|---|---|
| Sonne | ca. 1 Monat | 3, 6, 10, 11 |
| Mond | ca. 2,25 Tage | 1, 3, 6, 7, 10, 11 |
| Mars | ca. 45 Tage | 3, 6, 11 |
| Merkur | ca. 3–4 Wochen | 2, 4, 6, 8, 10, 11 [unsicher, nicht in der Quelle] |
| Jupiter | ca. 1 Jahr | 2, 5, 7, 9, 11 |
| Venus | ca. 4 Wochen | 1, 2, 3, 4, 5, 8, 9, 11, 12 [unsicher, nicht in der Quelle] |
| Saturn | ca. 2,5 Jahre | 3, 6, 11 |
| Rahu / Ketu | ca. 1,5 Jahre | 3, 6, 11 |

Faustregel der Tradition: Die Übeltäter (Saturn, Mars, Rahu, Ketu, Sonne) wirken in den **Wachstumshäusern 3, 6, 11** gut. Das 11. Haus gilt für alle Grahas als günstig.

Weitere bekannte Regeln:
- **Sade Sati:** Saturn läuft durch das 12., 1. und 2. Haus vom Mondzeichen, zusammen rund 7,5 Jahre. Gilt als anstrengende Reifezeit. Der Agent beschreibt sie ohne Angstsprache.
- **Doppeltransit:** Für größere Ereignisse sollen nach verbreiteter Lehre Jupiter **und** Saturn das betreffende Haus gleichzeitig berühren (durch Stand oder Aspekt).
- **Vedha (Hindernispunkte)** [Konvention]: Ein günstiger Transit kann durch einen Planeten in einem bestimmten anderen Haus aufgehoben werden. Nicht recherchiert, für den Anfang weglassen.
- **Ashtakavarga** [Konvention]: Punktesystem, das Transite verfeinert. Braucht das vollständige Geburtshoroskop. Für den Anfang weglassen.
- Die Tradition betont: Transite zeigen Tendenz und Zeitpunkt, kein Urteil. Ergebnis hängt von Einsatz, Entscheidung und dem ganzen Horoskop ab. Das passt zu `09`.

## 7 Nakshatras (Mondhäuser)

Der Tierkreis wird zusätzlich in **27 Nakshatras zu je 13°20'** geteilt, beginnend bei 0° siderischem Widder. Jedes hat einen Herrscher in fester Reihenfolge. Das Nakshatra des Mondes bei der Geburt (*Janma Nakshatra*) gilt als sehr persönlich. Auch das Tages-Nakshatra des laufenden Mondes ist ein klassischer Tagesfaktor.

[unsicher, Grundwissen] Reihenfolge mit Herrschern:

| Nr | Nakshatra | Herrscher | Nr | Nakshatra | Herrscher | Nr | Nakshatra | Herrscher |
|---|---|---|---|---|---|---|---|---|
| 1 | Ashwini | Ketu | 10 | Magha | Ketu | 19 | Mula | Ketu |
| 2 | Bharani | Venus | 11 | Purva Phalguni | Venus | 20 | Purva Ashadha | Venus |
| 3 | Krittika | Sonne | 12 | Uttara Phalguni | Sonne | 21 | Uttara Ashadha | Sonne |
| 4 | Rohini | Mond | 13 | Hasta | Mond | 22 | Shravana | Mond |
| 5 | Mrigashira | Mars | 14 | Chitra | Mars | 23 | Dhanishta | Mars |
| 6 | Ardra | Rahu | 15 | Swati | Rahu | 24 | Shatabhisha | Rahu |
| 7 | Punarvasu | Jupiter | 16 | Vishakha | Jupiter | 25 | Purva Bhadrapada | Jupiter |
| 8 | Pushya | Saturn | 17 | Anuradha | Saturn | 26 | Uttara Bhadrapada | Saturn |
| 9 | Ashlesha | Merkur | 18 | Jyeshtha | Merkur | 27 | Revati | Merkur |

Rechnung: `Nakshatra-Nr = floor(Mond_siderisch / 13,3333°) + 1`

Bedeutungen der einzelnen Nakshatras sind umfangreich und schulabhängig. Falls das Produkt sie nutzt, eigene Recherche nötig.

## 8 Panchanga: der indische Tageskalender

Indische Tageshoroskope und Kalender beruhen auf fünf Elementen (*Panchanga* = "fünf Glieder") [unsicher, Grundwissen]:

| Element | Rechnung | Anzahl |
|---|---|---|
| **Tithi** (Mondtag) | (Mond − Sonne) / 12°, abgerundet + 1 | 30 pro Mondmonat (15 zunehmend, 15 abnehmend) |
| **Vara** (Wochentag) | Wochentag, jeder mit einem Graha als Herrscher (So = Sonne, Mo = Mond, Di = Mars, Mi = Merkur, Do = Jupiter, Fr = Venus, Sa = Saturn) | 7 |
| **Nakshatra** | Mondstand / 13°20' | 27 |
| **Yoga** | (Sonne + Mond, beide siderisch) / 13°20' | 27 |
| **Karana** | halber Tithi (6°-Schritte) | 11 Typen, 60 pro Monat |

Diese Werte sind rein rechnerisch und geben Tageshoroskopen eine echte indische Grundlage. Die Bedeutungen der einzelnen Tithis, Yogas und Karanas sind hier nicht recherchiert.

## 9 Vimshottari Dasha (Lebensperioden)

Das wichtigste indische Zeitsystem für persönliche Horoskope [unsicher, Grundwissen]: Ein 120-Jahre-Zyklus aus neun Planetenperioden. Ketu 7, Venus 20, Sonne 6, Mond 10, Mars 7, Rahu 18, Jupiter 16, Saturn 19, Merkur 17 Jahre. Die Startperiode ergibt sich aus dem Nakshatra des Geburtsmondes, ihr Restanteil aus der Position des Mondes darin. Die Tradition beschreibt Dasha als "Versprechen" und Gochara als "Auslieferung" eines Ereignisses.

Nur für eine spätere Ausbaustufe mit vollständigen Geburtsdaten relevant.

## 10 Formulierung auf der Website [Vorschlag]

- Ehrlich benennen, was übernommen wird: siderischer Tierkreis nach Lahiri, Zählung vom Mondzeichen, Gochara-Regeln. Was nicht übernommen wird, ebenfalls nennen (z. B. Ashtakavarga).
- Jyotish ist eine lebendige Praxis mit eigener Ausbildung und religiösem Kontext. Formulierungen wie "uralte asiatische Weisheit" wirken exotisierend. Besser: konkret sagen, welche Methode aus welcher Tradition stammt.
- Nicht "die echten Sternbilder" versprechen (siehe Abschnitt 1).
