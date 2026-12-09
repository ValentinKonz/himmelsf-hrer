// Mondzeichen am Geburtstag, für Geburten ohne Uhrzeit.
//
// Fachliche Regel (Wissensbasis 13, Abschnitt 4, und Valentins Designentscheidung zur Rückfrage):
// Ohne Uhrzeit wird nur das Mondzeichen angegeben. Wechselt der Mond am Geburtstag das Zeichen,
// fragt die Seite, ob die Geburt vor oder nach der Wechselzeit lag; bei „weiß ich nicht" gilt das
// Zeichen, in dem der Mond an diesem Tag länger stand. Nakshatra, Dasha und Lagna gibt es nur mit
// Uhrzeit (geburtshimmel), weil der Mond schon in einer Stunde rund ein halbes Grad weiterläuft.
import { siderischeLaenge } from "./grahas.ts";
import { findeWechsel } from "./suche.ts";
import { zeichenVon } from "./tierkreis.ts";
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
  /** true, wenn der Mond an diesem Tag das Zeichen wechselt; dann nach der Uhrzeit fragen. */
  wechselt: boolean;
  /** Zeitpunkt des Wechsels, nach dem die Rückfrage fragt; null ohne Wechsel. */
  wechselzeit: Date | null;
}

/** Antwort auf die Rückfrage am Wechseltag. */
export type Rueckfrage = "vor" | "nach" | "weiss-nicht";

const STUNDE = 3_600_000;

export function mondAmGeburtstag(datum: Datum, zeitzone: string = STANDARD_ZEITZONE): Geburtstag {
  const beginn = tagesbeginn(datum, zeitzone);
  const ende = tagesbeginn(folgetag(datum), zeitzone);
  const zeichenZu = (t: Date) => zeichenVon(siderischeLaenge("Mond", t));
  // Der Mond braucht für ein Zeichen mindestens rund 50 Stunden; höchstens ein Wechsel pro Tag,
  // und ein Stundenraster findet ihn sicher.
  const wechsel = findeWechsel(zeichenZu, beginn, ende, STUNDE);
  const grenzen = [beginn, ...wechsel.map((w) => w.zeitpunkt), ende];
  const werte = [zeichenZu(beginn), ...wechsel.map((w) => w.nachher)];
  return {
    zeitzone, tagesbeginn: beginn, tagesende: ende,
    zeichen: werte.map((nr, i) => ({ nr, von: grenzen[i], bis: grenzen[i + 1] })),
    wechselt: wechsel.length > 0,
    wechselzeit: wechsel.length > 0 ? wechsel[0].zeitpunkt : null,
  };
}

/** Das Mondzeichen der Geburt ohne Uhrzeit, nach der Regel oben. */
export function mondzeichenOhneUhrzeit(g: Geburtstag, antwort: Rueckfrage = "weiss-nicht"): number {
  if (!g.wechselt) return g.zeichen[0].nr;
  if (antwort === "vor") return g.zeichen[0].nr;
  if (antwort === "nach") return g.zeichen[g.zeichen.length - 1].nr;
  const dauer = (a: Abschnitt) => a.bis.getTime() - a.von.getTime();
  return g.zeichen.reduce((a, b) => (dauer(b) > dauer(a) ? b : a)).nr;
}
