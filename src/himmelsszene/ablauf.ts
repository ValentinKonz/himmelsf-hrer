// Zeitlicher Ablauf der Szene: Kamerafahrt von der Erde in die Übersicht, kurzer Halt, der
// Zeitraffer von der Geburt bis heute, Rückkehr zur Erde. Danach ruht das Bild.

export const ABLAUF = { anflug: 14, halt: 2, zeitraffer: 40, rueckkehr: 12 } as const;

export const GESAMTDAUER = ABLAUF.anflug + ABLAUF.halt + ABLAUF.zeitraffer + ABLAUF.rueckkehr;

export type Abschnitt = "geburt" | "zeitraffer" | "heute";

export interface Ablaufstand {
  abschnitt: Abschnitt;
  /** Dargestellter Zeitpunkt in Millisekunden seit 1970 (UTC). */
  zeit: number;
  /** 0: Kamera bei der Erde mit dem Tierkreisring, 1: Übersicht über das Sonnensystem. */
  uebersicht: number;
  /** 0: Die Übersicht blickt aus der Richtung der Geburt, 1: aus der Richtung von heute. */
  schwenk: number;
  /** Wahr, sobald sich nichts mehr bewegt. */
  fertig: boolean;
}

// Geschwindigkeit und Beschleunigung sind an beiden Enden null: kein Ruck beim Anfahren und Halten.
function sanft(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function ablauf(sekunden: number, geburt: number, heute: number): Ablaufstand {
  const imZeitraffer = sekunden - ABLAUF.anflug - ABLAUF.halt;
  const inRueckkehr = imZeitraffer - ABLAUF.zeitraffer;
  // Die Übersicht dreht sich während Halt und Zeitraffer dorthin, wo die Erde heute steht:
  // So führt die Rückkehr auf kurzem Weg zur Erde und nicht quer durch die Sonne.
  const schwenk = sanft((sekunden - ABLAUF.anflug) / (ABLAUF.halt + ABLAUF.zeitraffer));
  if (imZeitraffer < 0) {
    return { abschnitt: "geburt", zeit: geburt, uebersicht: sanft(sekunden / ABLAUF.anflug), schwenk, fertig: false };
  }
  if (inRueckkehr < 0) {
    const zeit = geburt + (heute - geburt) * sanft(imZeitraffer / ABLAUF.zeitraffer);
    return { abschnitt: "zeitraffer", zeit, uebersicht: 1, schwenk, fertig: false };
  }
  const uebersicht = 1 - sanft(inRueckkehr / ABLAUF.rueckkehr);
  return { abschnitt: "heute", zeit: heute, uebersicht, schwenk: 1, fertig: inRueckkehr >= ABLAUF.rueckkehr };
}
