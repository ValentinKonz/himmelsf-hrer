import { useEffect, useRef, useState } from "react";
import { ablauf, GESAMTDAUER, type Ablaufstand, type Abschnitt } from "./ablauf.ts";
import { zwischenlaenge } from "./geometrie.ts";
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

const KOERPER = Object.keys(NAMEN) as KoerperId[];
const IN_DER_UEBERSICHT: KoerperId[] = ["sonne", "merkur", "venus", "erde", "mars", "jupiter", "saturn"];
// Die Übersicht blickt seitlich auf die Erde, damit ihre Tagseite zu sehen ist.
const BLICK_ZUR_ERDE = 100;
const UEBERBLENDUNG = 0.6;

const DATUM = new Intl.DateTimeFormat("de-DE", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Berlin" });
const JAHR = new Intl.DateTimeFormat("de-DE", { year: "numeric", timeZone: "Europe/Berlin" });

const UEBERSCHRIFT: Record<Abschnitt, string> = {
  geburt: "Dein Himmel zur Geburt",
  zeitraffer: "Dein Himmel im Lauf der Jahre",
  heute: "Dein Himmel heute",
};

export function Himmelsszene({ stand, geburt, heute, hervorgehoben = null, texturPfad = "/himmelsszene/texturen/", className }: HimmelsszeneProps) {
  const buehne = useRef<HTMLDivElement>(null);
  const datumszeile = useRef<HTMLParagraphElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const namen = useRef(new Map<KoerperId, HTMLSpanElement>());

  const [abschnitt, setAbschnitt] = useState<Abschnitt>("geburt");
  const [fertig, setFertig] = useState(false);
  const [angehalten, setAngehalten] = useState(false);
  const [ruhig, setRuhig] = useState(false);
  const [vonDerErde, setVonDerErde] = useState(true);
  const [fehlt, setFehlt] = useState(false);

  // Was die Bildschleife bei jedem Bild liest, ohne dass React dafür neu zeichnen muss. Auch die
  // Rechenfunktion steht hier: Eine neue Funktion bei jedem Rendern der Seite baut so nichts neu auf.
  const lauf = useRef({ stand, sekunden: 0, angehalten, ruhig, vonDerErde, hervorgehoben, staerke: 0, zeichne: () => {} });
  lauf.current.stand = stand;
  lauf.current.hervorgehoben = hervorgehoben;
  lauf.current.angehalten = angehalten;
  lauf.current.vonDerErde = vonDerErde;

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
    const huelle = buehne.current;
    if (!huelle) return;
    const zustand = lauf.current;

    // Die Zeichenfläche entsteht hier und nicht im JSX: Beim Abbau wird ihr WebGL-Kontext
    // freigegeben, und eine Fläche mit verlorenem Kontext lässt sich nicht wiederverwenden.
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    huelle.prepend(canvas);

    let szene: Szene;
    let fernGeburt: number;
    let fernHeute: number;
    try {
      szene = new Szene(canvas, texturPfad, (meldung) => console.error(meldung), () => zustand.zeichne());
      szene.zeichneBahnen(zustand.stand, geburtMs);
      fernGeburt = zustand.stand(new Date(geburtMs)).planeten.erde.laenge + BLICK_ZUR_ERDE;
      fernHeute = zustand.stand(new Date(heuteMs)).planeten.erde.laenge + BLICK_ZUR_ERDE;
    } catch (fehler) {
      console.error("Himmelsszene: Die Darstellung ließ sich nicht starten.", fehler);
      canvas.remove();
      setFehlt(true);
      return;
    }

    zustand.sekunden = 0;
    zustand.staerke = zustand.hervorgehoben ? 1 : 0;
    let zuletztHervorgehoben = zustand.hervorgehoben;
    let gezeigtesDatum = "";
    let anforderung = 0;
    let abgebrochen = false;

    // Ohne Bewegung gibt es Standbilder: Geburt oder heute, von der Erde oder in der Übersicht.
    const standbild = (): Ablaufstand => {
      const amEnde = zustand.sekunden >= GESAMTDAUER;
      return {
        abschnitt: amEnde ? "heute" : "geburt",
        zeit: amEnde ? heuteMs : geburtMs,
        uebersicht: zustand.vonDerErde ? 0 : 1,
        schwenk: amEnde ? 1 : 0,
        fertig: true,
      };
    };

    const male = () => {
      const jetzt = zustand.ruhig ? standbild() : ablauf(zustand.sekunden, geburtMs, heuteMs);
      const zeitpunkt = new Date(jetzt.zeit);

      szene.zeige(zustand.stand(zeitpunkt));
      szene.setzeKamera(jetzt.uebersicht, zwischenlaenge(fernGeburt, fernHeute, jetzt.schwenk));
      szene.drehe(zustand.sekunden);
      if (zustand.hervorgehoben) zuletztHervorgehoben = zustand.hervorgehoben;
      szene.hebeHervor(zuletztHervorgehoben, zustand.staerke);
      szene.zeichne();

      setAbschnitt(jetzt.abschnitt);
      setFertig(jetzt.fertig);
      const datum = jetzt.abschnitt === "zeitraffer" ? JAHR.format(zeitpunkt) : DATUM.format(zeitpunkt);
      if (datum !== gezeigtesDatum && datumszeile.current) {
        gezeigtesDatum = datum;
        datumszeile.current.textContent = datum;
      }

      // Nahe der Erde stehen Namen und Ring an den Marken des Tierkreises, in der Übersicht an den Körpern.
      const amTierkreis = jetzt.uebersicht < 0.3;
      const blende = amTierkreis ? 1 - jetzt.uebersicht / 0.3 : Math.min(1, (jetzt.uebersicht - 0.3) / 0.4);
      for (const [id, schild] of namen.current) {
        const ort = szene.bildort(id, amTierkreis);
        const betont = id === zuletztHervorgehoben ? zustand.staerke : 0;
        const beschriftet = amTierkreis ? id !== "erde" : IN_DER_UEBERSICHT.includes(id);
        const fuerAlle = beschriftet ? blende * (1 - zustand.staerke) * (amTierkreis ? 0.85 : 0.62) : 0;
        schild.style.opacity = ort.sichtbar ? String(Math.max(betont * blende, fuerAlle)) : "0";
        schild.style.transform = `translate(${ort.x}px, ${ort.y + Math.max(ort.radius, 4) + 10}px) translateX(-50%)`;
        schild.dataset.betont = String(betont > 0.5);
      }
      if (ring.current && zuletztHervorgehoben) {
        const ort = szene.bildort(zuletztHervorgehoben, amTierkreis);
        const radius = Math.max(ort.radius * 1.35 + 5, 13);
        ring.current.style.opacity = ort.sichtbar ? String(zustand.staerke * blende) : "0";
        ring.current.style.width = ring.current.style.height = `${radius * 2}px`;
        ring.current.style.transform = `translate(${ort.x - radius}px, ${ort.y - radius}px)`;
      }
      return jetzt.fertig;
    };

    // Der Rechenkern weist Zeitpunkte außerhalb seines Bereichs zurück. Dann endet die Darstellung
    // mit einer Meldung, statt in jedem Bild erneut zu scheitern.
    let bewegtSich = true;
    const bild = () => {
      if (abgebrochen) return;
      try {
        bewegtSich = !male();
      } catch (fehler) {
        abgebrochen = true;
        cancelAnimationFrame(anforderung);
        console.error("Himmelsszene: Der Himmelsstand ließ sich nicht darstellen.", fehler);
        setFehlt(true);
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
      // Gezeichnet wird nur, wenn sich etwas ändert: nicht im Standbild, nicht angehalten, nicht am Ende.
      const laeuft = !zustand.ruhig && !zustand.angehalten && bewegtSich;
      if (laeuft) zustand.sekunden += vergangen;
      if (laeuft || ueberblendet) bild();
    };
    anforderung = requestAnimationFrame(schleife);

    return () => {
      abgebrochen = true;
      cancelAnimationFrame(anforderung);
      groessenwache.disconnect();
      blickwache.disconnect();
      zustand.zeichne = () => {};
      szene.entsorge();
      canvas.remove();
    };
  }, [geburtMs, heuteMs, texturPfad]);

  // Ein Wechsel der Ansicht im Standbild braucht ein neues Bild; die Schleife zeichnet dann nicht von selbst.
  useEffect(() => {
    lauf.current.zeichne();
  }, [vonDerErde, angehalten]);

  const springe = (sekunden: number) => {
    lauf.current.sekunden = sekunden;
    setAngehalten(false);
    lauf.current.zeichne();
  };

  const beschreibung =
    `Das Sonnensystem mit Sonne, Merkur, Venus, Erde, Mond, Mars, Jupiter und Saturn, ${abschnitt === "heute" ? "heute" : "zur Geburt"} am ${DATUM.format(abschnitt === "heute" ? heute : geburt)}.` +
    (hervorgehoben ? ` Hervorgehoben: ${NAMEN[hervorgehoben]}.` : "");

  if (fehlt) {
    return (
      <div className={["himmelsszene", "himmelsszene--leer", className].filter(Boolean).join(" ")}>
        <p>Die 3D-Ansicht lässt sich hier nicht zeigen. Deinen Himmel findest du darunter in Worten und Zahlen.</p>
      </div>
    );
  }

  return (
    <div ref={buehne} className={["himmelsszene", className].filter(Boolean).join(" ")}>
      <p className="himmelsszene__beschreibung">{beschreibung}</p>
      <div className="himmelsszene__schilder" aria-hidden="true">
        <div ref={ring} className="himmelsszene__ring" />
        {KOERPER.map((id) => (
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
            <button type="button" aria-pressed={abschnitt === "heute"} onClick={() => springe(GESAMTDAUER)}>
              Heute
            </button>
            <button type="button" aria-pressed={!vonDerErde} onClick={() => setVonDerErde(!vonDerErde)}>
              Übersicht
            </button>
          </>
        ) : (
          <>
            <button type="button" aria-disabled={fertig} onClick={() => fertig || setAngehalten(!angehalten)}>
              {angehalten ? "Weiter" : "Anhalten"}
            </button>
            <button type="button" onClick={() => springe(0)}>
              Von vorn
            </button>
          </>
        )}
      </div>
      <p className="himmelsszene__nachweis">Planetenbilder: NASA/JPL-Caltech, NASA Earth Observatory</p>
    </div>
  );
}
