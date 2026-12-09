# 14 Berechnung der Planetenpositionen (Spezifikation für die Eigenentwicklung)

Entscheidung vom 9.12.2026: Die Planetenbahnen werden **selbst programmiert**, ohne Astrologie- oder Astronomie-Bibliothek. Diese Datei beschreibt, was der Code leisten muss, nach welchen veröffentlichten Verfahren, und wie man prüft, ob er stimmt.

## 1 Benötigte Genauigkeit

Für Horoskope reicht eine Genauigkeit von **etwa 1 Bogenminute (1/60°)**. Kritisch ist nur der Moment, in dem ein Planet eine Zeichengrenze oder Nakshatra-Grenze überschreitet:

| Körper | Bewegung pro Tag | 1′ Fehler verschiebt Zeichenwechsel um |
|---|---|---|
| Mond | ca. 13° | ca. 2 Minuten |
| Sonne | ca. 1° | ca. 25 Minuten |
| Saturn | ca. 0,03° | ca. 12 Stunden |

Das ist für Tages-, Wochen- und Monatshoroskope unproblematisch.

## 2 Verfahren zur Auswahl

| Verfahren | Genauigkeit | Aufwand | Quelle |
|---|---|---|---|
| **Schlyter** | Sonne und innere Planeten unter 1′, äußere ca. 1′, Mond 1–2′ | gering, wenige hundert Zeilen | Paul Schlyter, *How to compute planetary positions*, stjarnhimlen.se/comp/ppcomp.html (frei im Netz) |
| **Meeus** | Bogensekunden | mittel bis hoch | Jean Meeus, *Astronomical Algorithms* (2. Aufl. 1998, Buch): gekürzte VSOP87-Reihen für Planeten, Kapitel 47 für den Mond, Kapitel 37 für Pluto |

**Empfehlung:** mit Schlyter anfangen. Es reicht für das Produkt. Meeus nur, falls später Bogensekunden nötig werden.

### Schlyter in Kurzform
- **Zeitskala:** Tageszahl *d* ab 2000 Jan 0.0 UT, Uhrzeit als UT/24 addiert.
- **Bahnelemente** je Körper: Knotenlänge N, Neigung i, Perihelargument w, große Halbachse a, Exzentrizität e, mittlere Anomalie M. Die meisten sind linear in *d*. Die Sonne wird als Bahn um die feste Erde behandelt.
- **Schiefe der Ekliptik:** ecl = 23,4393° − 3,563·10⁻⁷·d
- **Kepler-Gleichung** M = E − e·sin E: Näherung oder Newton-Iteration bis zur Konvergenz.
- **Umrechnung:** Bahnebene → heliozentrisch ekliptikal → durch Addition des Sonnenvektors **geozentrisch** (für Astrologie zählt die Sicht von der Erde).
- **Störungen:** Mond 12 Längenterme (u. a. Evektion, Variation, jährliche Gleichung), Jupiter 7, Saturn 5, Uranus 3 Längenterme. Merkur, Venus, Mars ohne Störungsterme.
- **Pluto:** keine Bahntheorie, sondern eine Kurvenanpassung an NASA-Daten, gültig etwa 1800–2100.
- **Bezugssystem:** Die Elemente enthalten die Präzession bereits. Ohne weitere Korrektur liefern sie Längen **bezogen auf das Äquinoktium des Datums**. Das ist genau die tropische Länge, die für die siderische Umrechnung gebraucht wird. Die Korrektur auf eine Standardepoche aus dem Originaltext **nicht** anwenden.
- **Vernachlässigt:** Nutation, Aberration, Lichtlaufzeit, Unterschied TT/UT. Alle zusammen meist unter 1′.

## 3 Rechenkette

```
Lokale Zeit + Ort
  → UT (Zeitzone inkl. historischer Sommerzeit)
  → Tageszahl d (Schlyter) bzw. Julianisches Datum (Meeus)
  → Bahnelemente zum Zeitpunkt
  → Kepler → heliozentrisch → geozentrische ekliptikale Länge λ (tropisch, Äquinoktium des Datums)
  → λ_sid = (λ − Ayanamsa) mod 360
  → Zeichen = floor(λ_sid / 30), Grad = λ_sid mod 30
```

### Ayanamsa (Lahiri, linear)

```
Ayanamsa(°) = 23,857 + 50,29″ × Jahre seit J2000 / 3600
Jahre seit J2000 = (JD − 2451545,0) / 365,25     bzw. (d − 1,5) / 365,25 bei Schlyter
```

Geprüft: liefert 24,233° für den 9.12.2026 und trifft die bekannten Sankranti-Daten (siehe Abschnitt 6). Der Unterschied zur exakten Lahiri-Definition liegt im Bereich von Bogensekunden.

### Mondknoten (Rahu, Ketu)
- **Mittlerer Knoten** (Meeus): Ω = 125,04452° − 1934,136261°·T + 0,0020708°·T² + T³/450000, T = Julianische Jahrhunderte seit J2000. Bei Schlyter entspricht das dem Element N des Mondes.
- Rahu = Ω (tropisch) − Ayanamsa. **Ketu = Rahu + 180°.**
- Der wahre Knoten schwankt um bis zu ca. 1,5° um den mittleren. Braucht zusätzliche Terme (Meeus). [Konvention]

### ΔT (Unterschied Erdzeit zu Weltzeit)
Aktuell rund 69 Sekunden [unsicher, Größenordnung]. Bei Schlyter vernachlässigt. Wirkt sich nur beim Mond messbar aus (ca. 0,01°).

## 4 Abgeleitete Größen

Alle werden aus den Längen berechnet, ohne weitere Astronomie.

| Größe | Rechnung |
|---|---|
| **Rückläufig** | Länge(t + 1 Tag) − Länge(t) < 0 (Differenz auf −180…180° normieren). Sonne und Mond nie, Rahu/Ketu immer. |
| **Station** | Vorzeichenwechsel der Tagesbewegung; Zeitpunkt per Intervallhalbierung |
| **Zeichenwechsel (Ingress)** | Zeichen in Schritten prüfen (Mond: 1 h, Sonne: 6 h, langsame Planeten: 1 Tag), bei Wechsel per Intervallhalbierung auf die Minute genau. Achtung: Bei Rückläufigkeit kann ein Planet mehrfach über dieselbe Grenze laufen. |
| **Aspekt exakt** | Nullstelle von (Winkelabstand − Aspektwinkel); Schrittweite wie oben, dann Intervallhalbierung |
| **Elongation** | E = (λ_Mond − λ_Sonne) mod 360. Gleich in tropisch und siderisch, weil sich das Ayanamsa aufhebt. |
| **Mondphase** | Neumond E = 0°, erstes Viertel 90°, Vollmond 180°, letztes Viertel 270° |
| **Tithi** | floor(E / 12) + 1 (1 bis 30) |
| **Nakshatra** | floor(λ_sid_Mond / 13,3333) + 1 (1 bis 27) |
| **Yoga** | floor(((λ_sid_Sonne + λ_sid_Mond) mod 360) / 13,3333) + 1 |
| **Karana** | floor(E / 6) + 1 (1 bis 60), Zuordnung zu den 11 Karana-Namen nach Tabelle [nicht recherchiert] |
| **Haus vom Zeichen** | ((Planetenzeichen − Ausgangszeichen + 12) mod 12) + 1, Ausgangszeichen = siderisches Mond- oder Sonnenzeichen |
| **Drishti** | zeichenweise: alle Grahas Haus 7 von sich; Mars 4, 8; Jupiter 5, 9; Saturn 3, 10 |
| **Sade Sati** | Saturn im 12., 1. oder 2. Zeichen vom Geburtsmond |

### Finsternisse
Eine Finsternis ist möglich, wenn Neu- oder Vollmond nahe an einem Mondknoten stattfindet. Grobe Regel [unsicher]: Sonnenfinsternis möglich, wenn die Sonne bei Neumond weniger als ca. 15–18° vom Knoten entfernt ist; Mondfinsternis bei Vollmond weniger als ca. 9–12°. Exakte Vorhersage ist aufwendig. **Pragmatisch:** die öffentlichen Finsternislisten der NASA (Fred Espenak) als Tabelle hinterlegen und mit der eigenen Rechnung abgleichen.

## 5 Für persönliche Horoskope: Aszendent (Lagna)

Nur nötig, wenn später Geburtszeit und -ort verwendet werden. Standardformel der sphärischen Astronomie [unsicher, vor Nutzung gegen Testwerte prüfen]:

```
θ    = lokale Sternzeit in Grad (aus Greenwich-Sternzeit + geografische Länge Ost)
ε    = Schiefe der Ekliptik
φ    = geografische Breite
ASC  = atan2( cos θ , −( sin θ · cos ε + tan φ · sin ε ) )   (in 0…360° bringen)
Lagna (siderisch) = ASC − Ayanamsa
```

Mit Ganzzeichenhäusern (Jyotish-Standard) ist danach nichts weiter zu rechnen: Das Zeichen des Lagna ist das 1. Haus.

## 6 Testwerte

Zur Prüfung des eigenen Codes. Erzeugt mit einer unabhängigen Astronomie-Bibliothek (Astronomy Engine), deren tropische Werte für den 14.10.2026 mit der Ephemeride von Astrodienst auf die Bogenminute übereinstimmten. Tropisch = geozentrisch scheinbar, Äquinoktium des Datums. Siderisch = Lahiri linear wie oben.

**Toleranz** für Schlyter-Code: Sonne, Merkur, Venus, Mars ±0,02°; Jupiter bis Pluto ±0,03°; Mond ±0,05°. Größere Abweichungen deuten auf einen Fehler.

### 1.1.2000, 12:00 UT (Ayanamsa 23,857°)
| Körper | tropisch | siderisch | Zeichen sid. |
|---|---|---|---|
| Sonne | 280,369 | 256,512 | Schütze 16,51 |
| Mond | 223,324 | 199,467 | Waage 19,47 |
| Merkur | 271,889 | 248,032 | Schütze 8,03 |
| Venus | 241,565 | 217,708 | Skorpion 7,71 |
| Mars | 327,964 | 304,107 | Wassermann 4,11 |
| Jupiter | 25,254 | 1,397 | Widder 1,40 |
| Saturn | 40,396 | 16,539 | Widder 16,54 |
| Uranus | 314,806 | 290,949 | Steinbock 20,95 |
| Neptun | 303,195 | 279,338 | Steinbock 9,34 |
| Pluto | 251,455 | 227,598 | Skorpion 17,60 |
| Rahu (mittl.) | 125,044 | 101,187 | Krebs 11,19 |

Nakshatra des Mondes: 15 (Swati). Tithi: 26.

### 9.12.2026, 12:00 UT (Ayanamsa 24,233°)
| Körper | tropisch | siderisch | Zeichen sid. |
|---|---|---|---|
| Sonne | 257,418 | 233,185 | Skorpion 23,18 |
| Mond | 262,492 | 238,258 | Skorpion 28,26 |
| Merkur | 244,777 | 220,544 | Skorpion 10,54 |
| Venus | 213,549 | 189,315 | Waage 9,32 |
| Mars | 154,862 | 130,629 | Löwe 10,63 |
| Jupiter | 147,004 | 122,770 | Löwe 2,77 |
| Saturn | 7,930 | 343,697 | Fische 13,70 (rückläufig, kurz vor Station) |
| Uranus | 63,113 | 38,880 | Stier 8,88 (rückläufig) |
| Neptun | 1,620 | 337,386 | Fische 7,39 (rückläufig) |
| Pluto | 303,746 | 279,513 | Steinbock 9,51 |
| Rahu (mittl.) | 324,033 | 299,799 | Steinbock 29,80 |

Nakshatra des Mondes: 18 (Jyeshtha). Tithi: 1 (Neumond am 9.12.).

### 14.4.2027, 12:00 UT (Ayanamsa 24,238°)
| Körper | tropisch | siderisch | Zeichen sid. |
|---|---|---|---|
| Sonne | 24,324 | 0,086 | Widder 0,09 (Mesha Sankranti am Vormittag) |
| Mond | 121,471 | 97,233 | Krebs 7,23 |
| Merkur | 9,659 | 345,421 | Fische 15,42 |
| Venus | 353,140 | 328,902 | Wassermann 28,90 |
| Mars | 141,895 | 117,657 | Krebs 27,66 |
| Jupiter | 136,999 | 112,761 | Krebs 22,76 |
| Saturn | 18,520 | 354,282 | Fische 24,28 |
| Uranus | 63,403 | 39,165 | Stier 9,17 |
| Neptun | 4,854 | 340,616 | Fische 10,62 |
| Pluto | 307,045 | 282,806 | Steinbock 12,81 |
| Rahu (mittl.) | 317,360 | 293,122 | Steinbock 23,12 |

### Ereignis-Tests 2027
| Test | Erwartung |
|---|---|
| Sonne tritt in siderischen Steinbock (Makar Sankranti) | 14.1.2027, ca. 16 Uhr UT |
| Sonne tritt in siderischen Widder (Mesha Sankranti) | 14.4.2027, ca. 10 Uhr UT |
| Neumond / Sonnenfinsternis | 2.8.2027, Sonne und Mond auf ca. 15,8° siderischem Krebs (tropisch ca. 10° Löwe) |
| Jupiter Trigon Saturn exakt | 3.4.2027 (tropisch 17° Löwe/Widder) |
| Merkur rückläufig | ab 9.2.2027 |

## 7 Typische Fehlerquellen

1. **Zeitzonen und Sommerzeit** bei Geburtsdaten. Historische Regeln aus der tz-Datenbank (IANA) verwenden, nicht selbst erfinden. Häufigste Fehlerquelle in Astrologie-Software überhaupt.
2. **Heliozentrisch statt geozentrisch.** Astrologie braucht die Sicht von der Erde.
3. **Grad und Bogenmaß** vertauscht; Winkel nicht auf 0–360° normiert.
4. **Ayanamsa doppelt** abgezogen oder bei Elongation abgezogen (dort hebt es sich auf).
5. **Rückläufigkeit beim Ingress:** Mehrfache Grenzüberschreitungen nicht übersehen.
6. **Gültigkeitsbereich:** Schlyters Pluto-Formel gilt etwa 1800–2100, die Uranus- und Neptun-Elemente nur einige Jahrhunderte. Für Geburtsdaten ab 1900 und Vorhersagen bis 2100 kein Problem.
