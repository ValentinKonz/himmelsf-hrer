#!/usr/bin/env node
// Prüft Texte für Lesende auf die mechanisch findbaren Verstöße gegen I6, I8 und I11
// (docs/regeln/inhalt-und-ton.md). Wochenhoroskope gehen ohne Durchsicht live (I12); dieses
// Skript ist die letzte Sperre davor. Was es nicht findet, steht in docs/durchsetzung.md.
//
// Die Prüflogik ist eine reine Funktion über einem Text, damit jede Prüfung in
// pruefe-texte.test.mjs eine Gegenprobe an einem absichtlich kaputten Beispiel hat.
//
// Geprüft wird Markdown oder Klartext. Zeilen, die mit „Worauf dieser Text beruht“ beginnen,
// gelten als Faktenkasten: Dort sind Gradzeichen, Abkürzungen und Doppelpunkte gewollt, die
// Wortprüfungen laufen trotzdem.
//
// Exit 0: keine Befunde. Exit 1: Befunde. Exit 2: keine Datei angegeben oder nicht lesbar.
//
//   node scripts/pruefe-texte.mjs <datei> [<datei> …]
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const wortliste = (woerter) => new RegExp(`(?<![\\p{L}])(?:${woerter.join("|")})(?![\\p{L}])`, "iu");
const stamm = (staemme) => new RegExp(`(?<![\\p{L}])(?:${staemme.join("|")})`, "iu");

export const VERBOTE = [
  { regel: "I11", name: "Gedankenstrich", muster: /\s[–—]\s|[–—]/u },
  { regel: "I11", name: "Ausrufezeichen", muster: /!/ },
  { regel: "I11", name: "„nicht nur … sondern auch“", muster: /\bnicht nur\b/i },
  { regel: "I11", name: "Fettdruck im Fließtext", muster: /\*\*[^*]+\*\*(?=.*\p{L})/u, nurFliesstext: true },
  { regel: "I11", name: "Emoji", muster: /\p{Extended_Pictographic}/u },
  { regel: "I11", name: "Frage am Textanfang", muster: /^[^.!?]*\?/, nurErsterSatz: true },
  {
    regel: "I11",
    name: "Werbepathos",
    muster: wortliste(["bahnbrechend\\p{L}*", "revolutionär\\p{L}*", "unglaublich\\p{L}*", "einmalig\\p{L}*"]),
  },
  {
    regel: "I11",
    name: "New-Age-Formel",
    muster: wortliste(["das Universum", "manifestier\\p{L}*", "Schwingung\\p{L}*", "Vibes", "Lichtarbeit", "kosmische Energie\\p{L}*"]),
  },
  {
    regel: "I11",
    name: "Magazin-Horoskop",
    muster: wortliste(["Amor", "Glückspilz", "Wolke sieben", "küsst dich", "die Sterne stehen günstig"]),
  },
  {
    regel: "I11",
    name: "KI-Füllwort",
    muster: wortliste(["zudem", "darüber hinaus", "insbesondere", "maßgeblich", "essenziell\\p{L}*", "von zentraler Bedeutung"]),
  },
  {
    regel: "I11",
    name: "KI-Lieblingswort",
    muster: wortliste([
      "eintauch\\p{L}*", "Facetten", "facettenreich\\p{L}*", "vielschichtig\\p{L}*", "nahtlos\\p{L}*", "Raum geben", "Raum halten",
      "achtsam\\p{L}*", "auf Augenhöhe", "Mehrwert", "Potenziale?", "transformativ\\p{L}*", "Transformation", "Schlüssel zu\\p{L}*",
      "Rückenwind", "spannend\\p{L}*", "Kompass", "Innovation\\p{L}*", "nachhaltig\\p{L}*", "zukunftsfähig\\p{L}*",
      "Hier kommt", "Kurz gesagt", "Letztlich", "Lass uns gemeinsam",
    ]),
  },
  { regel: "I4", name: "Ironiesignal", muster: wortliste(["angeblich", "laut Astrologen", "wer daran glaubt"]) },
  { regel: "I8", name: "Angstwort", muster: wortliste(["Achtung", "Vorsicht", "Gefahr", "Warnung"]) },
  { regel: "I8", name: "Fatalismus", muster: wortliste(["du wirst", "wird dir", "wird geschehen", "unausweichlich\\p{L}*", "vorherbestimmt\\p{L}*"]) },
  {
    regel: "I8",
    name: "Gesundheit: Diagnose oder Behandlung",
    muster: stamm([
      "Medikament", "Tablette", "Arznei", "Diagnose", "Krankheit", "erkrank", "Operation", "operier", "Schwanger",
      "Diät", "Heilmittel", "heilt\\b", "Heilung", "Therapie", "Unfall", "Unfäll", "Krebsrisiko",
    ]),
  },
  {
    regel: "I8",
    name: "Geld: Anlage oder Versprechen",
    muster: stamm([
      "Aktie", "ETF", "Fonds", "Krypto", "Bitcoin", "investier", "Börse", "Lotto", "Glücksspiel", "Wette",
      "Gewinn garantiert", "Sorgenfreiheit", "reich werden", "Immobilie kauf",
    ]),
  },
  { regel: "I8", name: "Tod", muster: stamm(["Tod\\b", "Todes", "sterben", "stirbt", "Lebensdauer"]) },
  { regel: "I8", name: "Recht", muster: stamm(["Gerichtsverfahren", "Prozess gewinn", "Klage", "verklag", "Anwalt"]) },
];

// Kapitalisierte Sie-Formen mitten im Satz sind die Höflichkeitsform (I6). Am Satzanfang kann
// „Sie“ oder „Ihr“ ein Planet sein („Sie steht im siebten Haus“), dort schlägt die Prüfung nicht an.
const SIE_FORM = /(?<=[\p{L},;:)] )(?:Sie|Ihnen|Ihr|Ihre|Ihrem|Ihren|Ihrer|Ihres)(?![\p{L}])/u;

// Horoskop-Wendungen sind erlaubt, aber höchstens zwei je Text (Skill, stil.md 4.1).
const HOROSKOP_WENDUNGEN = wortliste(["Energien?", "lädt dich ein", "innere Stimme", "du darfst", "Impulse?", "loslassen", "Neuanfang", "Klarheit"]);
const HOROSKOP_HOECHSTENS = 2;

// Mehr als zwei Wörter der Möglichkeit in einem Absatz sind ein Konjunktiv-Teppich (stil.md 2).
const MOEGLICHKEIT = /(?<![\p{L}])(?:kann|kannst|können|könnte|könntest|vielleicht|möglicherweise|eventuell)(?![\p{L}])/giu;
const MOEGLICHKEIT_HOECHSTENS = 2;

const istKasten = (zeile) => /^\W*Worauf dieser Text beruht/i.test(zeile);
const istUeberschrift = (zeile) => /^\s*#/.test(zeile) || /^\s*\*\*[^*]+\*\*\s*$/.test(zeile);

/** Befunde für einen Text: { regel, name, zeile, auszug }. */
export function pruefeText(text) {
  const befunde = [];
  const zeilen = text.split("\n");
  let ersterSatzGeprueft = false;
  let wendungen = 0;

  zeilen.forEach((zeile, i) => {
    if (!zeile.trim()) return;
    const kasten = istKasten(zeile);
    const ueberschrift = istUeberschrift(zeile);
    for (const v of VERBOTE) {
      if (kasten && ["Gedankenstrich", "Fettdruck im Fließtext"].includes(v.name)) continue;
      if (v.nurFliesstext && ueberschrift) continue;
      if (v.nurErsterSatz) {
        if (ersterSatzGeprueft || ueberschrift) continue;
      }
      const treffer = zeile.match(v.muster);
      if (treffer) befunde.push({ regel: v.regel, name: v.name, zeile: i + 1, auszug: treffer[0] });
    }
    if (!ueberschrift) ersterSatzGeprueft = true;
    const sie = zeile.match(SIE_FORM);
    if (sie) befunde.push({ regel: "I6", name: "Sie-Anrede", zeile: i + 1, auszug: sie[0] });
    if (!kasten && !ueberschrift) {
      wendungen += (zeile.match(new RegExp(HOROSKOP_WENDUNGEN.source, "giu")) || []).length;
      const moeglich = (zeile.match(MOEGLICHKEIT) || []).length;
      if (moeglich > MOEGLICHKEIT_HOECHSTENS) {
        befunde.push({ regel: "I11", name: "Konjunktiv-Teppich", zeile: i + 1, auszug: `${moeglich} Wörter der Möglichkeit` });
      }
    }
  });
  if (wendungen > HOROSKOP_HOECHSTENS) {
    befunde.push({ regel: "I11", name: "Horoskop-Wendungen gehäuft", zeile: 0, auszug: `${wendungen} im Text` });
  }
  return befunde;
}

function main(argv) {
  const dateien = argv.slice(2);
  if (!dateien.length) {
    console.error("pruefe-texte: nicht gelaufen, keine Datei angegeben");
    return 2;
  }
  let alle = 0;
  for (const datei of dateien) {
    let text;
    try {
      text = readFileSync(datei, "utf8");
    } catch (fehler) {
      console.error(`pruefe-texte: nicht gelaufen, ${datei} nicht lesbar (${fehler.code ?? fehler.message})`);
      return 2;
    }
    for (const b of pruefeText(text)) {
      alle++;
      console.log(`${datei}:${b.zeile}  ${b.regel} ${b.name}: ${b.auszug}`);
    }
  }
  console.log(alle ? `pruefe-texte: ${alle} Befunde` : `pruefe-texte: ok (${dateien.length} Dateien geprüft)`);
  return alle ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv);
