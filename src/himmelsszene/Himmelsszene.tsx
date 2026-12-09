import { useEffect, useRef, useState } from "react";
import { ABLAUF, ablauf, type Abschnitt } from "./ablauf.ts";
import { NAMEN } from "./koerper.ts";
import { Szene } from "./szene.ts";
import type { KoerperId, Standgeber } from "./typen.ts";
import "./himmelsszene.css";

export interface HimmelsszeneProps {
  /** Liefert den Himmelsstand zu einem Zeitpunkt, in der Regel der Rechenkern. */
  stand: Standgeber;
  geburt: Date;
  heute: Date;
  /** Dieser Körper bekommt einen goldenen Ring, die übrigen treten zurück. */
  hervorgehoben?: KoerperId | null;
  /** Adresse des Ordners mit den Planetenoberflächen, mit Schrägstrich am Ende. */
  texturPfad?: string;
  className?: string;
}

const BESCHRIFTET: KoerperId[] = ["sonne", "merkur", "venus", "erde", "mars", "jupiter", "saturn"];
// Eine Runde der Kamera um die Sonne dauert acht Minuten: Bewegung, die man kaum bemerkt.
const SCHWENK_JE_SEKUNDE = (2 * Math.PI) / 480;
const UEBERBLENDUNG = 0.6;
const ENDE = ABLAUF.anflug + ABLAUF.halt + ABLAUF.zeitraffer;

const DATUM = new Intl.DateTimeFormat("de-DE", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Berlin" });
const JAHR = new Intl.DateTimeFormat("de-DE", { year: "numeric", timeZone: "Europe/Berlin" });

const UEBERSCHRIFT: Record<Abschnitt, string> = {
  geburt: "Dein Himmel zur Geburt",
  zeitraffer: "Dein Himmel im Lauf der Jahre",
  heute: "Dein Himmel heute",
};

export function Himmelsszene({ stand, geburt, heute, hervorgehoben = null, texturPfad = "/himmelsszene/texturen/", className }: HimmelsszeneProps) {
  const rahmen = useRef<HTMLDivElement>(null);
  const flaeche = useRef<HTMLCanvasElement>(null);
  const datumszeile = useRef<HTMLParagraphElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const namen = useRef(new Map<KoerperId, HTMLSpanElement>());

  const [abschnitt, setAbschnitt] = useState<Abschnitt>("geburt");
  const [angehalten, setAngehalten] = useState(false);
  const [ruhig, setRuhig] = useState(false);
  const [fehlt, setFehlt] = useState(false);

  // Was die Bildschleife bei jedem Bild liest, ohne dass React dafür neu zeichnen muss.
  const lauf = useRef({ sekunden: 0, angehalten: false, ruhig: false, hervorgehoben, staerke: 0, zeichne: () => {} });
  lauf.current.hervorgehoben = hervorgehoben;
  lauf.current.angehalten = angehalten;

  const geburtMs = geburt.getTime();
  const heuteMs = heute.getTime();

  useEffect(() => {
    const abfrage = window.matchMedia("(prefers-reduced-motion: reduce)");
    const uebernimm = () => {
      lauf.current.ruhig = abfrage.matches;
      setRuhig(abfrage.matches);
      lauf.current.zeichne();
    };
    uebernimm();
    abfrage.addEventListener("change", uebernimm);
    return () => abfrage.removeEventListener("change", uebernimm);
  }, []);

  useEffect(() => {
    const canvas = flaeche.current;
    const huelle = rahmen.current;
    if (!canvas || !huelle) return;

    let szene: Szene;
    try {
      szene = new Szene(canvas, texturPfad, (meldung) => console.error(meldung), () => lauf.current.zeichne());
    } catch (fehler) {
      console.error("Himmelsszene: WebGL ließ sich nicht starten.", fehler);
      setFehlt(true);
      return;
    }
    szene.zeichneBahnen(stand, geburtMs);

    const zustand = lauf.current;
    zustand.sekunden = 0;
    zustand.staerke = zustand.hervorgehoben ? 1 : 0;
    let zuletztHervorgehoben = zustand.hervorgehoben;
    let gezeigterAbschnitt: Abschnitt | null = null;
    let gezeigtesDatum = "";

    const bild = () => {
      // Ohne Bewegung gibt es nur die beiden Standbilder Geburt und heute, beide in der Übersicht.
      const ruhe = zustand.ruhig;
      const jetzt = ruhe
        ? { abschnitt: zustand.sekunden >= ENDE ? ("heute" as const) : ("geburt" as const), zeit: zustand.sekunden >= ENDE ? heuteMs : geburtMs, uebersicht: 1 }
        : ablauf(zustand.sekunden, geburtMs, heuteMs);
      const zeitpunkt = new Date(jetzt.zeit);

      szene.zeige(stand(zeitpunkt));
      szene.setzeKamera(jetzt.uebersicht, ruhe ? 0 : Math.max(0, zustand.sekunden - ABLAUF.anflug) * SCHWENK_JE_SEKUNDE);
      szene.drehe(zustand.sekunden);
      if (zustand.hervorgehoben) zuletztHervorgehoben = zustand.hervorgehoben;
      szene.hebeHervor(zuletztHervorgehoben, zustand.staerke);
      szene.zeichne();

      if (jetzt.abschnitt !== gezeigterAbschnitt) {
        gezeigterAbschnitt = jetzt.abschnitt;
        setAbschnitt(jetzt.abschnitt);
      }
      const datum = jetzt.abschnitt === "zeitraffer" ? JAHR.format(zeitpunkt) : DATUM.format(zeitpunkt);
      if (datum !== gezeigtesDatum && datumszeile.current) {
        gezeigtesDatum = datum;
        datumszeile.current.textContent = datum;
      }

      for (const [id, schild] of namen.current) {
        const ort = szene.bildort(id);
        const betont = id === zuletztHervorgehoben ? zustand.staerke : 0;
        const fuerAlle = BESCHRIFTET.includes(id) ? jetzt.uebersicht * (1 - zustand.staerke) * 0.62 : 0;
        schild.style.opacity = ort.sichtbar ? String(Math.max(betont, fuerAlle)) : "0";
        schild.style.transform = `translate(${ort.x}px, ${ort.y + Math.max(ort.radius, 4) + 10}px) translateX(-50%)`;
        schild.dataset.betont = String(betont > 0.5);
      }
      if (ring.current && zuletztHervorgehoben) {
        const ort = szene.bildort(zuletztHervorgehoben);
        const radius = Math.max(ort.radius * 1.35 + 5, 13);
        ring.current.style.opacity = ort.sichtbar ? String(zustand.staerke) : "0";
        ring.current.style.width = ring.current.style.height = `${radius * 2}px`;
        ring.current.style.transform = `translate(${ort.x - radius}px, ${ort.y - radius}px)`;
      }
    };
    zustand.zeichne = bild;

    const passeAn = () => {
      szene.setzeGroesse(huelle.clientWidth, huelle.clientHeight);
      bild();
    };
    const groessenwache = new ResizeObserver(passeAn);
    groessenwache.observe(huelle);
    passeAn();
    szene.ladeTexturen();

    // Außerhalb des Bildschirms und im verborgenen Tab ruht die Schleife.
    let imBlick = true;
    const blickwache = new IntersectionObserver(([eintrag]) => {
      imBlick = eintrag.isIntersecting;
    });
    blickwache.observe(huelle);

    let anforderung = 0;
    let zuvor: number | null = null;
    const schleife = (zeitstempel: number) => {
      anforderung = requestAnimationFrame(schleife);
      // Nach einer Pause (anderer Tab) nicht die ganze Zwischenzeit auf einmal nachholen.
      const vergangen = zuvor === null ? 0 : Math.min(0.1, (zeitstempel - zuvor) / 1000);
      zuvor = zeitstempel;
      if (!imBlick) return;

      const ziel = zustand.hervorgehoben ? 1 : 0;
      const ueberblendet = zustand.staerke !== ziel;
      if (ueberblendet) {
        const schritt = zustand.ruhig ? 1 : vergangen / UEBERBLENDUNG;
        zustand.staerke = ziel > zustand.staerke ? Math.min(1, zustand.staerke + schritt) : Math.max(0, zustand.staerke - schritt);
      }
      if (zustand.ruhig) {
        if (ueberblendet) bild();
        return;
      }
      if (!zustand.angehalten) zustand.sekunden += vergangen;
      bild();
    };
    anforderung = requestAnimationFrame(schleife);

    return () => {
      cancelAnimationFrame(anforderung);
      groessenwache.disconnect();
      blickwache.disconnect();
      zustand.zeichne = () => {};
      szene.entsorge();
    };
  }, [stand, geburtMs, heuteMs, texturPfad]);

  const springe = (sekunden: number) => {
    lauf.current.sekunden = sekunden;
    setAngehalten(false);
    lauf.current.zeichne();
  };

  const beschreibung = `Das Sonnensystem mit Sonne, Merkur, Venus, Erde, Mond, Mars, Jupiter und Saturn an ihren Orten vom ${DATUM.format(geburt)} bis zum ${DATUM.format(heute)}.`;

  if (fehlt) {
    return (
      <div className={["himmelsszene", "himmelsszene--leer", className].filter(Boolean).join(" ")}>
        <p>Dein Browser stellt hier keine 3D-Darstellung bereit. Deinen Himmel findest du darunter in Worten und Zahlen.</p>
      </div>
    );
  }

  return (
    <div ref={rahmen} className={["himmelsszene", className].filter(Boolean).join(" ")}>
      <canvas ref={flaeche} role="img" aria-label={beschreibung} />
      <div className="himmelsszene__schilder" aria-hidden="true">
        <div ref={ring} className="himmelsszene__ring" />
        {(Object.keys(NAMEN) as KoerperId[]).map((id) => (
          <span
            key={id}
            className="himmelsszene__name"
            ref={(element) => {
              if (element) namen.current.set(id, element);
              else namen.current.delete(id);
            }}
          >
            {NAMEN[id]}
          </span>
        ))}
      </div>
      <div className="himmelsszene__zeit">
        <p className="himmelsszene__abschnitt">{UEBERSCHRIFT[abschnitt]}</p>
        <p ref={datumszeile} className="himmelsszene__datum" />
      </div>
      <div className="himmelsszene__bedienung">
        {ruhig ? (
          <>
            <button type="button" aria-pressed={abschnitt === "geburt"} onClick={() => springe(0)}>
              Geburt
            </button>
            <button type="button" aria-pressed={abschnitt === "heute"} onClick={() => springe(ENDE)}>
              Heute
            </button>
          </>
        ) : (
          <>
            {abschnitt !== "heute" && (
              <button type="button" onClick={() => setAngehalten(!angehalten)}>
                {angehalten ? "Weiter" : "Anhalten"}
              </button>
            )}
            <button type="button" onClick={() => springe(0)}>
              Von vorn
            </button>
          </>
        )}
      </div>
    </div>
  );
}
