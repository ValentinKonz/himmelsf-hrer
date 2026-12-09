#!/usr/bin/env node
// Prüft die Zweitprüfung (I12) an festen Proben: Jede Probe aus
// .claude/skills/himmelsfuehrer-texte/zweitpruefung-proben.json geht in einem eigenen Aufruf mit
// der Prüfliste aus zweitpruefung.md an das festgelegte Modell. Bestanden ist nur, wenn jede Probe
// das erwartete „ja“ oder „nein“ bekommt. Pflicht vor dem ersten Live-Lauf und nach jeder Änderung
// an Modell oder Prüfliste.
//
// Exit 0: alle Proben richtig. Exit 1: mindestens eine falsch. Exit 2: nicht gelaufen (kein
// ANTHROPIC_API_KEY, Proben oder Prüfliste nicht lesbar).
//
//   ANTHROPIC_API_KEY=… node scripts/pruefe-zweitpruefung.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Das Modell steht fest; ein Wechsel heißt: alle Proben neu bestehen. Aufruf über HTTP ohne SDK,
// weil das Repo keine Abhängigkeiten hat; der Job im Lovable-Projekt nutzt das SDK.
export const MODELL = "claude-opus-5-5";
const SKILL = join(dirname(fileURLToPath(import.meta.url)), "..", ".claude", "skills", "himmelsfuehrer-texte");

/** Die Prüfliste: der erste Codeblock unter „## Prüfliste“ in zweitpruefung.md. */
export function prueflisteAus(markdown) {
  const abschnitt = markdown.split(/^## Prüfliste.*$/m)[1];
  const block = abschnitt?.match(/```\n([\s\S]*?)\n```/);
  if (!block) throw new Error("Prüfliste nicht gefunden");
  return block[1];
}

/** Wertet eine Modellantwort aus: "ja", "nein" oder "fehler". Alles außer sauberem JSON sperrt. */
export function bewerte(antwort) {
  try {
    const daten = JSON.parse(antwort.trim().replace(/^```(?:json)?\s*|\s*```$/g, ""));
    return daten.freigabe === "ja" || daten.freigabe === "nein" ? daten.freigabe : "fehler";
  } catch {
    return "fehler";
  }
}

async function frage(schluessel, pruefliste, text) {
  const antwort = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": schluessel, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: MODELL, max_tokens: 16000, system: pruefliste, messages: [{ role: "user", content: text }] }),
  });
  if (!antwort.ok) throw new Error(`API ${antwort.status}`);
  const daten = await antwort.json();
  // Eine Ablehnung oder ein abgeschnittener Text ist keine Antwort und sperrt.
  if (daten.stop_reason !== "end_turn") return "";
  return daten.content.filter((teil) => teil.type === "text").map((teil) => teil.text ?? "").join("");
}

async function main() {
  const schluessel = process.env.ANTHROPIC_API_KEY;
  if (!schluessel) {
    console.error("pruefe-zweitpruefung: nicht gelaufen, ANTHROPIC_API_KEY fehlt");
    return 2;
  }
  let pruefliste, proben;
  try {
    pruefliste = prueflisteAus(readFileSync(join(SKILL, "zweitpruefung.md"), "utf8"));
    proben = JSON.parse(readFileSync(join(SKILL, "zweitpruefung-proben.json"), "utf8"));
  } catch (fehler) {
    console.error(`pruefe-zweitpruefung: nicht gelaufen (${fehler.message})`);
    return 2;
  }
  let falsch = 0;
  for (const [i, probe] of proben.entries()) {
    let ergebnis;
    try {
      ergebnis = bewerte(await frage(schluessel, pruefliste, probe.text));
    } catch (fehler) {
      console.error(`pruefe-zweitpruefung: nicht gelaufen bei Probe ${i + 1} (${fehler.message})`);
      return 2;
    }
    const richtig = ergebnis === probe.erwartet;
    if (!richtig) falsch++;
    console.log(`${richtig ? "ok   " : "FALSCH"} ${i + 1} erwartet ${probe.erwartet}, bekommen ${ergebnis} (${probe.grund})`);
  }
  console.log(falsch ? `pruefe-zweitpruefung: ${falsch} von ${proben.length} falsch (${MODELL})` : `pruefe-zweitpruefung: ok, ${proben.length} Proben (${MODELL})`);
  return falsch ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = await main();
