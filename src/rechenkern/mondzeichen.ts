// Mondzeichen und Nakshatra am Geburtstag, für Geburten ohne Uhrzeit (Wissensbasis 13, Abschnitt 4).
// Der Mond wechselt an rund 44 % aller Tage das Zeichen; nur dann braucht es eine Rückfrage.
import { siderischeLaenge } from "./grahas.ts";
import { findeWechsel } from "./suche.ts";
import { nakshatraVon, zeichenVon } from "./tierkreis.ts";
import { STANDARD_ZEITZONE, folgetag, tagesbeginn, type Datum } from "./zeit.ts";

export interface Abschnitt {
  nr: number;
  von: Date;
  bis: Date;
}

export interface Geburtstag {
  zeitzone: string;
  tagesbeginn: Date;
  tagesende: Date;
  /** Mondzeichen (1 bis 12) im Lauf des Tages, lückenlos von Tagesbeginn bis Tagesende. */
  zeichen: Abschnitt[];
  /** Nakshatras (1 bis 27) im Lauf des Tages. */
  nakshatras: Abschnitt[];
  /** true, wenn der Mond an diesem Tag das Zeichen wechselt; dann nach der Uhrzeit fragen. */
  wechselt: boolean;
  /** Antwort für „Uhrzeit weiß ich nicht": das Zeichen mit der längeren Verweildauer an diesem Tag. */
  zeichenOhneUhrzeit: number;
}

const STUNDE = 3_600_000;

function abschnitte(eigenschaft: (t: Date) => number, von: Date, bis: Date): Abschnitt[] {
  // Der Mond braucht für ein Nakshatra mindestens rund 20 Stunden; ein Stundenraster genügt.
  const wechsel = findeWechsel(eigenschaft, von, bis, STUNDE);
  const grenzen = [von, ...wechsel.map((w) => w.zeitpunkt), bis];
  const werte = [eigenschaft(von), ...wechsel.map((w) => w.nachher)];
  return werte.map((nr, i) => ({ nr, von: grenzen[i], bis: grenzen[i + 1] }));
}

export function mondAmGeburtstag(datum: Datum, zeitzone: string = STANDARD_ZEITZONE): Geburtstag {
  const beginn = tagesbeginn(datum, zeitzone);
  const ende = tagesbeginn(folgetag(datum), zeitzone);
  const zeichen = abschnitte((t) => zeichenVon(siderischeLaenge("Mond", t)), beginn, ende);
  const nakshatras = abschnitte((t) => nakshatraVon(siderischeLaenge("Mond", t)), beginn, ende);
  const dauer = (a: Abschnitt) => a.bis.getTime() - a.von.getTime();
  const laengstes = zeichen.reduce((a, b) => (dauer(b) > dauer(a) ? b : a));
  return {
    zeitzone, tagesbeginn: beginn, tagesende: ende, zeichen, nakshatras,
    wechselt: zeichen.length > 1, zeichenOhneUhrzeit: laengstes.nr,
  };
}
