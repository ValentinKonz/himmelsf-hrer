// Gesamtrechnung für eine Geburt mit Uhrzeit. Ohne Ort gilt deutsche Zeit und es gibt kein Lagna.
import { lagna as berechneLagna, type Lagna, type Ort } from "./aszendent.ts";
import { vimshottari, type Mahadasha } from "./dasha.ts";
import { himmel, type Himmel } from "./grahas.ts";
import { haeuser } from "./haeuser.ts";
import { NAKSHATRAS, type Graha } from "./tierkreis.ts";
import { STANDARD_ZEITZONE, ortszeitZuUt, type Ortszeit, type Umrechnung } from "./zeit.ts";

export interface Geburtsangaben extends Ortszeit {
  ort?: Ort & { zeitzone: string };
}

export interface Geburtshimmel {
  /** Umrechnung in UT; bei „luecke" oder „mehrdeutig" sollte die Seite nachfragen. */
  zeit: Umrechnung;
  himmel: Himmel;
  mondzeichen: number;
  nakshatra: { nr: number; name: string; herrscher: Graha };
  lagna: Lagna | null;
  haeuserVomMond: Record<Graha, number>;
  haeuserVomLagna: Record<Graha, number> | null;
  dasha: Mahadasha[];
}

export function geburtshimmel(a: Geburtsangaben): Geburtshimmel {
  const zeit = ortszeitZuUt(a, a.ort?.zeitzone ?? STANDARD_ZEITZONE);
  const t = zeit.zeitpunkt;
  const h = himmel(t);
  const mond = h.grahas.Mond;
  const lagna = a.ort ? berechneLagna(t, a.ort) : null;
  const n = NAKSHATRAS[mond.nakshatra - 1];
  return {
    zeit,
    himmel: h,
    mondzeichen: mond.zeichen,
    nakshatra: { nr: n.nr, name: n.name, herrscher: n.herrscher },
    lagna,
    haeuserVomMond: haeuser(mond.zeichen, h.grahas),
    haeuserVomLagna: lagna ? haeuser(lagna.zeichen, h.grahas) : null,
    dasha: vimshottari(mond.laengeSiderisch, t),
  };
}
