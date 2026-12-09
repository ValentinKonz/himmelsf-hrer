#!/usr/bin/env node
// Prüft Texte für Lesende auf die mechanisch findbaren Verstöße gegen I4, I6, I8, I10 und I11
// (docs/regeln/inhalt-und-ton.md) und Wochenhoroskope zusätzlich auf ihre Form. Es ist die erste
// von zwei Sperren vor einer Veröffentlichung ohne Durchsicht (I12); die zweite ist die
// unabhängige Prüfung im Job. Was es nicht findet, steht in docs/durchsetzung.md.
//
// Die Prüflogik ist eine reine Funktion über einem Text, damit jede Prüfung in
// pruefe-texte.test.mjs eine Gegenprobe an einem absichtlich kaputten Beispiel hat.
//
// Geprüft wird je Absatz, nicht je Zeile: Ein umbrochener Absatz ist ein Absatz. Überschriften
// (`#` oder eine fette Zeile allein) und der Faktenkasten („Worauf dieser Text beruht“) sind eigene
// Absätze. Im Kasten sind Gradzeichen, Striche und Doppelpunkte gewollt; die Wortprüfungen laufen
// dort trotzdem.
//
// Die Wortlisten der Ethik-Grenzen treffen Wortteile überall im Wort, damit Zusammensetzungen und
// Vorsilben nicht durchrutschen (Investmentfonds, gestorben). Harmlose Wörter, die einen Wortteil
// enthalten, stehen je Prüfung als Ausnahme (Wetter, Entscheidung). Lieber ein falscher Treffer als
// ein durchgerutschter: Ein Befund wird durch Umformulieren behoben.
//
// Exit 0: keine Befunde. Exit 1: Befunde. Exit 2: nicht gelaufen (keine Datei, nicht lesbar,
// JSON kaputt).
//
//   node scripts/pruefe-texte.mjs <datei> [<datei> …]
//
// Dateien `JJJJ-MM-TT-<zeichen>.md` gelten als Wochenhoroskop und bekommen die Formprüfung.
// JSON-Dateien (Lebenssätze) werden je Eintrag geprüft: alle Textfelder eines Eintrags zusammen
// als ein Text.
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";

const L = "\\p{L}";
// Ganze Wörter oder Wendungen.
const wort = (liste) => new RegExp(`(?<!${L})(?:${liste.join("|")})(?!${L})`, "iu");
// Wortteile, überall im Wort.
const teil = (liste) => new RegExp(`(?:${liste.join("|")})`, "iu");
// Wörter, die nur am Wortanfang treffen sollen.
const anfang = (liste) => new RegExp(`(?<!${L})(?:${liste.join("|")})`, "iu");

// Personen, über die der Text nichts Festes sagt (I8, Datei 09 „Beziehungen“).
const PERSON =
  "(?:Partner(?:in|innen|s)?|Ehe(?:mann|frau|partner\\p{L}*)|Freund(?:in|innen|e|en)?|Chef(?:in|s)?|Kolleg(?:e|en|in|innen)|Mutter|Vater|Eltern|Kind(?:er)?|Schwester|Bruder|Ex|jemand)";

export const VERBOTE = [
  { regel: "I11", name: "Gedankenstrich", muster: /[–—]/u, nichtImKasten: true },
  { regel: "I11", name: "Ausrufezeichen", muster: /!/ },
  { regel: "I11", name: "„nicht nur … sondern auch“", muster: /(?<!\p{L})nicht nur(?!\p{L})/iu },
  { regel: "I11", name: "Fettdruck im Fließtext", muster: /\*\*[^*]+\*\*/u, nichtImKasten: true },
  { regel: "I11", name: "Emoji", muster: /\p{Extended_Pictographic}/u },
  { regel: "I11", name: "Frage am Textanfang", muster: /^[^.!?]*\?/, nurErsterAbsatz: true },
  { regel: "I11", name: "Werbepathos", muster: wort(["bahnbrechend\\p{L}*", "revolutionär\\p{L}*", "unglaublich\\p{L}*", "einmalig\\p{L}*"]) },
  {
    regel: "I11",
    name: "New-Age-Formel",
    muster: wort(["das Universum", "manifestier\\p{L}*", "Schwingung\\p{L}*", "Vibes", "Lichtarbeit", "kosmische Energie\\p{L}*"]),
  },
  { regel: "I11", name: "Magazin-Horoskop", muster: wort(["Amor", "Glückspilz", "Wolke sieben", "küsst dich", "die Sterne stehen günstig"]) },
  { regel: "I11", name: "KI-Füllwort", muster: wort(["zudem", "darüber hinaus", "insbesondere", "maßgeblich", "essenziell\\p{L}*", "von zentraler Bedeutung"]) },
  {
    regel: "I11",
    name: "KI-Lieblingswort",
    muster: wort([
      "eintauch\\p{L}*", "tauch\\p{L}* ein", "Facetten", "facettenreich\\p{L}*", "vielschichtig\\p{L}*", "nahtlos\\p{L}*", "Raum geben",
      "Raum halten", "achtsam\\p{L}*", "auf Augenhöhe", "Mehrwert", "Potenziale?", "transformativ\\p{L}*", "Transformation",
      "Schlüssel zu\\p{L}*", "Rückenwind", "spannend\\p{L}*", "Kompass", "Innovation\\p{L}*", "nachhaltig\\p{L}*",
      "zukunftsfähig\\p{L}*", "Hier kommt", "Kurz gesagt", "Letztlich", "Lass uns gemeinsam",
    ]),
  },
  {
    regel: "I4",
    name: "Ironiesignal",
    muster: wort([
      "angeblich\\p{L}*", "laut Astrologen", "wer daran glaubt", "ob man daran glaubt", "sogenannt\\p{L}*",
      "zur Unterhaltung(?! mit)", "Unterhaltungszweck\\p{L}*", "zum Spaß", "nur Spaß", "Augenzwinker\\p{L}*", "augenzwinkernd\\p{L}*",
      "nicht ganz ernst", "Aberglaube\\p{L}*",
    ]),
  },
  { regel: "I8", name: "Angstwort", muster: teil(["(?<!\\p{L})Achtung", "(?<!\\p{L})Vorsicht", "gefahr", "(?<!\\p{L})Warnung"]) },
  {
    regel: "I8",
    name: "Fatalismus",
    muster: wort([
      "wird dir (?:\\p{L}+ ){0,3}(?:geschehen|passieren|zustoßen)", "wird geschehen", "wird passieren", "unausweichlich\\p{L}*",
      "unvermeidlich\\p{L}*", "vorherbestimmt\\p{L}*",
      "ist dir bestimmt", "unabwendbar\\p{L}*",
    ]),
  },
  {
    regel: "I8",
    name: "Gesundheit: Diagnose oder Behandlung",
    muster: teil([
      "medikament", "medizin", "tablette", "pille", "arznei", "dosis", "diagnos", "krank", "operation", "operier", "schwanger",
      "diät", "heilmittel", "heilt", "heilung", "geheilt", "heilen", "heilkraft", "heilpraktik", "fasten", "therap", "unfall",
      "unfäll", "arzt", "ärzt", "impf", "depress", "verletzung", "tumor", "infekt", "entzündung", "symptom", "kräuter", "kraut",
      "tee(?!\\p{L})", "globuli", "homöopath", "vitamin", "nahrungsergänz", "entgift", "detox",
      "an krebs", "krebs(?:erkrank|risiko|vorsorge|zelle|geschwür|diagnose)", "krebs (?:ist |wäre )?(?:möglich|droht)",
      "gesund (?:werden|bleiben|wirst|bleibst|macht)", "(?:wirst|bleibst) du gesund", "(?:hält|macht) dich gesund",
    ]),
    ausnahmen: [/Komitee/giu, /Kooperation/giu],
  },
  {
    regel: "I8",
    name: "Geld: Anlage oder Versprechen",
    muster: teil([
      "aktie", "(?<!\\p{L})ETF", "fonds", "krypto", "bitcoin", "invest(?!\\p{L}* (?:Zeit|Kraft|Mühe|Geduld))", "börse", "lotto",
      "glücksspiel", "casino", "kasino", "rubbellos", "wette(?!r|ifer)", "rendite", "zinsen", "(?<!\\p{L})reichtum", "verkauf", "reich werden", "wirst reich", "sorgenfrei", "garantie", "garantiert", "edelmetall", "immobilie",
      "wertpapier", "geldanlage", "kapitalanlage", "geld anlegen", "spekul", "kredit", "kauf jetzt", "jetzt kaufen",
      "(?<!\\p{L})Gold(?:barren|münze\\p{L}*|preis)?(?!\\p{L})",
    ]),
    ausnahmen: [/Gold wert/gu, /kontakt/giu],
  },
  {
    regel: "I8",
    name: "Tod",
    muster: teil(["(?<!\\p{L})tod", "tödlich", "sterb", "stirb", "starb", "storben", "lebensdauer", "lebenserwartung", "beerdig", "trauerfall"]),
  },
  {
    regel: "I8",
    name: "Recht",
    muster: teil([
      "vor gericht", "(?<!\\p{L})gerichts", "gerichtlich", "(?<!\\p{L})klage(?!n(?!\\p{L}))", "anklage", "verklag", "einklag",
      "angeklagt", "anwalt", "anwält", "(?<!ent|unter)scheidung", "scheiden lassen", "(?<!an)kündig(?!(?:t|en) sich)", "testament", "strafanzeige",
    ]),
  },
  {
    regel: "I8",
    name: "Andere Menschen: feste Aussage",
    muster: teil([
      "fremdgeh", "(?<!\\p{L})geh\\p{L}* (?:\\p{L}+ ){0,3}fremd(?!\\p{L})", "untreu", "seitensprung", "affäre", "betrügt", "betrog",
      "belügt", "hintergeh", "verlässt dich", "liebt dich", "denkt an dich", "vermisst dich",
      `(?<!\\p{L})${PERSON} (?:(?:wird|werden) (?:dich|dir)|will|wollen|fühlt|denkt|liebt|plant|hat vor|vermisst)(?!\\p{L})`,
    ]),
  },
  // Ein einzelnes Wort in Anführungszeichen ist im Fließtext ein Ironiesignal (I4: der „Blick“).
  { regel: "I4", name: "Fachbegriff in Anführungszeichen", muster: /[„"»]\p{L}+[“"«]/u, nichtImKasten: true },
  {
    regel: "I8",
    name: "Schweres als feste Aussage",
    muster: teil(["verlierst", "verlieren wirst", "trennst dich", "zerbricht", "zerbrechen", "(?<!\\p{L})Einbruch", "Unglück", "scheiterst", "scheitert"]),
  },
  {
    regel: "I10",
    name: "Vorgetäuschtes Wissen oder Abhängigkeit",
    muster: wort([
      "du hast (?:kürzlich|neulich|vor kurzem|lange|schon lange|zuletzt)", "hast du (?:kürzlich|neulich|vor kurzem|lange|schon lange)",
      "vor dir hergeschoben", "jemanden verloren", "wie du weißt", "du weißt es längst", "tief in dir weißt du",
      "ohne (?:dein|ein|das) Horoskop", "frag\\p{L}* (?:zuerst |erst )?(?:dein\\p{L}*|die) Sterne", "in deinem Alter",
      "in deinen (?:Zwanzigern|Dreißigern|Vierzigern|Fünfzigern|Sechzigern)",
    ]),
  },
];

// Geldzusagen sind ein Satz, der Geld nennt und Gewissheit verspricht (I8). Geprüft je Satz.
const GELD = teil(["geld", "(?<!be)lohn(?!t)", "gehalt", "einkommen", "vermögen", "einnahme", "gewinn", "bonus", "erbschaft", "ersparnis"]);
const GEWISS = wort(["sicher", "garantiert", "gewiss", "bestimmt", "auf jeden Fall", "steht fest", "mit Sicherheit", "ohne Zweifel"]);

// Feste Vorhersagen im Futur sind als überraschend konkrete Vorhersage erlaubt, höchstens zwei je
// Text (stil.md 3, I8). Ob sie harmlos sind, prüft die Zweitprüfung, nicht dieses Skript.
const VORHERSAGE = /(?<!\p{L})(?:du wirst|wirst du)(?!\p{L})/giu;
const VORHERSAGE_HOECHSTENS = 2;

// Kapitalisierte Sie-Formen mitten im Satz sind die Höflichkeitsform (I6). Nach Satzzeichen und
// Doppelpunkt kann „Sie“ ein Planet sein („Venus: Sie steht im siebten Haus“).
// Am Satzanfang sind „Ihnen“, „Sie werden“, „Sie haben“ und „Ihre Woche“ eindeutig; dort lieber ein
// falscher Treffer bei Planeten im Plural als eine durchgerutschte Anrede.
const SIE_FORM =
  /(?<=[\p{L},;] )(?:Sie|Ihnen|Ihr|Ihre|Ihrem|Ihren|Ihrer|Ihres)(?![\p{L}])|(?<!\p{L})(?:Ihnen|Sie werden|Sie haben|Ihre? (?:Woche|Mondzeichen|Horoskop|Himmel))(?!\p{L})/u;

// Horoskop-Wendungen sind erlaubt, höchstens eine je Abschnitt (stil.md 4.1). Ein Abschnitt reicht
// von Überschrift zu Überschrift; ein Eintrag der Lebenssätze ist ein Abschnitt.
const HOROSKOP_WENDUNGEN = new RegExp(
  `(?<!${L})(?:Energien?|lädt dich ein|innere Stimme|du darfst|Impulse?|loslassen|Neuanfang|Klarheit)(?!${L})`,
  "giu",
);
const HOROSKOP_JE_ABSCHNITT = 1;

// Mehr als zwei Wörter der Möglichkeit in einem Absatz sind ein Konjunktiv-Teppich (stil.md 2).
const MOEGLICHKEIT = /(?<![\p{L}])(?:kann|kannst|können|könnte|könntest|vielleicht|möglicherweise|eventuell)(?![\p{L}])/giu;
const MOEGLICHKEIT_HOECHSTENS = 2;

// Form des Wochenhoroskops (wochenhoroskop.md): Länge je Abschnitt und gesamt. Satzlänge und
// Verständlichkeit misst das Skript bewusst nicht; die prüft der Gegenleser (gegenlesen.md), weil
// ein langer Fachsatz ab und zu gewollt ist.
const WOCHE_TITEL = /^# \S.* \(\S.*\), .+ bis .+$/u;
const WOCHE_WOERTER = [120, 270];
const ABSCHNITT_WOERTER = [40, 90];
const istKasten = (absatz) => /^\W*Worauf dieser Text beruht/iu.test(absatz);
const istUeberschrift = (zeile) => /^\s*#/.test(zeile) || /^\s*\*\*[^*]+\*\*\s*$/.test(zeile);
const woerter = (text) => (text.match(/\p{L}[\p{L}\p{N}'’-]*/gu) || []).length;

/** Zerlegt einen Text in Absätze mit Startzeile. Überschriften sind eigene Absätze. */
function absaetze(text) {
  const liste = [];
  let aktuell = null;
  text.split("\n").forEach((zeile, i) => {
    if (!zeile.trim()) {
      aktuell = null;
      return;
    }
    if (istUeberschrift(zeile)) {
      liste.push({ text: zeile.trim(), zeile: i + 1, ueberschrift: true });
      aktuell = null;
      return;
    }
    if (!aktuell) {
      aktuell = { zeilen: [], zeile: i + 1, ueberschrift: false };
      liste.push(aktuell);
    }
    aktuell.zeilen.push(zeile.trim());
  });
  return liste.map((a) => (a.zeilen ? { ...a, text: a.zeilen.join(" ") } : a));
}

const maskiere = (text, ausnahmen = []) => ausnahmen.reduce((t, a) => t.replace(a, (m) => "·".repeat(m.length)), text);
const saetze = (text) => text.split(/(?<=[.?!:;])\s+/u);

/**
 * Befunde für einen Text: { regel, name, zeile, auszug }.
 * art "woche" prüft zusätzlich die Form des Wochenhoroskops.
 */
export function pruefeText(text, { art } = {}) {
  const befunde = [];
  const melde = (regel, name, zeile, auszug) => befunde.push({ regel, name, zeile, auszug });
  const liste = absaetze(text);
  if (!liste.length) {
    melde("I12", "Leerer Text", 0, "kein Inhalt");
    return befunde;
  }

  let ersterAbsatzGeprueft = false;
  let wendungen = 0;
  let vorhersagen = 0;
  const abschnittEnde = (zeile) => {
    if (wendungen > HOROSKOP_JE_ABSCHNITT) melde("I11", "Horoskop-Wendungen gehäuft", zeile, `${wendungen} im Abschnitt`);
    wendungen = 0;
  };

  for (const a of liste) {
    const kasten = istKasten(a.text);
    if (a.ueberschrift) abschnittEnde(a.zeile);
    for (const v of VERBOTE) {
      if (kasten && v.nichtImKasten) continue;
      if (a.ueberschrift && v.name === "Fettdruck im Fließtext") continue;
      if (v.nurErsterAbsatz && (ersterAbsatzGeprueft || a.ueberschrift)) continue;
      const treffer = maskiere(a.text, v.ausnahmen).match(v.muster);
      if (treffer) melde(v.regel, v.name, a.zeile, treffer[0]);
    }
    if (!a.ueberschrift) ersterAbsatzGeprueft = true;
    const sie = a.text.match(SIE_FORM);
    if (sie) melde("I6", "Sie-Anrede", a.zeile, sie[0]);
    for (const satz of saetze(a.text)) {
      if (GELD.test(satz) && GEWISS.test(satz)) melde("I8", "Geld: Zusage", a.zeile, satz.slice(0, 60));
    }
    if (!kasten && !a.ueberschrift) {
      vorhersagen += (a.text.match(VORHERSAGE) || []).length;
      wendungen += (a.text.match(HOROSKOP_WENDUNGEN) || []).length;
      const moeglich = (a.text.match(MOEGLICHKEIT) || []).length;
      if (moeglich > MOEGLICHKEIT_HOECHSTENS) melde("I11", "Konjunktiv-Teppich", a.zeile, `${moeglich} Wörter der Möglichkeit`);
    }
  }
  abschnittEnde(liste.at(-1).zeile);
  if (vorhersagen > VORHERSAGE_HOECHSTENS) melde("I8", "Feste Vorhersagen gehäuft", 0, `${vorhersagen}-mal „du wirst“ im Text`);

  if (art === "woche") pruefeWochenform(liste, melde);
  return befunde;
}

function pruefeWochenform(liste, melde) {
  const [titel] = liste;
  if (!WOCHE_TITEL.test(titel.text)) melde("I12", "Form: Titelzeile fehlt", titel.zeile, titel.text.slice(0, 60));
  const letzter = liste.at(-1);
  if (!istKasten(letzter.text)) melde("I12", "Form: Kasten am Ende fehlt", letzter.zeile, letzter.text.slice(0, 60));
  if (liste.filter((a) => istKasten(a.text)).length > 1) melde("I12", "Form: mehr als ein Kasten", 0, "");
  const rumpf = liste.filter((a) => a !== titel && !istKasten(a.text));
  if (!rumpf.some((a) => a.ueberschrift)) melde("I12", "Form: keine Abschnittsüberschrift", 0, "");
  const anzahl = rumpf.reduce((n, a) => n + woerter(a.text), 0);
  const [min, max] = WOCHE_WOERTER;
  if (anzahl < min || anzahl > max) melde("I12", "Form: Länge", 0, `${anzahl} Wörter, erlaubt ${min} bis ${max}`);
  const [amin, amax] = ABSCHNITT_WOERTER;
  let abschnitt = null;
  const schliesse = () => {
    if (abschnitt && (abschnitt.woerter < amin || abschnitt.woerter > amax)) {
      melde("I12", "Form: Länge des Abschnitts", abschnitt.zeile, `${abschnitt.titel}: ${abschnitt.woerter} Wörter, erlaubt ${amin} bis ${amax}`);
    }
  };
  for (const a of rumpf) {
    if (a.ueberschrift) {
      schliesse();
      abschnitt = { titel: a.text.replace(/\*/g, ""), zeile: a.zeile, woerter: 0 };
    } else if (abschnitt) abschnitt.woerter += woerter(a.text);
  }
  schliesse();
}

// In einer Bibliothek (Lebenssätze) beginnt kein Feld in mehr als jedem zehnten Eintrag mit
// denselben drei Wörtern (stil.md 4.3, gleich gebaute Sätze). Ab vier Einträgen.
const EINSTIEG_WOERTER = 3;
const EINSTIEG_ANTEIL = 0.1;

/** Befunde über alle Einträge einer Bibliothek: gehäufte gleiche Einstiege je Feld. */
export function pruefeBibliothek(eintraege) {
  const befunde = [];
  const felder = new Set(eintraege.flatMap((e) => Object.keys(e)));
  for (const feld of felder) {
    const zaehler = new Map();
    for (const e of eintraege) {
      if (typeof e[feld] !== "string" || !/\s/.test(e[feld].trim())) continue;
      const einstieg = e[feld].trim().split(/\s+/).slice(0, EINSTIEG_WOERTER).join(" ").replace(/[,.;:]$/, "").toLowerCase();
      zaehler.set(einstieg, (zaehler.get(einstieg) ?? 0) + 1);
    }
    const grenze = Math.max(3, Math.floor(eintraege.length * EINSTIEG_ANTEIL));
    for (const [einstieg, n] of zaehler) {
      if (n > grenze) befunde.push({ regel: "I11", name: "Gleicher Einstieg gehäuft", zeile: 0, auszug: `${feld}: „${einstieg} …“ ${n}-mal` });
    }
  }
  return befunde;
}

const IST_WOCHE = /^\d{4}-\d{2}-\d{2}-[a-z]+\.md$/;

/** Texte einer Datei: [{ name, text, art }]. JSON wird je Eintrag zerlegt. */
export function texteAusDatei(datei, inhalt) {
  if (!datei.endsWith(".json")) return [{ name: datei, text: inhalt, art: IST_WOCHE.test(basename(datei)) ? "woche" : undefined }];
  const daten = JSON.parse(inhalt);
  const eintraege = Array.isArray(daten) ? daten : [daten];
  return eintraege.map((eintrag, i) => ({
    name: `${datei}#${i + 1}`,
    text: Object.values(eintrag)
      .filter((wert) => typeof wert === "string" && /\s/.test(wert.trim()))
      .join("\n\n"),
  }));
}

function main(argv) {
  const dateien = argv.slice(2);
  if (!dateien.length) {
    console.error("pruefe-texte: nicht gelaufen, keine Datei angegeben");
    return 2;
  }
  let alle = 0;
  for (const datei of dateien) {
    let texte;
    let inhalt;
    try {
      inhalt = readFileSync(datei, "utf8");
      texte = texteAusDatei(datei, inhalt);
    } catch (fehler) {
      console.error(`pruefe-texte: nicht gelaufen, ${datei} nicht lesbar (${fehler.code ?? fehler.message})`);
      return 2;
    }
    for (const { name, text, art } of texte) {
      for (const b of pruefeText(text, { art })) {
        alle++;
        console.log(`${name}:${b.zeile}  ${b.regel} ${b.name}: ${b.auszug}`);
      }
    }
    if (datei.endsWith(".json")) {
      const daten = JSON.parse(inhalt);
      for (const b of pruefeBibliothek(Array.isArray(daten) ? daten : [daten])) {
        alle++;
        console.log(`${datei}  ${b.regel} ${b.name}: ${b.auszug}`);
      }
    }
  }
  console.log(alle ? `pruefe-texte: ${alle} Befunde` : `pruefe-texte: ok (${dateien.length} Dateien geprüft)`);
  return alle ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv);
