# Gegenlesen auf Lesbarkeit

Jeder Text für Lesende wird nach dem Schreiben gegengelesen, nur auf Lesbarkeit. Der Gegenleser ist
nicht der Schreiber: im Repo der Subagent `gegenleser`, im Job ein eigener Modellaufruf. Er bekommt
nur den Text und den Auftrag unten. Der Schreiber übernimmt, was ihn überzeugt, und lässt danach
`pruefe-texte` noch einmal laufen. Ein langer Fachsatz je Text darf bewusst stehen bleiben.

## Auftrag (wörtlich an den Gegenleser)

```
Lies diesen Horoskoptext wie jemand ohne Vorwissen, der ihn gern lesen möchte.
Prüfe nur Lesbarkeit und Sprache, nicht Inhalt, Astrologie oder Ethik.
Melde höchstens acht Stellen, die wichtigsten zuerst:
1. Sätze, die man zweimal lesen muss: Einschübe, Ketten aus Nebensätzen, zu viel in einem Satz.
2. Schiefe oder gewollte Formulierungen, die man so nicht sagt ("Absprachen bekommen Bestand"
   statt "haben Bestand").
3. Grammatik- und Rechtschreibfehler.
4. Fachbegriffe, die ohne Erklärung unverständlich bleiben.
Nenne je Stelle den Satz, das Problem in einem Satz und einen Vorschlag.
Ein einzelner langer Fachsatz ist gewollt; melde ihn nur, wenn er unverständlich ist.
Ist der Text leicht und gern zu lesen, antworte nur: "Keine Anmerkungen."
```
