// Vorschau der Himmelsszene mit den Beispieldaten.
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { beispielstand } from "../src/himmelsszene/beispielstand.ts";
import { Himmelsszene, type KoerperId } from "../src/himmelsszene/index.ts";

const GEBURT = new Date("1987-08-01T12:00:00+02:00");
const HEUTE = new Date("2026-12-09T12:00:00+01:00");
const KOERPER: KoerperId[] = ["sonne", "mond", "mars", "merkur", "jupiter", "venus", "saturn", "rahu", "ketu"];

function Vorschau() {
  const [hervorgehoben, setHervorgehoben] = useState<KoerperId | null>(null);
  return (
    <>
      <Himmelsszene stand={beispielstand} geburt={GEBURT} heute={HEUTE} hervorgehoben={hervorgehoben} />
      <div className="auswahl">
        {KOERPER.map((id) => (
          <button key={id} type="button" aria-pressed={hervorgehoben === id} onClick={() => setHervorgehoben(hervorgehoben === id ? null : id)}>
            {id}
          </button>
        ))}
      </div>
    </>
  );
}

const ziel = document.getElementById("vorschau");
if (!ziel) throw new Error("Vorschau: Das Element #vorschau fehlt.");
createRoot(ziel).render(
  <StrictMode>
    <Vorschau />
  </StrictMode>,
);
