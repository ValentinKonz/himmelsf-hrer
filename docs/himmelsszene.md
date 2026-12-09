# Himmelsszene

Die 3D-Ansicht des Sonnensystems für die Seite „Dein Himmel": `src/himmelsszene/`, eine
React-Komponente mit Three.js. Sie zeigt den Himmel der Geburt, fährt von der Erde in die Übersicht
und lässt die Zeit bis heute laufen.

## Einbinden

```tsx
import { Himmelsszene } from "./himmelsszene";

<Himmelsszene stand={standgeber} geburt={geburt} heute={heute} hervorgehoben="saturn" />
```

| Eigenschaft | Bedeutung |
|---|---|
| `stand` | Funktion `(zeitpunkt: Date) => Himmelsstand`, siehe unten |
| `geburt`, `heute` | Anfang und Ende des Zeitraffers |
| `hervorgehoben` | Einer von `sonne`, `mond`, `mars`, `merkur`, `jupiter`, `venus`, `saturn`, `rahu`, `ketu`, `erde` oder `null`. Der Körper bekommt einen feinen goldenen Ring und seinen Namen, die übrigen treten zurück. |
| `texturPfad` | Ordner der Planetenbilder, Vorgabe `/himmelsszene/texturen/` |

- Die Komponente füllt die Breite ihres Elternelements im Format 16:9. Die Überschriftenschrift
  kommt aus der CSS-Variablen `--himmelsszene-schrift`.
- Sie lässt sich auf dem Server rendern; WebGL startet erst im Browser. Three.js ist groß, deshalb
  die Komponente mit `React.lazy` nachladen.
- Die Planetenbilder werden nach dem ersten Bild geladen. Bis dahin tragen die Planeten ihren
  Grundton.
- Wer im System „Bewegung reduzieren" gewählt hat, sieht zwei Standbilder (Geburt, Heute) ohne
  Kamerafahrt und ohne Zeitraffer.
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

Die Längen sind tropisch gezählt, also ab dem Frühlingspunkt: Milchstraße und Planetenachsen
liegen in der Szene in diesem Bezug. Die Szene zeigt keinen Tierkreis.

Bis der Rechenkern angeschlossen ist, liefert `beispielstand.ts` Näherungswerte aus mittleren
Bahnelementen (OP-11). Für Deutungen sind sie nicht gedacht.

## Was stimmt und was gestaucht ist

- Länge und Breite jedes Planeten werden unverändert dargestellt: Die Winkel stimmen.
- Der Abstand zur Sonne wird mit der Wurzel gestaucht (`geometrie.ts`), die Größen der Körper sind
  frei gewählt. Die Reihenfolge der Bahnen bleibt.
- Der Mond steht in der richtigen Richtung von der Erde, seine Bahn hat einen festen Radius und
  die wahre Neigung von gut fünf Grad. Rahu und Ketu sind die Schnittpunkte dieser Bahn mit der
  Ekliptik.
- Das Band der Milchstraße liegt in seiner wahren Richtung, die einzelnen Sterne sind erzeugt.

## Bildquellen und Lizenzen

Dateien unter `public/himmelsszene/texturen/`. Werke der NASA sind als Werke der US-Regierung
gemeinfrei; die NASA bittet um Nennung und untersagt den Eindruck einer Empfehlung
([Nutzungshinweise](https://www.nasa.gov/nasa-brand-center/images-and-media/)).

| Datei | Inhalt | Quelle | Bearbeitung |
|---|---|---|---|
| `erde.jpg` | Blue Marble, NASA Earth Observatory | NASA Visible Earth; bezogen aus dem npm-Paket `three-globe` (`example/img/earth-blue-marble.jpg`) | auf 2048 × 1024 verkleinert |
| `venus.jpg` | Radarkarte der Oberfläche (Magellan), NASA/JPL-Caltech | [NASA 3D Resources](https://github.com/nasa/NASA-3D-Resources), `Images and Textures/Venus` | neu komprimiert |
| `mars.jpg` | NASA/JPL-Caltech | NASA 3D Resources, `Images and Textures/Mars` | neu komprimiert |
| `jupiter.jpg` | NASA/JPL-Caltech | NASA 3D Resources, `Images and Textures/Jupiter` | neu komprimiert |
| `saturn.jpg` | NASA/JPL-Caltech | NASA 3D Resources, `Images and Textures/Saturn` | neu komprimiert |

Die NASA nennt die Sammlung „free and without copyright". Ohne Bilddatei, im Browser erzeugt
(`oberflaechen.ts`, `szene.ts`): Sonne, Merkur, Mond, Saturnringe und Sternhimmel. Für Merkur und
Mond lag beim Bau keine gemeinfreie Karte vor (OP-12).
