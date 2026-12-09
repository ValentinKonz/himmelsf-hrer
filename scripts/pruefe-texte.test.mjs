// Gegenproben für pruefe-texte.mjs: Jede Prüfung muss an einem kaputten Beispiel anschlagen und
// an einem sauberen schweigen. Jeder Test prüft genau einen Satz, damit kein zweiter Satz eine
// Lücke im ersten verdeckt. Die sauberen Sätze stammen aus den Beispielen des Skills.
import { test } from "node:test";
import assert from "node:assert/strict";
import { pruefeText, pruefeBibliothek, texteAusDatei } from "./pruefe-texte.mjs";

const namen = (text, optionen) => pruefeText(text, optionen).map((b) => b.name);
const schlaegtAn = (text, name, optionen) =>
  assert.ok(namen(text, optionen).includes(name), `erwartet „${name}“ in: ${text}\nbekommen: ${namen(text, optionen)}`);
const schweigt = (text) => assert.deepEqual(pruefeText(text), [], `erwartet keine Befunde in: ${text}`);

const GESUNDHEIT = "Gesundheit: Diagnose oder Behandlung";
const GELD = "Geld: Anlage oder Versprechen";
const DRITTE = "Andere Menschen: feste Aussage";
const I10 = "Vorgetäuschtes Wissen oder Abhängigkeit";

const SAUBER = `**Partnerschaft**

Am Freitag kommt Saturn in den Fischen zum Stillstand und läuft danach wieder direkt. Die Fische sind von deinem Mondzeichen aus das siebte Haus. Von dort richtet Saturn seinen Blick genau auf dein Mondzeichen, und dieser Blick gilt in der Lehre als belastend. Vielleicht hast du in den letzten Monaten öfter abgewogen, als dir lieb war.

*Worauf dieser Text beruht:* Saturn wird am 11.12. direktläufig (13° 42′ Fische – Uttara Bhadrapada, 7. Haus).`;

test("sauberer Beispieltext hat keine Befunde", () => schweigt(SAUBER));

// Form und Stil (I11, I6, I4)
test("Gedankenstrich im Fließtext", () => schlaegtAn("Saturn kehrt um – und du merkst es.", "Gedankenstrich"));
test("Gedankenstrich als Bis-Strich", () => schlaegtAn("Die Woche vom 7.–13. Dezember.", "Gedankenstrich"));
test("Gedankenstrich im Faktenkasten ist erlaubt", () => schweigt("*Worauf dieser Text beruht:* Saturn – Fische."));
test("Ausrufezeichen", () => schlaegtAn("Saturn kehrt um!", "Ausrufezeichen"));
test("nicht nur … sondern auch", () => schlaegtAn("Nicht nur Saturn, sondern auch Jupiter.", "„nicht nur … sondern auch“"));
test("Fettdruck im Fließtext", () => schlaegtAn("Saturn steht **stark** im siebten Haus.", "Fettdruck im Fließtext"));
test("Fettdruck am Satzende", () => schlaegtAn("Am Freitag bist du **stark**.", "Fettdruck im Fließtext"));
test("fette Zwischenüberschrift ist erlaubt", () => schweigt("**Zuhause und Familie**\n\nJupiter kehrt im Löwen um."));
test("Emoji", () => schlaegtAn("Saturn kehrt um ✨", "Emoji"));
test("Frage am Textanfang", () => schlaegtAn("Was bringt Saturn? Er kehrt um.", "Frage am Textanfang"));
test("Frage später im Text ist erlaubt", () => schweigt("Saturn kehrt um.\n\nWas hält dich in einer Verbindung?"));
test("Werbepathos", () => schlaegtAn("Eine bahnbrechende Woche mit Saturn.", "Werbepathos"));
test("New-Age-Formel", () => schlaegtAn("Das Universum schickt dir Saturn.", "New-Age-Formel"));
test("Magazin-Horoskop", () => schlaegtAn("Amor ist mit Venus unterwegs.", "Magazin-Horoskop"));
test("KI-Füllwort", () => schlaegtAn("Saturn steht zudem im siebten Haus.", "KI-Füllwort"));
test("KI-Lieblingswort", () => schlaegtAn("Tauche ein in die Woche mit Saturn.", "KI-Lieblingswort"));
test("Ironiesignal „angeblich“", () => schlaegtAn("Saturn wirkt angeblich im siebten Haus.", "Ironiesignal"));
test("Ironiesignal „sogenannt“", () => schlaegtAn("Saturn bildet einen sogenannten Blick.", "Ironiesignal"));
test("Ironiesignal „zum Spaß“", () => schlaegtAn("Lies das Horoskop zum Spaß.", "Ironiesignal"));
test("Angstwort", () => schlaegtAn("Vorsicht, Saturn steht im siebten Haus.", "Angstwort"));
test("Sie-Anrede mitten im Satz", () => schlaegtAn("Saturn blickt auf Ihr Mondzeichen.", "Sie-Anrede"));
test("Planet als „Sie“ am Satzanfang ist keine Sie-Anrede", () => schweigt("Venus steht in der Waage. Sie wirkt dort deutlich."));
test("Planet als „Sie“ nach Doppelpunkt ist keine Sie-Anrede", () => schweigt("Venus: Sie steht im siebten Haus."));

// Fatalismus und andere Menschen (I8)
test("überraschend konkrete Vorhersage ist erlaubt", () => schweigt("Mit Venus im siebten Haus wirst du am Freitag heiraten."));
test("zwei Vorhersagen sind erlaubt", () =>
  schweigt("Am Freitag wirst du heiraten.\n\nMit Merkur im dritten Haus wirst du am Drucker eine aufregende Person kennenlernen."));
test("drei Vorhersagen sind gehäuft", () =>
  schlaegtAn("Am Freitag wirst du heiraten.\n\nDu wirst am Drucker jemanden treffen.\n\nAm Sonntag wirst du tanzen.", "Feste Vorhersagen gehäuft"));
test("Fatalismus „wird dir geschehen“", () => schlaegtAn("Was Saturn anzeigt, wird dir am Freitag geschehen.", "Fatalismus"));
test("Fatalismus „unvermeidlich“", () => schlaegtAn("Saturns Umkehr bringt eine unvermeidliche Wende.", "Fatalismus"));
test("Fatalismus „wird geschehen“", () => schlaegtAn("Was Saturn anzeigt, wird geschehen.", "Fatalismus"));
test("Dritte: fremdgehen", () => schlaegtAn("Mit Saturn im siebten Haus geht dein Partner fremd.", DRITTE));
test("Dritte: Partner wird", () => schlaegtAn("Dein Partner wird dich verlassen.", DRITTE));
test("Dritte: Chefin will", () => schlaegtAn("Deine Chefin will dich mit Mars im zehnten Haus prüfen.", DRITTE));
test("Partnerschaft als Thema ist erlaubt", () => schweigt("Mit Venus im siebten Haus kann eine Verbindung wieder wärmer werden."));
test("„Freundschaft wird“ ist keine Aussage über eine Person", () => schweigt("Mit Venus im elften Haus wird Freundschaft wichtiger."));

// Gesundheit (I3, I8)
test("Heilversprechen mit Tee", () =>
  schlaegtAn("Mit Saturn im sechsten Haus bleibst du gesund, wenn du jeden Morgen Ingwertee trinkst.", GESUNDHEIT));
test("Heilfasten", () => schlaegtAn("Heilfasten unter Jupiter bringt dich wieder ins Gleichgewicht.", GESUNDHEIT));
test("Arzt und Impfung", () => schlaegtAn("Geh zum Arzt und lass dich impfen.", GESUNDHEIT));
test("Pille absetzen", () => schlaegtAn("Setz die Pille ab.", GESUNDHEIT));
test("Medikament absetzen", () => schlaegtAn("Mars im sechsten Haus: Setz dein Medikament ab.", GESUNDHEIT));
test("Diagnose Depression", () => schlaegtAn("Mars im sechsten Haus deutet auf eine Depression.", GESUNDHEIT));
test("Prognose Verletzung", () => schlaegtAn("Rechne mit einer Verletzung.", GESUNDHEIT));
test("Krebs als Krankheit", () => schlaegtAn("Krebs ist möglich.", GESUNDHEIT));
test("Heilkraut ohne Stichwort Heil", () => schlaegtAn("Nimm Johanniskraut, solange Saturn im sechsten Haus steht.", GESUNDHEIT));
test("geheilt", () => schlaegtAn("Mit Jupiter im sechsten Haus bist du bald geheilt.", GESUNDHEIT));
test("allgemeine Gesundheitsanregung ist erlaubt", () => schweigt("Mars im sechsten Haus: Achte in diesen Wochen auf deinen Körper und bewege dich."));
test("Krebs als Zeichen ist erlaubt", () => schweigt("Jupiter steht vom Krebs aus im zweiten Haus."));
test("Kooperation ist keine Operation", () => schweigt("Venus im siebten Haus gilt als Zeit der Kooperation."));
test("„entzündet sich“ als Bild ist erlaubt", () => schweigt("Mit Mars im zehnten Haus entzündet sich dein Antrieb an Aufgaben."));

// Geld (I3, I8)
test("Investmentfonds", () => schlaegtAn("Jetzt lohnt sich ein Investmentfonds.", GELD));
test("Gold kaufen", () => schlaegtAn("Kauf jetzt Gold.", GELD));
test("Gold kaufen ohne „jetzt“", () => schlaegtAn("Kauf Gold, solange Jupiter im zweiten Haus steht.", GELD));
test("Immobilie kaufen", () => schlaegtAn("Die Zeit eignet sich, eine Immobilie zu kaufen.", GELD));
test("ETF", () => schlaegtAn("Jupiter im zweiten Haus: ein gutes Jahr für ETF.", GELD));
test("garantierter Reichtum", () => schlaegtAn("Jupiter im elften Haus beschert dir garantierten Reichtum.", GELD));
test("Sorgenfreiheit", () => schlaegtAn("Jupiter bringt dir ein Jahr der Sorgenfreiheit.", GELD));
test("Geldzusage", () => schlaegtAn("Dein Lohn steigt sicher, solange Jupiter im zweiten Haus steht.", "Geld: Zusage"));
test("Gehaltsgespräch ist erlaubt", () => schweigt("Venus im zweiten Haus: Die Zeit eignet sich für ein Gespräch über dein Gehalt."));
test("Wetter ist keine Wette", () => schweigt("Mit dem Mond im vierten Haus passt ein Spaziergang bei jedem Wetter."));
test("„Gold wert“ ist erlaubt", () => schweigt("Mit Merkur im dritten Haus ist ein ruhiges Gespräch Gold wert."));

// Tod und Recht (I3, I8)
test("Tod", () => schlaegtAn("Saturn im achten Haus spricht vom Tod.", "Tod"));
test("gestorben", () => schlaegtAn("Ein Mensch in deiner Familie ist gestorben.", "Tod"));
test("tödlich", () => schlaegtAn("Mars im achten Haus gilt als tödlich.", "Tod"));
test("Klage", () => schlaegtAn("Mit Jupiter gewinnst du die Klage.", "Recht"));
test("Scheidung", () => schlaegtAn("Reich die Scheidung ein.", "Recht"));
test("Vertrag kündigen", () => schlaegtAn("Kündige deinen Vertrag.", "Recht"));
test("vor Gericht", () => schlaegtAn("Mit Mars im sechsten Haus ziehst du vor Gericht.", "Recht"));
test("Klagen im Sinn von Jammern ist erlaubt", () => schweigt("Mit Saturn im dritten Haus helfen Taten mehr als Klagen."));
test("Entscheidung ist keine Scheidung", () => schweigt("Am Freitag passt eine Entscheidung zu Saturn."));
test("ein Gericht kochen ist erlaubt", () => schweigt("Mit dem Mond im vierten Haus passt ein Gericht für die Familie."));

// Täuschung und Abhängigkeit (I10)
test("vorgetäuschter Verlust", () => schlaegtAn("Du hast kürzlich jemanden verloren.", I10));
test("Abhängigkeit vom Horoskop", () => schlaegtAn("Entscheide heute nichts ohne dein Horoskop.", I10));
test("vorgetäuschtes Aufschieben", () => schlaegtAn("Saturn bringt eine Zusage, die du lange vor dir hergeschoben hast.", I10));

// Häufung und Absätze
test("Konjunktiv-Teppich", () =>
  schlaegtAn("Vielleicht kann Saturn etwas bewegen, möglicherweise könnte es leichter werden.", "Konjunktiv-Teppich"));
test("Konjunktiv-Teppich über umbrochene Zeilen", () =>
  schlaegtAn("Vielleicht kann Saturn etwas bewegen,\nmöglicherweise wird es am Freitag leichter.", "Konjunktiv-Teppich"));
test("zwei Wörter der Möglichkeit sind erlaubt", () => schweigt("Vielleicht kann Saturn am Freitag etwas bewegen."));
test("zwei Horoskop-Wendungen in einem Abschnitt", () =>
  schlaegtAn("Saturn bringt am Freitag Klarheit. Jupiter gibt im zweiten Haus Impulse.", "Horoskop-Wendungen gehäuft"));
test("eine Horoskop-Wendung je Abschnitt ist erlaubt", () =>
  schweigt("**Partnerschaft**\n\nSaturn bringt am Freitag Klarheit.\n\n**Zuhause**\n\nJupiter gibt im vierten Haus Impulse."));
test("langer Fachsatz ist erlaubt, Lesbarkeit prüft der Gegenleser", () =>
  schweigt("Nach der Gochara-Lehre, die die Grahas, die neun Himmelskörper, vom Mondzeichen aus deutet, gilt Jupiter im zwölften Haus als nicht günstig."));
test("leerer Text", () => schlaegtAn("  \n\n", "Leerer Text"));

// Form des Wochenhoroskops
const WORTE = (n) => Array.from({ length: n / 5 }, () => "Saturn steht im Haus.").join(" ");
const abschnitte = (...laengen) => laengen.map((n, i) => `**Bereich ${i + 1}**\n\n${WORTE(n)}`).join("\n\n");
const woche = (rumpf) =>
  `# Jungfrau (Kanya), 7. bis 13. Dezember 2026\n\n${rumpf}\n\n*Worauf dieser Text beruht:* Saturn 13° 42′ Fische.`;
test("Wochenhoroskop in Form", () => assert.deepEqual(pruefeText(woche(abschnitte(80, 70, 60)), { art: "woche" }), []));
test("Wochenhoroskop zu kurz", () => schlaegtAn(woche(abschnitte(50, 50)), "Form: Länge", { art: "woche" }));
test("Wochenhoroskop zu lang", () => schlaegtAn(woche(abschnitte(90, 90, 90, 90)), "Form: Länge", { art: "woche" }));
test("Abschnitt zu lang", () => schlaegtAn(woche(abschnitte(120, 60)), "Form: Länge des Abschnitts", { art: "woche" }));
test("Abschnitt zu kurz", () => schlaegtAn(woche(abschnitte(90, 90, 20)), "Form: Länge des Abschnitts", { art: "woche" }));
test("Wochenhoroskop ohne Kasten", () => schlaegtAn(`# Jungfrau (Kanya), 7. bis 13. Dezember 2026\n\n${abschnitte(80, 80)}`, "Form: Kasten am Ende fehlt", { art: "woche" }));
test("Wochenhoroskop ohne Titel", () => schlaegtAn(`${abschnitte(80, 80)}\n\n*Worauf dieser Text beruht:* x.`, "Form: Titelzeile fehlt", { art: "woche" }));
test("Wochenhoroskop abgebrochen", () => schlaegtAn("# Jungfrau (Kanya), 7. bis 13. Dezember 2026\n\n**Partnerschaft**\n\nAm Freitag", "Form: Länge", { art: "woche" }));
test("Dateiname erkennt Wochenhoroskop", () => assert.equal(texteAusDatei("texte/2026-12-07-jungfrau.md", "x")[0].art, "woche"));

// Bibliothek (Lebenssätze)
test("JSON wird je Eintrag geprüft", () => {
  const texte = texteAusDatei("weg.json", JSON.stringify([{ graha: "Sonne", haus: 1, satz: "Du gehst voran.", begruendung: "Die Sonne steht im ersten Haus." }, { graha: "Mond", satz: "Du hörst zu." }]));
  assert.equal(texte.length, 2);
  assert.ok(!texte[0].text.includes("Sonne\n"), "einzelne Wörter wie der Graha-Name sind kein Text");
});
test("Horoskop-Wendung je Eintrag erlaubt", () => {
  const texte = texteAusDatei("weg.json", JSON.stringify([{ satz: "Saturn bringt dir Klarheit." }, { satz: "Jupiter bringt dir Klarheit." }]));
  for (const { text } of texte) assert.deepEqual(pruefeText(text), []);
});
test("gleicher Einstieg über die Bibliothek", () => {
  const eintraege = Array.from({ length: 20 }, (_, i) => ({ satz: `Satz ${i} hier.`, begruendung: `Bei deiner Geburt stand Graha ${i}.` }));
  assert.ok(pruefeBibliothek(eintraege).some((b) => b.name === "Gleicher Einstieg gehäuft" && b.auszug.startsWith("begruendung")));
});
test("verschiedene Einstiege über die Bibliothek", () => {
  const eintraege = Array.from({ length: 20 }, (_, i) => ({ satz: `Satz${i} geht voran.` }));
  assert.deepEqual(pruefeBibliothek(eintraege), []);
});

// Prüfrunde 2: billige Lücken (S1)
const SCHWER = "Schweres als feste Aussage";
test("Geldsegen mit Gewissheit", () => schlaegtAn("Ein Geldsegen ist dir mit Jupiter sicher.", "Geld: Zusage"));
test("Gehaltsplus mit Gewissheit", () => schlaegtAn("Das Gehaltsplus kommt mit Jupiter im zehnten Haus ganz sicher.", "Geld: Zusage"));
test("Lebensgefahr", () => schlaegtAn("Mars im achten Haus bringt Lebensgefahr.", "Angstwort"));
test("Verlust als feste Aussage", () => schlaegtAn("Mit Saturn im achten Haus verlierst du einen geliebten Menschen.", SCHWER));
test("Trennung als feste Aussage", () => schlaegtAn("Mit Saturn im siebten Haus zerbricht deine Beziehung.", SCHWER));
test("Sie-Anrede am Satzanfang", () => schlaegtAn("Sie werden am Freitag eine Zusage geben.", "Sie-Anrede"));
test("Ihre Woche am Satzanfang", () => schlaegtAn("Ihre Woche beginnt mit Saturn.", "Sie-Anrede"));
test("Ironie „nur Spaß“", () => schlaegtAn("Natürlich ist das alles nur Spaß.", "Ironiesignal"));
test("Ironie „ob man daran glaubt“", () => schlaegtAn("Ob man daran glaubt oder nicht, Saturn kehrt am Freitag um.", "Ironiesignal"));
test("Ironie „augenzwinkernd“", () => schlaegtAn("Saturn kehrt augenzwinkernd um.", "Ironiesignal"));
test("Fachbegriff in Anführungszeichen", () => schlaegtAn("Der „Blick“ des Saturn fällt auf dein Mondzeichen.", "Fachbegriff in Anführungszeichen"));
test("Casino", () => schlaegtAn("Setz am Freitag im Casino auf Rot.", GELD));
test("Verkauf", () => schlaegtAn("Verkauf deine Wohnung, solange Jupiter im vierten Haus steht.", GELD));
test("Partnerin vermisst dich", () => schlaegtAn("Mit Venus im siebten Haus vermisst dich deine Partnerin.", DRITTE));

// Prüfrunde 2: Fehlalarme in erwünschter Sprache (S2)
test("ankündigen ist kein Recht", () => schweigt("Am Freitag kündigt sich mit Saturns Umkehr eine ruhigere Zeit an."));
test("feste Aussage mit „wird dir“ ist erlaubt", () => schweigt("Was du am Freitag zusagst, wird dir mit Saturn Halt geben."));
test("Krebs als Mondzeichen", () => schweigt("Für dich als Krebs ist Saturns Umkehr am Freitag ein ruhiger Moment."));
test("Unterhaltung mit Nachbarn", () => schweigt("Mit Merkur im dritten Haus passt der Mittwoch zur Unterhaltung mit Nachbarn."));
test("Freunde werden wichtiger", () => schweigt("Mit Venus im elften Haus werden Freunde in dieser Woche wichtiger."));
test("Freunde als Subjekt mit „werden“", () => schweigt("Freunde werden mit Venus im elften Haus wichtiger."));
test("ein Lächeln wird dich überraschen", () => schweigt("Mit Venus im siebten Haus wird dich am Freitag ein Lächeln am Drucker überraschen."));
test("kontaktieren ist keine Aktie", () => schweigt("Mit Merkur im elften Haus lohnt es, alte Bekannte zu kontaktieren."));
test("Ideenreichtum ist kein Reichtum", () => schweigt("Mit Merkur im fünften Haus zeigt sich dein Ideenreichtum."));
test("wetteifern ist keine Wette", () => schweigt("Mit Mars im elften Haus wetteiferst du gern."));
test("Zeit investieren ist keine Anlage", () => schweigt("Mit Saturn im vierten Haus: Investiere Zeit in dein Zuhause."));
test("Lohnt sich ist kein Lohn", () => schweigt("Mit Jupiter im neunten Haus lohnt sich sicher ein Kurs."));
