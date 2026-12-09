// Sade Sati: Saturn im 12., 1. oder 2. Zeichen vom Geburtsmond (Wissensbasis 13, Abschnitt 6).
// Phase 1 = 12. Haus, Phase 2 = 1. Haus, Phase 3 = 2. Haus.
import { siderischeLaenge } from "./grahas.ts";
import { hausVom } from "./haeuser.ts";
import { findeWechsel } from "./suche.ts";
import { pruefeZeichen, zeichenVon } from "./tierkreis.ts";

export type Phase = 1 | 2 | 3;

const PHASE_NACH_HAUS: Record<number, Phase> = { 12: 1, 1: 2, 2: 3 };

export interface SadeSati {
  aktiv: boolean;
  phase: Phase | null;
  saturnZeichen: number;
  /** Haus des Saturn vom Mondzeichen aus. */
  haus: number;
}

export function sadeSati(mondzeichen: number, t: Date): SadeSati {
  pruefeZeichen(mondzeichen);
  const saturnZeichen = zeichenVon(siderischeLaenge("Saturn", t));
  const haus = hausVom(mondzeichen, saturnZeichen);
  const phase = PHASE_NACH_HAUS[haus] ?? null;
  return { aktiv: phase !== null, phase, saturnZeichen, haus };
}

export interface SadeSatiAbschnitt {
  phase: Phase;
  von: Date;
  bis: Date;
}

/**
 * Zeiträume der Sade Sati in [von, bis), je Zeichen ein Abschnitt. Läuft Saturn rückläufig über
 * eine Grenze zurück, entstehen mehrere Abschnitte derselben Phase. Abschnitte am Rand werden
 * am Rand abgeschnitten.
 */
export function sadeSatiAbschnitte(mondzeichen: number, von: Date, bis: Date): SadeSatiAbschnitt[] {
  pruefeZeichen(mondzeichen);
  const phaseZu = (t: Date) => sadeSati(mondzeichen, t).phase;
  const wechsel = findeWechsel((t) => zeichenVon(siderischeLaenge("Saturn", t)), von, bis, 86_400_000);
  const grenzen = [von, ...wechsel.map((w) => w.zeitpunkt), bis];
  const ergebnis: SadeSatiAbschnitt[] = [];
  for (let i = 0; i < grenzen.length - 1; i++) {
    const phase = phaseZu(grenzen[i]);
    if (phase !== null) ergebnis.push({ phase, von: grenzen[i], bis: grenzen[i + 1] });
  }
  return ergebnis;
}
