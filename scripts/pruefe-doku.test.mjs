// Gegenproben für pruefe-doku.mjs: Jede Prüfung muss an einem absichtlich kaputten Beispiel rot
// werden, und das intakte Beispiel muss grün bleiben. Sonst misst die Prüfung nichts.
import assert from "node:assert/strict";
import { test } from "node:test";

import { BUDGET, pruefe } from "./pruefe-doku.mjs";

const DURCHSETZUNG = `# Durchsetzung

| ID | Prüfung | Wirkung | Was sie nicht fängt |
|---|---|---|---|
| A1 | — | nur Review | alles |
| I1 | — | nur Review | alles |

## Gestrichen

| ID | ADR |
|---|---|
`;

function intakt() {
  return new Map([
    ["AGENTS.md", "# Vertrag\n\n- **A1** Ursache vor Symptom. Beispiel-ID `**X1**` zählt nicht.\n"],
    [
      "docs/README.md",
      "# Landkarte\n\n[Ton](regeln/ton.md) [Durchsetzung](durchsetzung.md) [Backlog](offene-punkte.md) [Wissen](wissen/README.md) [ADR](adr/ADR-001-x.md)\n",
    ],
    ["docs/durchsetzung.md", DURCHSETZUNG],
    ["docs/regeln/ton.md", "# Ton\n\n- **I1** Fakten aus der Wissensbasis. Node 20.1.0 ist keine Datumsangabe.\n\n```\nBeispiel 01.02.2026 im Codeblock\n```\n"],
    ["docs/offene-punkte.md", "# Offene Punkte\n\n| ID | Offen |\n|---|---|\n| OP-1 | Etwas. |\n"],
    ["docs/wissen/README.md", "# Wissen\n\n[Widder](widder.md)\n"],
    ["docs/wissen/widder.md", "# Widder\n\nDer Widder muss handeln und zögert nie. Zeitraum 21.03. bis 19.04.\n"],
    ["docs/adr/ADR-001-x.md", "# ADR-001\n\nEntschieden am 09.12.2026.\n"],
  ]);
}

function lauf(dateien, { basis = "", extra = [] } = {}) {
  const vorhanden = new Set([...dateien.keys(), ...extra]);
  return pruefe(dateien, vorhanden, { basisDurchsetzung: basis });
}

const pruefungen = (ergebnis) => ergebnis.befunde.map((b) => b.pruefung);

test("intaktes Beispiel ist grün", () => {
  const ergebnis = lauf(intakt());
  assert.deepEqual(ergebnis.befunde, []);
  assert.deepEqual(ergebnis.nichtGelaufen, []);
});

test("fehlende Grundlage ist nicht gelaufen, nie grün", () => {
  const dateien = intakt();
  dateien.delete("AGENTS.md");
  const ergebnis = lauf(dateien);
  assert.equal(ergebnis.nichtGelaufen.length, 1);
});

test("ohne Zielzweig ist der ID-Abgleich nicht gelaufen", () => {
  const dateien = intakt();
  const ergebnis = pruefe(dateien, new Set(dateien.keys()), { basisDurchsetzung: null });
  assert.match(ergebnis.nichtGelaufen.join(), /Zielzweig/);
});

test("Budget: AGENTS.md über der Grenze", () => {
  const dateien = intakt();
  dateien.set("AGENTS.md", dateien.get("AGENTS.md") + "x".repeat(BUDGET.agents));
  assert.ok(pruefungen(lauf(dateien)).includes("Budget"));
});

test("Budget: Regelblatt über der Grenze", () => {
  const dateien = intakt();
  dateien.set("docs/regeln/ton.md", dateien.get("docs/regeln/ton.md") + "x".repeat(BUDGET.regelblatt));
  assert.ok(pruefungen(lauf(dateien)).includes("Budget"));
});

test("Budget: Lesepfad über der Grenze, obwohl jede Datei einzeln passt", () => {
  const dateien = intakt();
  dateien.set("AGENTS.md", dateien.get("AGENTS.md") + "x".repeat(BUDGET.agents - 200));
  dateien.set("docs/README.md", dateien.get("docs/README.md") + "x".repeat(BUDGET.landkarte - 400));
  dateien.set("docs/regeln/ton.md", dateien.get("docs/regeln/ton.md") + "x".repeat(BUDGET.regelblatt - 300));
  const befunde = lauf(dateien).befunde;
  assert.ok(befunde.some((b) => b.pruefung === "Budget" && /Lesepfad/.test(b.text)), JSON.stringify(befunde));
  assert.ok(!befunde.some((b) => b.pruefung === "Budget" && !/Lesepfad/.test(b.text)));
});

test("Budget: Skill über der Grenze, obwohl jede Datei klein ist", () => {
  const dateien = intakt();
  dateien.set(".claude/skills/texte/SKILL.md", "x".repeat(BUDGET.skill / 2));
  dateien.set(".claude/skills/texte/stil.md", "x".repeat(BUDGET.skill / 2 + 1));
  assert.ok(lauf(dateien).befunde.some((b) => b.pruefung === "Budget" && b.datei === ".claude/skills/texte/"));
});

test("Budget: zwei Skills zählen getrennt", () => {
  const dateien = intakt();
  dateien.set(".claude/skills/a/SKILL.md", "x".repeat(BUDGET.skill - 10));
  dateien.set(".claude/skills/b/SKILL.md", "x".repeat(BUDGET.skill - 10));
  assert.ok(!lauf(dateien).befunde.some((b) => b.pruefung === "Budget"));
});

test("Budget: ADR über der Grenze", () => {
  const dateien = intakt();
  dateien.set("docs/adr/ADR-001-x.md", "x".repeat(BUDGET.adr + 1));
  assert.ok(pruefungen(lauf(dateien)).includes("Budget"));
});

test("Landkarte: Datei unter docs/ ohne Eintrag", () => {
  const dateien = intakt();
  dateien.set("docs/regeln/neu.md", "# Neu\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Landkarte"));
});

test("Landkarte: auch Nicht-Markdown-Dateien unter docs/", () => {
  assert.ok(pruefungen(lauf(intakt(), { extra: ["docs/bild.png"] })).includes("Landkarte"));
});

test("Landkarte: Wissensdatei ohne Eintrag im Wissensindex", () => {
  const dateien = intakt();
  dateien.set("docs/wissen/stier.md", "# Stier\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Landkarte"));
});

test("Landkarte: Archiv ist ausgenommen", () => {
  const dateien = intakt();
  dateien.set("docs/archiv/alt.md", "Stand: 01.01.2026, [tot](nirgends.md)\n");
  assert.deepEqual(lauf(dateien).befunde, []);
});

test("Link: Ziel fehlt", () => {
  const dateien = intakt();
  dateien.set("AGENTS.md", dateien.get("AGENTS.md") + "\nSiehe [fehlt](docs/fehlt.md).\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Link"));
});

test("Link: externe Adressen und Anker werden nicht aufgelöst", () => {
  const dateien = intakt();
  dateien.set("AGENTS.md", dateien.get("AGENTS.md") + "\n[x](https://example.org) [y](#oben)\n");
  assert.deepEqual(lauf(dateien).befunde, []);
});

for (const [name, zeile] of [
  ["Datum", "Gilt seit 03.11.2026."],
  ["ISO-Datum", "Eingeführt 2026-11-03."],
  ["Nachtrag", "Nachtrag: Regel verschärft."],
  ["Stand", "Stand: Dezember."],
  ["Änderungsvermerk", "Zuletzt geändert von Agent B."],
  ["Zeilenbilanz", "Gekürzt um 40 Zeilen."],
]) {
  test(`Chronik: ${name} im Regelblatt`, () => {
    const dateien = intakt();
    dateien.set("docs/regeln/ton.md", dateien.get("docs/regeln/ton.md") + `\n${zeile}\n`);
    assert.ok(pruefungen(lauf(dateien)).includes("Chronik"), name);
  });
}

test("Chronik: Ausweg mit ausreichender Begründung", () => {
  const dateien = intakt();
  dateien.set("docs/regeln/ton.md", dateien.get("docs/regeln/ton.md") + "\nWidder 21.03. bis 19.04. doku-ausnahme: Zeitraum eines Zeichens, kein Änderungsdatum\n");
  assert.deepEqual(lauf(dateien).befunde, []);
});

test("Chronik: Ausweg mit zu kurzer Begründung", () => {
  const dateien = intakt();
  dateien.set("docs/regeln/ton.md", dateien.get("docs/regeln/ton.md") + "\nWidder 21.03. doku-ausnahme: Zeitraum\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Chronik"));
});

test("Backlog: zu lange Zeile, auch ohne OP-Nummer", () => {
  const dateien = intakt();
  dateien.set("docs/offene-punkte.md", dateien.get("docs/offene-punkte.md") + "x".repeat(BUDGET.backlogZeile + 1) + "\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Backlog"));
});

test("Backlog: Stand-Zeile", () => {
  const dateien = intakt();
  dateien.set("docs/offene-punkte.md", "# Offene Punkte\n\n**Stand:** alles erledigt\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Backlog"));
});

test("Backlog: doppelte ID", () => {
  const dateien = intakt();
  dateien.set("docs/offene-punkte.md", dateien.get("docs/offene-punkte.md") + "| OP-1 | Nochmal. |\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Backlog"));
});

test("Backlog: Gesamtgröße", () => {
  const dateien = intakt();
  dateien.set("docs/offene-punkte.md", "| OP-1 | x |\n".repeat(Math.ceil(BUDGET.backlog / 12) + 10));
  assert.ok(lauf(dateien).befunde.some((b) => b.pruefung === "Budget" && b.datei === "docs/offene-punkte.md"));
});

test("Regel-ID: Regel ohne Zeile in durchsetzung.md", () => {
  const dateien = intakt();
  dateien.set("AGENTS.md", dateien.get("AGENTS.md") + "- **A2** Neue Regel.\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Regel-ID"));
});

test("Regel-ID: Zeile in durchsetzung.md ohne Regel", () => {
  const dateien = intakt();
  dateien.set("docs/durchsetzung.md", DURCHSETZUNG.replace("| I1 |", "| Z9 | — | nur Review | x |\n| I1 |"));
  assert.ok(pruefungen(lauf(dateien)).includes("Regel-ID"));
});

test("Regel-ID: doppelt definiert", () => {
  const dateien = intakt();
  dateien.set("docs/regeln/ton.md", dateien.get("docs/regeln/ton.md") + "- **A1** Doppelt.\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Regel-ID"));
});

test("Regel-ID: still verschwunden gegenüber dem Zielzweig", () => {
  const dateien = intakt();
  dateien.set("docs/regeln/ton.md", "# Ton\n");
  dateien.set("docs/durchsetzung.md", DURCHSETZUNG.replace("| I1 | — | nur Review | alles |\n", ""));
  assert.ok(pruefungen(lauf(dateien, { basis: DURCHSETZUNG })).includes("Regel-ID"));
});

test("Regel-ID: ordentlich gestrichen mit ADR ist grün", () => {
  const dateien = intakt();
  dateien.set("docs/regeln/ton.md", "# Ton\n");
  dateien.set("docs/adr/ADR-001-x.md", "# ADR-001\n\nGestrichen: I1, weil die Wissensbasis das selbst regelt.\n");
  dateien.set(
    "docs/durchsetzung.md",
    DURCHSETZUNG.replace("| I1 | — | nur Review | alles |\n", "") + "| I1 | [ADR-001](adr/ADR-001-x.md) |\n",
  );
  assert.deepEqual(lauf(dateien, { basis: DURCHSETZUNG }).befunde, []);
});

test("Regel-ID: gestrichen ohne ADR", () => {
  const dateien = intakt();
  dateien.set("docs/regeln/ton.md", "# Ton\n");
  dateien.set("docs/durchsetzung.md", DURCHSETZUNG.replace("| I1 | — | nur Review | alles |\n", "") + "| I1 | weg |\n");
  assert.ok(pruefungen(lauf(dateien, { basis: DURCHSETZUNG })).includes("Regel-ID"));
});

test("Wissen: Regel-ID in der Wissensbasis", () => {
  const dateien = intakt();
  dateien.set("docs/wissen/widder.md", "# Widder\n\n- **I9** Widder-Texte immer kurz.\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Wissen"));
});

test("Wissen: Verweis auf Regeldateien in der Wissensbasis", () => {
  const dateien = intakt();
  dateien.set("docs/wissen/widder.md", "# Widder\n\nGilt zusätzlich zu AGENTS.md.\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Wissen"));
});

test("Regel-ID: gestrichen mit ADR-Link, aber das ADR nennt die ID nicht", () => {
  const dateien = intakt();
  dateien.set("docs/regeln/ton.md", "# Ton\n");
  dateien.set(
    "docs/durchsetzung.md",
    DURCHSETZUNG.replace("| I1 | — | nur Review | alles |\n", "") + "| I1 | [ADR-001](adr/ADR-001-x.md) |\n",
  );
  assert.ok(pruefungen(lauf(dateien, { basis: DURCHSETZUNG })).includes("Regel-ID"));
});

test("Regel-ID: fett gesetzte ID außerhalb von AGENTS.md und Regelblättern", () => {
  for (const pfad of ["docs/wissen/README.md", "docs/README.md", "docs/adr/ADR-001-x.md", "CLAUDE.md"]) {
    const dateien = intakt();
    dateien.set(pfad, (dateien.get(pfad) ?? "") + "\n- **Z1** Deutungen immer kurz.\n");
    assert.ok(pruefungen(lauf(dateien)).includes("Regel-ID"), pfad);
  }
});

test("Regel-ID: fetter Verweis auf eine bestehende Regel im Regelblatt", () => {
  const dateien = intakt();
  dateien.set("docs/regeln/ton.md", dateien.get("docs/regeln/ton.md") + "Siehe auch **A1**.\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Regel-ID"));
});

test("Budget: CLAUDE.md über der Grenze", () => {
  const dateien = intakt();
  dateien.set("CLAUDE.md", "x".repeat(BUDGET.claude + 1));
  assert.ok(pruefungen(lauf(dateien)).includes("Budget"));
});

test("Codezaun: offener Zaun versteckt nichts", () => {
  const dateien = intakt();
  dateien.set("docs/regeln/ton.md", dateien.get("docs/regeln/ton.md") + "\n```\nStand: 09.12.2026\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Codezaun"));
});

for (const [name, zeile] of [
  ["ausgeschriebenes Datum", "Seit 3. November 2026 gilt das."],
  ["abgekürzter Monat", "Gilt ab Dez. 2026."],
  ["Stand mit Datum", "Stand vom 3.11.2026."],
  ["Monat mit Jahr", "Gilt ab Dezember 2026."],
  ["Monat/Jahr", "Eingeführt 12/2026."],
  ["Stand ohne Doppelpunkt", "Aktueller Stand Dezember: neu."],
]) {
  test(`Chronik: ${name}`, () => {
    const dateien = intakt();
    dateien.set("docs/regeln/ton.md", dateien.get("docs/regeln/ton.md") + `\n${zeile}\n`);
    assert.ok(pruefungen(lauf(dateien)).includes("Chronik"), name);
  });
}

test("Chronik: Abschnittsnummer ist kein Datum", () => {
  const dateien = intakt();
  dateien.set("docs/regeln/ton.md", dateien.get("docs/regeln/ton.md") + "\nSiehe Abschnitt 3.2. im ADR.\n");
  assert.deepEqual(lauf(dateien).befunde, []);
});

test("Chronik: Ausweg mit Füllzeichen statt Begründung", () => {
  const dateien = intakt();
  dateien.set("docs/regeln/ton.md", dateien.get("docs/regeln/ton.md") + "\nStand: 09.12. doku-ausnahme: xxxxxxxxxxxxxxxxxxxxxxx\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Chronik"));
});

test("Link: tote Referenz-Schreibweise", () => {
  const dateien = intakt();
  dateien.set("AGENTS.md", dateien.get("AGENTS.md") + "\n[tot][x]\n\n[x]: docs/gibtsnicht.md\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Link"));
});

test("Link: kodierte Leerzeichen werden aufgelöst", () => {
  const dateien = intakt();
  dateien.set("docs/wissen/README.md", "# Wissen\n\n[Widder](widder.md) [Karte](mit%20leer.md)\n");
  dateien.set("docs/wissen/mit leer.md", "# Karte\n");
  assert.deepEqual(lauf(dateien).befunde, []);
});

test("Backlog: Erzähltext nach der Tabelle", () => {
  const dateien = intakt();
  dateien.set("docs/offene-punkte.md", dateien.get("docs/offene-punkte.md") + "\nAktueller Überblick: viel erledigt.\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Backlog"));
});

test("Wissen: Verweis auf ein Regelblatt nur über seinen Namen", () => {
  const dateien = intakt();
  dateien.set("docs/wissen/widder.md", "# Widder\n\nWiddertexte positiv schreiben, siehe ton.\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Wissen"));
});

for (const zeile of [
  "Barrierefreiheit nach WCAG 2.1.",
  "Einwilligung nach TCF 2.2.",
  "Schutz nach dem Stand der Technik.",
  "Der Widder beginnt am 21. März.",
  "Widder: 21.3. bis 20.4.",
]) {
  test(`Chronik: kein Fehlalarm bei „${zeile}"`, () => {
    const dateien = intakt();
    dateien.set("docs/regeln/ton.md", dateien.get("docs/regeln/ton.md") + `\n${zeile}\n`);
    assert.deepEqual(lauf(dateien).befunde, []);
  });
}

test("Chronik: Ausweg-Marker in Backticks gilt nicht", () => {
  const dateien = intakt();
  dateien.set("docs/regeln/ton.md", dateien.get("docs/regeln/ton.md") + "\nStand: 3.11.2026, Ausweg `doku-ausnahme:` steht in der Tabelle hier\n");
  assert.ok(pruefungen(lauf(dateien)).includes("Chronik"));
});

test("Regel-ID: andere Fettschreibweisen gelten auch", () => {
  for (const zeile of ["- **A9:** Neue Regel.", "- __A9__ Neue Regel."]) {
    const dateien = intakt();
    dateien.set("AGENTS.md", dateien.get("AGENTS.md") + `${zeile}\n`);
    assert.ok(pruefungen(lauf(dateien)).includes("Regel-ID"), zeile);
  }
});

test("Link: Beispiel in Backticks ist kein Link", () => {
  const dateien = intakt();
  dateien.set("AGENTS.md", dateien.get("AGENTS.md") + "\nBeispiel `[label](pfad.md)` fuer die Schreibweise.\n");
  assert.deepEqual(lauf(dateien).befunde, []);
});
