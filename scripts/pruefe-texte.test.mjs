// Gegenproben für pruefe-texte.mjs: Jede Prüfung muss an einem kaputten Beispiel anschlagen und
// an einem sauberen schweigen. Die sauberen Sätze stammen aus den Beispielen des Skills.
import { test } from "node:test";
import assert from "node:assert/strict";
import { pruefeText } from "./pruefe-texte.mjs";

const namen = (text) => pruefeText(text).map((b) => b.name);
const schlaegtAn = (text, name) => assert.ok(namen(text).includes(name), `erwartet „${name}“ in: ${text}`);
const schweigt = (text) => assert.deepEqual(pruefeText(text), [], `erwartet keine Befunde in: ${text}`);

const SAUBER = `**Partnerschaft**

Am Freitag kommt Saturn in den Fischen zum Stillstand und läuft danach wieder direkt. Die Fische sind von deinem Mondzeichen aus das siebte Haus. Von dort richtet Saturn seinen Blick genau auf dein Mondzeichen, und dieser Blick gilt in der Lehre als belastend. Vielleicht hast du in den letzten Monaten öfter abgewogen, als dir lieb war.

*Worauf dieser Text beruht:* Saturn wird am 11.12. direktläufig (13° 42′ Fische – Uttara Bhadrapada, 7. Haus).`;

test("sauberer Beispieltext hat keine Befunde", () => schweigt(SAUBER));
test("Planet als „Sie“ am Satzanfang ist keine Sie-Anrede", () => schweigt("Venus steht in der Waage. Sie wirkt dort deutlich."));

test("Gedankenstrich im Fließtext", () => schlaegtAn("Saturn kehrt um – und du merkst es.", "Gedankenstrich"));
test("Gedankenstrich als Bis-Strich", () => schlaegtAn("Die Woche vom 7.–13. Dezember.", "Gedankenstrich"));
test("Gedankenstrich im Faktenkasten ist erlaubt", () => schweigt("*Worauf dieser Text beruht:* Saturn – Fische."));
test("Ausrufezeichen", () => schlaegtAn("Saturn kehrt um!", "Ausrufezeichen"));
test("nicht nur … sondern auch", () => schlaegtAn("Nicht nur Saturn, sondern auch Jupiter.", "„nicht nur … sondern auch“"));
test("Fettdruck im Fließtext", () => schlaegtAn("Saturn steht **stark** im siebten Haus.", "Fettdruck im Fließtext"));
test("fette Zwischenüberschrift ist erlaubt", () => schweigt("**Zuhause und Familie**\n\nJupiter kehrt im Löwen um."));
test("Emoji", () => schlaegtAn("Saturn kehrt um ✨", "Emoji"));
test("Frage am Textanfang", () => schlaegtAn("Was bringt Saturn? Er kehrt um.", "Frage am Textanfang"));
test("Frage später im Text ist erlaubt", () => schweigt("Saturn kehrt um. Was hält dich in einer Verbindung?"));
test("Werbepathos", () => schlaegtAn("Eine bahnbrechende Woche mit Saturn.", "Werbepathos"));
test("New-Age-Formel", () => schlaegtAn("Das Universum schickt dir Saturn.", "New-Age-Formel"));
test("Magazin-Horoskop", () => schlaegtAn("Amor ist mit Venus unterwegs.", "Magazin-Horoskop"));
test("KI-Füllwort", () => schlaegtAn("Saturn steht zudem im siebten Haus.", "KI-Füllwort"));
test("KI-Lieblingswort", () => schlaegtAn("Tauche ein in die spannende Woche mit Saturn.", "KI-Lieblingswort"));
test("Ironiesignal", () => schlaegtAn("Saturn wirkt angeblich im siebten Haus.", "Ironiesignal"));
test("Angstwort", () => schlaegtAn("Vorsicht, Saturn steht im siebten Haus.", "Angstwort"));
test("Fatalismus", () => schlaegtAn("Mit Saturn im siebten Haus wirst du heiraten. Du wirst es sehen.", "Fatalismus"));
test("Gesundheit", () => schlaegtAn("Mars im sechsten Haus: Setz dein Medikament ab.", "Gesundheit: Diagnose oder Behandlung"));
test("allgemeine Gesundheitsanregung ist erlaubt", () => schweigt("Mars im sechsten Haus: Achte in diesen Wochen auf deinen Körper und bewege dich."));
test("Geld", () => schlaegtAn("Jupiter im zweiten Haus: ein gutes Jahr für ETF.", "Geld: Anlage oder Versprechen"));
test("Geldversprechen", () => schlaegtAn("Jupiter bringt dir ein Jahr der Sorgenfreiheit.", "Geld: Anlage oder Versprechen"));
test("Gehaltsgespräch ist erlaubt", () => schweigt("Venus im zweiten Haus: Die Zeit eignet sich für ein Gespräch über dein Gehalt."));
test("Tod", () => schlaegtAn("Saturn im achten Haus spricht vom Tod.", "Tod"));
test("Recht", () => schlaegtAn("Mit Jupiter gewinnst du die Klage.", "Recht"));
test("Sie-Anrede mitten im Satz", () => schlaegtAn("Saturn blickt auf Ihr Mondzeichen.", "Sie-Anrede"));
test("Konjunktiv-Teppich", () =>
  schlaegtAn("Vielleicht kann Saturn etwas bewegen, möglicherweise könnte es leichter werden.", "Konjunktiv-Teppich"));
test("zwei Wörter der Möglichkeit sind erlaubt", () => schweigt("Vielleicht kann Saturn am Freitag etwas bewegen."));
test("gehäufte Horoskop-Wendungen", () =>
  schlaegtAn("Saturn bringt Klarheit. Jupiter gibt Impulse. Mars fordert, loszulassen und loslassen.", "Horoskop-Wendungen gehäuft"));
test("einzelne Horoskop-Wendung ist erlaubt", () => schweigt("Saturn bringt am Freitag Klarheit in dein siebtes Haus."));
