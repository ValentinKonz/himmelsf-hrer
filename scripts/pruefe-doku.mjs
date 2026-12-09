#!/usr/bin/env node
// Prüft die Dokumentation gegen die Regeln A5, A6, R2, R3 und R4 aus AGENTS.md, dazu das Budget
// je Skill unter .claude/skills/.
//
// Der Lesepfad (CLAUDE.md, AGENTS.md, Landkarte, ein Regelblatt) liegt mit 12 KB bewusst unter
// der Summe der Einzelbudgets: Sonst könnte er nie anschlagen (ADR-001).
//
// Die Prüflogik ist eine reine Funktion über einer Dateiliste, damit jede Prüfung in
// pruefe-doku.test.mjs eine Gegenprobe an einem absichtlich kaputten Beispiel hat. Eine Prüfung,
// die am kaputten Beispiel nicht rot wird, prüft nichts.
//
// Exit 0: alles geprüft, keine Befunde. Exit 1: Befunde. Exit 2: mindestens ein Teil konnte
// nicht laufen (fehlende Grundlage oder kein Zielzweig) – das ist nie grün (P1).
//
//   node scripts/pruefe-doku.mjs [--basis <git-ref>]
// Verglichen wird mit der merge-base von HEAD und --basis (Vorgabe origin/main).
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const BUDGET = {
  agents: 6000,
  claude: 1000,
  durchsetzung: 6000,
  wissensindex: 3000,
  landkarte: 3000,
  regelblatt: 5000,
  lesepfad: 12000,
  adr: 4000,
  backlog: 20000,
  backlogZeile: 400,
  skill: 40000,
};

const AGENTS = "AGENTS.md";
const CLAUDE = "CLAUDE.md";
const LANDKARTE = "docs/README.md";
const DURCHSETZUNG = "docs/durchsetzung.md";
const BACKLOG = "docs/offene-punkte.md";
const WISSEN_INDEX = "docs/wissen/README.md";

const REGEL_ID_DEFINITION = /(\*\*|__)([A-Z]\d+)[:.]?\1/g;
const AUSNAHME = /doku-ausnahme:\s*(.*)$/;
const AUSNAHME_MINDESTLAENGE = 20;
const AUSNAHME_MINDESTWOERTER = 3;

const MONATE = "Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember";
const MONATE_KURZ = "Jan|Feb|Mär|Apr|Jun|Jul|Aug|Sept?|Okt|Nov|Dez";

// Ein Datum oder ein Änderungsvermerk in einer Pflichtdatei veraltet still und kostet bei jedem
// Laden Kontext (A6). Versionsnummern wie 20.1.0 dürfen nicht anschlagen, daher die Lookarounds.
const CHRONIKMUSTER = [
  // Tag und Monat ohne Jahr sind keine Chronik: Tierkreis-Zeiträume wie 21.3. bis 20.4. sind Fachinhalt.
  { name: "Datum", muster: /(?<![\d.])(?<!(?:Abschnitt|Kapitel|§|Nr\.)\s?)\d{1,2}\.\d{1,2}\.(?:\d{4}|\d{2})(?!\d)/ },
  { name: "Monat mit Jahr", muster: new RegExp(`\\b(?:${MONATE}|(?:${MONATE_KURZ})\\.?)\\s+\\d{4}\\b`) },
  { name: "Monat/Jahr", muster: /(?<![\d/])\d{1,2}\/\d{4}(?!\d)/ },
  { name: "ISO-Datum", muster: /(?<!\d)\d{4}-\d{2}-\d{2}(?!\d)/ },
  { name: "Nachtrag", muster: /\bNachtrag\b/i },
  { name: "Stand", muster: new RegExp(`^\\W*Stand\\b|\\bStand\\s*:|\\bStand\\s+(?:vom|von|am|\\d|${MONATE})`) },
  { name: "Änderungsvermerk", muster: /\bzuletzt (?:geändert|aktualisiert|überarbeitet)\b/i },
  { name: "Zeilenbilanz", muster: /\b\d+ Zeilen\b|[+]\d+\s*\/\s*[-−]\d+/ },
];

const istRegelblatt = (pfad) => /^docs\/regeln\/[^/]+\.md$/.test(pfad);
const istAdr = (pfad) => /^docs\/adr\/[^/]+\.md$/.test(pfad);
// Ein Skill ist ein Ordner unter .claude/skills/; sein Budget gilt für alle Markdown-Dateien darin.
const skillOrdner = (pfad) => pfad.match(/^\.claude\/skills\/[^/]+\//)?.[0];
const istArchiv = (pfad) => pfad.startsWith("docs/archiv/");
const istWissen = (pfad) => pfad.startsWith("docs/wissen/") && pfad !== WISSEN_INDEX;
const istPflichtdokument = (pfad) =>
  [AGENTS, CLAUDE, LANDKARTE, DURCHSETZUNG, WISSEN_INDEX].includes(pfad) || istRegelblatt(pfad);
const darfRegelnDefinieren = (pfad) => pfad === AGENTS || istRegelblatt(pfad);

const bytes = (text) => Buffer.byteLength(text, "utf8");

/** Zeilen außerhalb von Codeblöcken, mit Zeilennummer ab 1. */
function zeilenOhneCode(text) {
  const ergebnis = [];
  let imCode = false;
  text.split("\n").forEach((zeile, i) => {
    if (/^\s*```/.test(zeile)) {
      imCode = !imCode;
      return;
    }
    if (!imCode) ergebnis.push({ nr: i + 1, zeile });
  });
  return ergebnis;
}

/** Ein offener Codezaun würde den Rest der Datei vor jeder Prüfung verstecken. */
const hatOffenenCodezaun = (text) => text.split("\n").filter((z) => /^\s*```/.test(z)).length % 2 === 1;

// Eine Regel-ID in Backticks ist ein Beispiel oder Verweis, keine Definition.
const ohneInlineCode = (zeile) => zeile.replace(/`[^`]*`/g, "");

function linkziele(text) {
  const ziele = [];
  for (const { nr, zeile } of zeilenOhneCode(text)) {
    for (const treffer of ohneInlineCode(zeile).matchAll(/\]\(([^)\s]+)\)/g)) ziele.push({ nr, ziel: treffer[1] });
    const referenz = zeile.match(/^\s*\[[^\]]+\]:\s*(\S+)/);
    if (referenz) ziele.push({ nr, ziel: referenz[1].replace(/^<|>$/g, "") });
  }
  return ziele;
}

function loeseAuf(vonDatei, ziel) {
  let ohneAnker = ziel.split("#")[0];
  if (!ohneAnker) return null;
  try {
    ohneAnker = decodeURIComponent(ohneAnker);
  } catch {
    return ohneAnker;
  }
  return normalize(join(dirname(vonDatei), ohneAnker)).replace(/\\/g, "/").replace(/\/$/, "");
}

const istExtern = (ziel) => /^(?:[a-z]+:|#)/i.test(ziel);

function zeilenIds(text) {
  const ids = [];
  for (const { zeile } of zeilenOhneCode(text)) {
    const treffer = zeile.match(/^\|\s*([A-Z]\d+)\s*\|/);
    if (treffer) ids.push(treffer[1]);
  }
  return ids;
}

/** Teilt durchsetzung.md in aktive und gestrichene Regel-IDs. */
export function leseDurchsetzung(text) {
  const [aktiv, gestrichen = ""] = text.split(/^## Gestrichen\s*$/m);
  return { aktiv: zeilenIds(aktiv), gestrichen: zeilenIds(gestrichen), gestrichenText: gestrichen };
}

/**
 * @param {Map<string,string>} dateien  Pfad → Inhalt aller Markdown-Dateien
 * @param {Set<string>} vorhanden        alle Dateipfade des Repos (auch Nicht-Markdown)
 * @param {{ basisDurchsetzung: string | null | undefined }} optionen
 *   string: durchsetzung.md im Zielzweig; "" wenn es dort fehlt; null: Zielzweig unbekannt
 */
export function pruefe(dateien, vorhanden, { basisDurchsetzung } = {}) {
  const befunde = [];
  const nichtGelaufen = [];
  const befund = (pruefung, datei, text) => befunde.push({ pruefung, datei, text });

  if (!dateien.has(AGENTS) || !dateien.has(DURCHSETZUNG) || !dateien.has(LANDKARTE)) {
    nichtGelaufen.push(`Grundlage fehlt: ${AGENTS}, ${LANDKARTE} und ${DURCHSETZUNG} sind Pflicht`);
    return { befunde, nichtGelaufen };
  }

  const ordner = new Set();
  for (const pfad of vorhanden) {
    const teile = pfad.split("/");
    for (let i = 1; i < teile.length; i++) ordner.add(teile.slice(0, i).join("/"));
  }
  const existiert = (pfad) => vorhanden.has(pfad) || ordner.has(pfad);

  // R3: Budgets je Datei und je Lesepfad.
  const groesse = (pfad) => bytes(dateien.get(pfad) ?? "");
  const grenze = (pfad, max) => {
    if (groesse(pfad) > max) befund("Budget", pfad, `${groesse(pfad)} B, erlaubt ${max} B`);
  };
  grenze(AGENTS, BUDGET.agents);
  grenze(LANDKARTE, BUDGET.landkarte);
  grenze(CLAUDE, BUDGET.claude);
  grenze(DURCHSETZUNG, BUDGET.durchsetzung);
  grenze(WISSEN_INDEX, BUDGET.wissensindex);
  if (dateien.has(BACKLOG)) grenze(BACKLOG, BUDGET.backlog);
  const regelblaetter = [...dateien.keys()].filter(istRegelblatt);
  for (const pfad of regelblaetter) {
    grenze(pfad, BUDGET.regelblatt);
    const lesepfad = groesse(CLAUDE) + groesse(AGENTS) + groesse(LANDKARTE) + groesse(pfad);
    if (lesepfad > BUDGET.lesepfad) {
      befund("Budget", pfad, `Lesepfad mit CLAUDE.md, AGENTS.md und Landkarte ${lesepfad} B, erlaubt ${BUDGET.lesepfad} B`);
    }
  }
  for (const pfad of [...dateien.keys()].filter(istAdr)) grenze(pfad, BUDGET.adr);
  const skills = new Map();
  for (const pfad of dateien.keys()) {
    const ordner = skillOrdner(pfad);
    if (ordner) skills.set(ordner, (skills.get(ordner) ?? 0) + groesse(pfad));
  }
  for (const [ordner, summe] of skills) {
    if (summe > BUDGET.skill) befund("Budget", ordner, `Skill ${summe} B, erlaubt ${BUDGET.skill} B`);
  }

  // A5: Landkarte vollständig.
  const zielmenge = (pfad) =>
    new Set(linkziele(dateien.get(pfad) ?? "").filter((l) => !istExtern(l.ziel)).map((l) => loeseAuf(pfad, l.ziel)));
  const inLandkarte = zielmenge(LANDKARTE);
  const inWissensindex = dateien.has(WISSEN_INDEX) ? zielmenge(WISSEN_INDEX) : new Set();
  for (const pfad of vorhanden) {
    if (!pfad.startsWith("docs/") || pfad === LANDKARTE || istArchiv(pfad)) continue;
    if (istWissen(pfad)) {
      if (!inWissensindex.has(pfad)) befund("Landkarte", pfad, `fehlt in ${WISSEN_INDEX}`);
    } else if (!inLandkarte.has(pfad)) {
      befund("Landkarte", pfad, `fehlt in ${LANDKARTE}`);
    }
  }

  // A5: relative Links zeigen auf Vorhandenes.
  for (const [pfad, text] of dateien) {
    if (istArchiv(pfad)) continue;
    if (hatOffenenCodezaun(text)) befund("Codezaun", pfad, "ungerade Zahl von ```-Zeilen; der Rest der Datei bliebe ungeprüft");
    for (const { nr, ziel } of linkziele(text)) {
      if (istExtern(ziel)) continue;
      const aufgeloest = loeseAuf(pfad, ziel);
      if (aufgeloest && !existiert(aufgeloest)) befund("Link", `${pfad}:${nr}`, `Ziel fehlt: ${ziel}`);
    }
  }

  // A6: keine Chronik in Pflichtdokumenten.
  for (const [pfad, text] of dateien) {
    if (!istPflichtdokument(pfad)) continue;
    for (const { nr, zeile } of zeilenOhneCode(text)) {
      const ausnahme = ohneInlineCode(zeile).match(AUSNAHME);
      if (ausnahme) {
        const begruendung = ausnahme[1].trim();
        const woerter = begruendung.split(/\s+/).filter((w) => /\p{L}{2,}/u.test(w));
        if (begruendung.length < AUSNAHME_MINDESTLAENGE || woerter.length < AUSNAHME_MINDESTWOERTER) {
          befund("Chronik", `${pfad}:${nr}`, `doku-ausnahme braucht eine Begründung mit mindestens ${AUSNAHME_MINDESTWOERTER} Wörtern und ${AUSNAHME_MINDESTLAENGE} Zeichen`);
        }
        continue;
      }
      for (const { name, muster } of CHRONIKMUSTER) {
        if (muster.test(zeile)) befund("Chronik", `${pfad}:${nr}`, `${name}: ${zeile.trim().slice(0, 80)}`);
      }
    }
  }

  // Backlog: jede Zeile kurz, kein Stand-Kopf, IDs eindeutig.
  if (dateien.has(BACKLOG)) {
    const gesehen = new Set();
    let tabelleBegonnen = false;
    dateien.get(BACKLOG).split("\n").forEach((zeile, i) => {
      const ort = `${BACKLOG}:${i + 1}`;
      if (/^\|/.test(zeile)) tabelleBegonnen = true;
      else if (tabelleBegonnen && zeile.trim() && !/^#/.test(zeile)) {
        befund("Backlog", ort, "nach der ersten Tabelle nur Tabellenzeilen und Überschriften");
      }
      if ([...zeile].length > BUDGET.backlogZeile) befund("Backlog", ort, `Zeile ${[...zeile].length} Zeichen, erlaubt ${BUDGET.backlogZeile}`);
      if (/^\W*Stand\b/i.test(zeile)) befund("Backlog", ort, "keine Stand-Zeile; der Verlauf steht in Git");
      const id = zeile.match(/^\|\s*(OP-\d+)\s*\|/)?.[1];
      if (id && gesehen.has(id)) befund("Backlog", ort, `${id} doppelt`);
      if (id) gesehen.add(id);
    });
  }

  // R2: Regel-IDs beidseitig gegen durchsetzung.md.
  const definiert = new Map();
  for (const [pfad, text] of dateien) {
    if (istArchiv(pfad)) continue;
    for (const { nr, zeile } of zeilenOhneCode(text)) {
      for (const [, , id] of ohneInlineCode(zeile).matchAll(REGEL_ID_DEFINITION)) {
        if (!darfRegelnDefinieren(pfad)) {
          befund("Regel-ID", `${pfad}:${nr}`, `${id} fett gesetzt; Regeln stehen nur in AGENTS.md und docs/regeln/, Verweise ohne Fettdruck`);
          continue;
        }
        if (definiert.has(id)) befund("Regel-ID", pfad, `${id} schon in ${definiert.get(id)} definiert`);
        else definiert.set(id, pfad);
      }
    }
  }
  const durchsetzung = leseDurchsetzung(dateien.get(DURCHSETZUNG));
  const aktiv = new Set(durchsetzung.aktiv);
  const gestrichen = new Set(durchsetzung.gestrichen);
  for (const [id, pfad] of definiert) {
    if (!aktiv.has(id)) befund("Regel-ID", pfad, `${id} fehlt in ${DURCHSETZUNG}`);
    if (gestrichen.has(id)) befund("Regel-ID", pfad, `${id} ist zugleich als gestrichen geführt`);
  }
  for (const id of aktiv) {
    if (!definiert.has(id)) befund("Regel-ID", DURCHSETZUNG, `${id} steht in der Tabelle, aber in keiner Regel`);
  }
  for (const zeile of durchsetzung.gestrichenText.split("\n")) {
    const id = zeile.match(/^\|\s*([A-Z]\d+)\s*\|/)?.[1];
    if (!id) continue;
    const adr = zeile.match(/\]\(((?:\.\/)?adr\/[^)#]+)/)?.[1];
    const adrText = adr ? dateien.get(loeseAuf(DURCHSETZUNG, adr)) : undefined;
    const nenntId = new RegExp(`gestrichen\\b[^\\n]*\\b${id}\\b|\\b${id}\\b[^\\n]*gestrichen`, "i");
    if (!adrText || !nenntId.test(adrText)) {
      befund("Regel-ID", DURCHSETZUNG, `gestrichene ${id} braucht ein verlinktes ADR, das sie in einer Zeile mit „gestrichen" nennt`);
    }
  }
  if (basisDurchsetzung === null || basisDurchsetzung === undefined) {
    nichtGelaufen.push("Abgleich der Regel-IDs mit dem Zielzweig: kein Zielzweig bestimmbar");
  } else {
    const basis = leseDurchsetzung(basisDurchsetzung);
    for (const id of [...basis.aktiv, ...basis.gestrichen]) {
      if (!aktiv.has(id) && !gestrichen.has(id)) {
        befund("Regel-ID", DURCHSETZUNG, `${id} ist verschwunden; gestrichene Regeln wandern nach „Gestrichen" mit ADR`);
      }
    }
  }

  // R4: die Wissensbasis ist kein Regelort. Die Namen der Regelblätter kommen aus dem Bestand,
  // damit auch ein Verweis ohne Ordnerpfad auffällt.
  const namen = regelblaetter.map((p) => p.split("/").pop().replace(/\.md$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const regeldateiMuster = new RegExp(["AGENTS\\.md", "CLAUDE\\.md", "durchsetzung\\.md", "regeln\\/", ...namen.map((n) => `\\b${n}\\b`)].join("|"), "i");
  for (const [pfad, text] of dateien) {
    if (!istWissen(pfad)) continue;
    for (const { nr, zeile } of zeilenOhneCode(text)) {
      if (new RegExp(REGEL_ID_DEFINITION.source).test(ohneInlineCode(zeile))) befund("Wissen", `${pfad}:${nr}`, "Regel-ID in der Wissensbasis");
      if (regeldateiMuster.test(zeile)) befund("Wissen", `${pfad}:${nr}`, "Verweis auf Regeldateien in der Wissensbasis");
    }
  }

  return { befunde, nichtGelaufen };
}

function listeDateien(wurzel) {
  try {
    const ausgabe = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], {
      cwd: wurzel,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return ausgabe.split("\0").filter(Boolean).filter((p) => {
      try {
        return statSync(join(wurzel, p)).isFile();
      } catch {
        return false;
      }
    });
  } catch {
    const ergebnis = [];
    const laufe = (ordner) => {
      for (const eintrag of readdirSync(ordner, { withFileTypes: true })) {
        if ([".git", "node_modules"].includes(eintrag.name)) continue;
        const voll = join(ordner, eintrag.name);
        if (eintrag.isDirectory()) laufe(voll);
        else ergebnis.push(relative(wurzel, voll).replace(/\\/g, "/"));
      }
    };
    laufe(wurzel);
    return ergebnis;
  }
}

function git(wurzel, ...argumente) {
  return execFileSync("git", argumente, { cwd: wurzel, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
}

function basisDurchsetzungLesen(wurzel, basisRef) {
  let basis;
  try {
    basis = git(wurzel, "merge-base", "HEAD", basisRef || "origin/main").trim();
  } catch {
    return null;
  }
  try {
    return git(wurzel, "show", `${basis}:${DURCHSETZUNG}`);
  } catch {
    return "";
  }
}

function main() {
  const wurzel = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const argumente = process.argv.slice(2);
  const basisIndex = argumente.indexOf("--basis");
  const basisRef = basisIndex >= 0 ? argumente[basisIndex + 1] : undefined;

  const vorhanden = new Set(listeDateien(wurzel));
  const dateien = new Map();
  for (const pfad of vorhanden) {
    if (pfad.endsWith(".md")) dateien.set(pfad, readFileSync(join(wurzel, pfad), "utf8"));
  }

  const { befunde, nichtGelaufen } = pruefe(dateien, vorhanden, {
    basisDurchsetzung: basisDurchsetzungLesen(wurzel, basisRef),
  });

  for (const b of befunde) console.log(`BEFUND  ${b.pruefung}  ${b.datei}  ${b.text}`);
  for (const n of nichtGelaufen) console.log(`NICHT GELAUFEN  ${n}`);
  if (befunde.length > 0) {
    console.log(`pruefe-doku: ${befunde.length} Befund(e)`);
    process.exit(1);
  }
  if (nichtGelaufen.length > 0) {
    console.log("pruefe-doku: nicht vollständig gelaufen");
    process.exit(2);
  }
  console.log(`pruefe-doku: ok (${dateien.size} Markdown-Dateien geprüft)`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
