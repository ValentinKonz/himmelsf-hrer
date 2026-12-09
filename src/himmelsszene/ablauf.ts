// Zeitlicher Ablauf der Szene: Kamerafahrt von der Erde in die Übersicht, kurzer Halt, dann der
// Zeitraffer von der Geburt bis heute.

export const ABLAUF = { anflug: 14, halt: 2, zeitraffer: 40 } as const;

export type Abschnitt = "geburt" | "zeitraffer" | "heute";

export interface Ablaufstand {
  abschnitt: Abschnitt;
  /** Dargestellter Zeitpunkt in Millisekunden seit 1970 (UTC). */
  zeit: number;
  /** 0: Kamera nah an der Erde, 1: Übersicht über das Sonnensystem. */
  uebersicht: number;
}

// Geschwindigkeit und Beschleunigung sind an beiden Enden null: kein Ruck beim Anfahren und Halten.
function sanft(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function ablauf(sekunden: number, geburt: number, heute: number): Ablaufstand {
  const uebersicht = sanft(sekunden / ABLAUF.anflug);
  const seitStart = sekunden - ABLAUF.anflug - ABLAUF.halt;
  if (seitStart < 0) return { abschnitt: "geburt", zeit: geburt, uebersicht };
  if (seitStart >= ABLAUF.zeitraffer) return { abschnitt: "heute", zeit: heute, uebersicht: 1 };
  return { abschnitt: "zeitraffer", zeit: geburt + (heute - geburt) * sanft(seitStart / ABLAUF.zeitraffer), uebersicht: 1 };
}
