// Zeitskalen und Ortszeit.
//
// Weltzeit (UT) ist ein JavaScript-Date. Die Zeitzonenregeln samt historischer Sommerzeiten kommen
// aus der IANA-Datenbank, die Browser und Node über Intl mitbringen; die Umrechnung selbst steht
// hier, damit Lücken und doppelte Stunden der Zeitumstellung sichtbar gemeldet werden.

/** Ohne Ort rechnet Himmelsführer in deutscher Zeit (Architekturentscheidung, Frage 7). */
export const STANDARD_ZEITZONE = "Europe/Berlin";

const MS_PRO_TAG = 86_400_000;

/** Julianisches Datum (UT) eines Zeitpunkts. */
export function julianischesDatum(t: Date): number {
  return t.getTime() / MS_PRO_TAG + 2440587.5;
}

/** Schlyters Tageszahl: Tage seit 1999-12-31 0:00 UT („2000 Jan 0.0"). */
export function schlyterTag(t: Date): number {
  return julianischesDatum(t) - 2451543.5;
}

/** Julianische Jahrhunderte seit J2000.0. */
export function jahrhunderteSeitJ2000(t: Date): number {
  return (julianischesDatum(t) - 2451545.0) / 36525;
}

export interface Datum {
  jahr: number;
  monat: number;
  tag: number;
}

export interface Ortszeit extends Datum {
  stunde: number;
  minute: number;
}

/**
 * eindeutig: die Uhrzeit gab es genau einmal.
 * luecke: die Uhrzeit fiel in die übersprungene Stunde der Frühjahrsumstellung.
 * mehrdeutig: die Uhrzeit gab es bei der Herbstumstellung zweimal.
 */
export type Eindeutigkeit = "eindeutig" | "luecke" | "mehrdeutig";

export interface Umrechnung {
  /** Bei „mehrdeutig" der frühere Zeitpunkt, bei „luecke" die Lesart mit dem Versatz vor der Umstellung. */
  zeitpunkt: Date;
  eindeutigkeit: Eindeutigkeit;
  /** Alle Zeitpunkte, die zur Ortszeit passen: einer, bei „mehrdeutig" zwei, bei „luecke" keiner. */
  moeglichkeiten: Date[];
  /** Versatz der Ortszeit gegen UT zum gewählten Zeitpunkt, in Minuten. */
  versatzMinuten: number;
}

const formatierer = new Map<string, Intl.DateTimeFormat>();

function formatiererFuer(zeitzone: string): Intl.DateTimeFormat {
  let f = formatierer.get(zeitzone);
  if (!f) {
    const optionen: Intl.DateTimeFormatOptions = {
      timeZone: zeitzone, hourCycle: "h23", era: "short",
      year: "numeric", month: "numeric", day: "numeric",
      hour: "numeric", minute: "numeric", second: "numeric", weekday: "short",
    };
    try {
      f = new Intl.DateTimeFormat("en-US", optionen);
    } catch (fehler) {
      // Intl nennt die Zeitzone in seiner Meldung; sie verrät ungefähr den Geburtsort (C6).
      // Deshalb eine eigene Meldung ohne den Wert, statt den Fehler weiterzureichen.
      if (fehler instanceof RangeError) throw new RangeError("Unbekannte Zeitzone");
      throw fehler;
    }
    formatierer.set(zeitzone, f);
  }
  return f;
}

const WOCHENTAGE = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface Teile extends Ortszeit {
  sekunde: number;
  wochentag: number;
}

function teile(ms: number, zeitzone: string): Teile {
  const werte: Record<string, string> = {};
  for (const p of formatiererFuer(zeitzone).formatToParts(new Date(ms))) werte[p.type] = p.value;
  const jahr = werte.era === "BC" ? 1 - Number(werte.year) : Number(werte.year);
  return {
    jahr, monat: Number(werte.month), tag: Number(werte.day),
    stunde: Number(werte.hour), minute: Number(werte.minute), sekunde: Number(werte.second),
    wochentag: WOCHENTAGE.indexOf(werte.weekday),
  };
}

/** Versatz der Zeitzone gegen UT zu einem Zeitpunkt, in Millisekunden. */
function versatz(ms: number, zeitzone: string): number {
  const p = teile(ms, zeitzone);
  const alsUt = Date.UTC(p.jahr, p.monat - 1, p.tag, p.stunde, p.minute, p.sekunde);
  return alsUt - Math.floor(ms / 1000) * 1000;
}

function pruefeOrtszeit(o: Ortszeit): void {
  const ganz = [o.jahr, o.monat, o.tag, o.stunde, o.minute].every(Number.isInteger);
  const d = new Date(Date.UTC(o.jahr, o.monat - 1, o.tag));
  // Date.UTC deutet die Jahre 0 bis 99 als 1900 bis 1999; vierstellige Jahre umgehen das.
  if (!ganz || o.jahr < 1000 || o.jahr > 9999 || d.getUTCMonth() !== o.monat - 1 || d.getUTCDate() !== o.tag ||
      o.stunde < 0 || o.stunde > 23 || o.minute < 0 || o.minute > 59) {
    throw new RangeError("Ungültige Ortszeit");
  }
}

/** Rechnet eine Ortszeit in einer IANA-Zeitzone in UT um. */
export function ortszeitZuUt(o: Ortszeit, zeitzone: string = STANDARD_ZEITZONE): Umrechnung {
  pruefeOrtszeit(o);
  const lokal = Date.UTC(o.jahr, o.monat - 1, o.tag, o.stunde, o.minute);
  // Innerhalb eines Tages gibt es höchstens eine Umstellung; die Versätze einen Tag davor und
  // danach sind deshalb die beiden einzigen Kandidaten.
  const vorher = versatz(lokal - MS_PRO_TAG, zeitzone);
  const nachher = versatz(lokal + MS_PRO_TAG, zeitzone);
  const kandidaten = [...new Set([lokal - vorher, lokal - nachher])].sort((a, b) => a - b);
  const passend = kandidaten.filter((ms) => versatz(ms, zeitzone) === lokal - ms);
  if (passend.length === 0) {
    const ms = lokal - vorher;
    return { zeitpunkt: new Date(ms), eindeutigkeit: "luecke", moeglichkeiten: [], versatzMinuten: vorher / 60_000 };
  }
  return {
    zeitpunkt: new Date(passend[0]),
    eindeutigkeit: passend.length === 1 ? "eindeutig" : "mehrdeutig",
    moeglichkeiten: passend.map((ms) => new Date(ms)),
    versatzMinuten: (lokal - passend[0]) / 60_000,
  };
}

/** Ortszeit eines Zeitpunkts, mit Wochentag (0 = Sonntag). */
export function ortszeitVon(t: Date, zeitzone: string = STANDARD_ZEITZONE): Ortszeit & { wochentag: number } {
  const { jahr, monat, tag, stunde, minute, wochentag } = teile(t.getTime(), zeitzone);
  return { jahr, monat, tag, stunde, minute, wochentag };
}

/** Beginn des Kalendertags in der Zeitzone, als UT-Zeitpunkt. */
export function tagesbeginn(d: Datum, zeitzone: string): Date {
  // Fällt Mitternacht in eine Umstellungslücke, beginnt der Tag mit dem ersten existierenden
  // Augenblick danach; genau das liefert die Lesart mit dem Versatz vor der Umstellung.
  return ortszeitZuUt({ ...d, stunde: 0, minute: 0 }, zeitzone).zeitpunkt;
}

/** Der Kalendertag nach d. */
export function folgetag(d: Datum): Datum {
  const n = new Date(Date.UTC(d.jahr, d.monat - 1, d.tag + 1));
  return { jahr: n.getUTCFullYear(), monat: n.getUTCMonth() + 1, tag: n.getUTCDate() };
}
