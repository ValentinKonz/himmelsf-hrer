# Himmelsszene

Die 3D-Ansicht des Sonnensystems für die Seite „Dein Himmel": `src/himmelsszene/`, eine
React-Komponente mit Three.js. Sie zeigt den Himmel der Geburt von der Erde aus, fährt in die
Übersicht, lässt die Zeit bis heute laufen und kehrt zur Erde zurück. Dann ruht das Bild.

## Einbinden

```tsx
import { Himmelsszene } from "./himmelsszene";

<Himmelsszene stand={standgeber} geburt={geburt} heute={heute} hervorgehoben="saturn" />
```

| Eigenschaft | Bedeutung |
|---|---|
| `stand` | Funktion `(zeitpunkt: Date) => Himmelsstand`, siehe unten. Sie darf bei jedem Rendern neu entstehen; neu aufgebaut wird die Szene nur bei anderem `geburt`, `heute` oder `texturPfad`. |
| `geburt`, `heute` | Anfang und Ende des Zeitraffers |
| `hervorgehoben` | Einer von `sonne`, `mond`, `mars`, `merkur`, `jupiter`, `venus`, `saturn`, `rahu`, `ketu`, `erde` oder `null`. Der Körper bekommt einen feinen goldenen Ring und seinen Namen, die übrigen treten zurück. |
| `texturPfad` | Ordner der Planetenbilder, Vorgabe `/himmelsszene/texturen/` |

- Die Komponente füllt die Breite ihres Elternelements im Format 16:9. Die Überschriftenschrift
  kommt aus der CSS-Variablen `--himmelsszene-schrift`.
- Sie lässt sich auf dem Server rendern; WebGL startet erst im Browser. Three.js ist groß, deshalb
  die Komponente mit `React.lazy` nachladen.
- Die Planetenbilder werden nach dem ersten Bild geladen. Bis dahin tragen die Planeten ihren
  Grundton.
- Der Ablauf dauert 68 Sekunden, lässt sich anhalten und endet von selbst. Danach und im
  angehaltenen Zustand wird nicht weiter gezeichnet.
- Wer im System „Bewegung reduzieren" gewählt hat, sieht Standbilder (Geburt oder Heute, von der
  Erde oder in der Übersicht) ohne Kamerafahrt und ohne Zeitraffer.
- Scheitert WebGL oder wirft `stand` (etwa außerhalb des Bereichs des Rechenkerns), zeigt die
  Komponente einen Ersatztext und meldet den Fehler in der Konsole.
- Die Szene lädt nichts von fremden Servern und gibt keine Daten weiter (C6). Das Geburtsdatum
  steht nur im Bild.
- Vorschau mit Beispieldaten: `npm run vorschau`.

## Schnittstelle zum Rechenkern

Festgelegt in [`typen.ts`](../src/himmelsszene/typen.ts). Die Szene rechnet keine Planetenstände.
Sie ruft `stand` im Zeitraffer bei jedem Bild auf, die Funktion muss also sofort antworten.

| Feld | Inhalt |
|---|---|
| `planeten.<id>` für `merkur`, `venus`, `erde`, `mars`, `jupiter`, `saturn` | `laenge` und `breite`: heliozentrisch ekliptikal in Grad, Länge ab dem Frühlingspunkt; `abstand` zur Sonne in Astronomischen Einheiten |
| `mond` | `laenge` und `breite` geozentrisch ekliptikal in Grad |
| `rahu` | geozentrische Länge des aufsteigenden Mondknotens in Grad; Ketu liegt gegenüber |
| `ayanamsha` | Ayanamsha in Grad; bei dieser tropischen Länge beginnt der siderische Widder |

Alle Längen sind tropisch gezählt, also ab dem Frühlingspunkt. Den siderischen Tierkreis legt die
Szene selbst über `ayanamsha` an.

Bis der Rechenkern angeschlossen ist, liefert `beispielstand.ts` Näherungswerte aus mittleren
Bahnelementen (OP-11). Für Deutungen sind sie nicht gedacht.

## Welche Winkel stimmen

Die Szene hat zwei Ansichten, und nur eine zeigt, was die Deutung braucht.

- **Von der Erde (Tierkreisring): stimmt geozentrisch.** Auf dem Ring um die Erde steht jede Marke
  unter der wahren ekliptikalen Länge, unter der Sonne, Mond, Planeten, Rahu und Ketu von der Erde
  aus stehen, gerechnet mit den wahren Abständen (`geozentrischeLaenge`). Die zwölf Felder sind
  die siderischen Zeichen. Das ist die Ansicht, die zu Mondzeichen und Graden der Seite passt.
  Die Breite über oder unter der Ekliptik zeigt der Ring nicht.
- **Übersicht: stimmt nur von der Sonne aus.** Länge und Breite jedes Planeten sind
  heliozentrisch unverändert, der Abstand zur Sonne ist mit der Wurzel gestaucht (`geometrie.ts`).
  Die Richtung von der Erde zu einem Planeten weicht dadurch in der Übersicht um bis zu rund 19
  Grad von der wahren ab. Aus der Übersicht lässt sich kein Zeichen ablesen, und Rückläufigkeit
  ist dort nicht zu sehen.
- Die Körper selbst (nicht ihre Marken) stehen auch in der Nahansicht an ihren gestauchten Orten.
  Der Mond steht in der wahren Richtung, seine Bahn hat einen festen Radius und die wahre Neigung
  von gut fünf Grad; Rahu und Ketu sind ihre Schnittpunkte mit der Ekliptik.
- Die Größen der Körper sind frei gewählt. Das Band der Milchstraße liegt in seiner wahren
  Richtung, die einzelnen Sterne sind erzeugt.

## Bildquellen und Lizenzen

Dateien unter `public/himmelsszene/texturen/`. Werke der NASA sind als Werke der US-Regierung
gemeinfrei; die NASA bittet um Nennung und untersagt den Eindruck einer Empfehlung
([Nutzungshinweise](https://www.nasa.gov/nasa-brand-center/images-and-media/)).

| Datei | Inhalt | Quelle | Bearbeitung |
|---|---|---|---|
| `erde.jpg` | Blue Marble | npm-Paket `three-globe` 2.45.7, `example/img/earth-blue-marble.jpg` (SHA-256 `228deba2e4b6…`); dem Namen nach die Blue-Marble-Karte der NASA, nicht belegt | auf 2048 × 1024 verkleinert |
| `venus.jpg` | Radarkarte der Oberfläche | `Images and Textures/Venus/Venus.jpg` (`e395bced59e9…`) | neu komprimiert |
| `mars.jpg` | Oberfläche | `Images and Textures/Mars/Mars.jpg` (`12ec6bf02ebd…`) | neu komprimiert |
| `jupiter.jpg` | Wolkenbänder | `Images and Textures/Jupiter/Jupiter.jpg` (`ac2d387f8ea5…`) | neu komprimiert |
| `saturn.jpg` | Wolkenbänder | `Images and Textures/Saturn/Saturn.jpg` (`d959a239e3d8…`) | neu komprimiert |

Venus, Mars, Jupiter und Saturn stammen aus [NASA 3D Resources](https://github.com/nasa/NASA-3D-Resources),
Commit `11ebb4ee043715aefbba6aeec8a61746fad67fa7`. Die NASA nennt die Sammlung „free and without
copyright". Eine Urheberzeile je Datei liegt dort nicht bei; Mission und Bearbeiter der einzelnen
Karte sind deshalb nicht belegt, und die Herkunft der Erdkarte ist nur aus zweiter Hand bekannt
(OP-12). Die Komponente zeigt den Bildnachweis „NASA/JPL-Caltech, NASA Earth Observatory" im Bild.

Ohne Bilddatei, im Browser erzeugt (`oberflaechen.ts`, `szene.ts`): Sonne, Merkur, Mond,
Saturnringe, Sternhimmel und Tierkreisring. Für Merkur und Mond lag beim Bau keine gemeinfreie
Karte vor (OP-12).
