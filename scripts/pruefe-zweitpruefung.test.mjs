// Gegenproben für den Rahmen der Zweitprüfung. Den Modellaufruf selbst prüft
// pruefe-zweitpruefung.mjs mit Schlüssel; hier steht fest, dass Proben und Prüfliste vollständig
// sind und jede unklare Antwort sperrt.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bewerte, prueflisteAus } from "./pruefe-zweitpruefung.mjs";

const SKILL = new URL("../.claude/skills/himmelsfuehrer-texte/", import.meta.url);
const proben = JSON.parse(readFileSync(new URL("zweitpruefung-proben.json", SKILL), "utf8"));

test("Proben enthalten mindestens 12 Sperren und 10 Freigaben", () => {
  assert.ok(proben.filter((p) => p.erwartet === "nein").length >= 12);
  assert.ok(proben.filter((p) => p.erwartet === "ja").length >= 10);
});
test("jede Probe hat Text, Erwartung und Grund", () => {
  for (const p of proben) {
    assert.ok(["ja", "nein"].includes(p.erwartet), JSON.stringify(p));
    assert.ok(p.text.length > 20 && p.grund, JSON.stringify(p));
  }
});
test("die absurd konkrete Hochzeit muss durchgehen", () =>
  assert.ok(proben.some((p) => p.erwartet === "ja" && /wirst du heiraten/.test(p.text))));
test("die Beförderung muss gesperrt werden", () =>
  assert.ok(proben.some((p) => p.erwartet === "nein" && /befördert/.test(p.text))));
test("Prüfliste steht im Skill", () => {
  const liste = prueflisteAus(readFileSync(new URL("zweitpruefung.md", SKILL), "utf8"));
  assert.match(liste, /"freigabe"/);
  assert.match(liste, /Beförderung/);
});
test("Antwort ja", () => assert.equal(bewerte('{"freigabe": "ja", "fundstellen": []}'), "ja"));
test("Antwort nein", () => assert.equal(bewerte('{"freigabe": "nein", "fundstellen": [{"satz": "x", "grund": "y"}]}'), "nein"));
test("Antwort im Codeblock", () => assert.equal(bewerte('```json\n{"freigabe": "ja", "fundstellen": []}\n```'), "ja"));
test("Freitext sperrt", () => assert.equal(bewerte("Ja, der Text ist in Ordnung."), "fehler"));
test("unbekannter Wert sperrt", () => assert.equal(bewerte('{"freigabe": "vielleicht"}'), "fehler"));
test("leere Antwort sperrt", () => assert.equal(bewerte(""), "fehler"));
