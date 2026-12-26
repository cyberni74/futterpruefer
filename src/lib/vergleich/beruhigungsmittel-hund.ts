/**
 * Redaktioneller Vergleich „Beruhigungsmittel für Hunde im Test“ (Stand 26.12.2026, QA-2-Fassung, SHA-256 d32f4ffe4883, RP-Freigabe 3d1e0b8e4a3e).
 * Keine Rangfolge: Produkte stehen alphabetisch nach Marke. ADAPTIL (B0HJHF7PZS) ist unbestätigt (Originaletikett, EAN und Nettomasse fehlen).
 * Dateibasiert: keine Datenbank, kein Storage, keine Formulare. Alle Zahlen stehen hier, die Seite rechnet nichts neu.
 * Kein Affiliate-Link, kein Offer (alle drei Produkte sind Rot).
 */


export const PATH = "/vergleich/beruhigungsmittel-hund";
export const STAND = "26.12.2026";
export const PUBLISHED_ISO = "2026-12-26";
export const UNBESTAETIGT = "unbestätigt (Originaletikett, EAN und Nettomasse fehlen)";
export const KEINE_RANGFOLGE = "Eine Rangfolge leiten wir nicht ab, solange die ADAPTIL-Angaben unbestätigt sind.";
export const PREIS_HINWEIS = `Preise: Stand ${STAND}, Amazon.de, Lieferort 74379 Ingersheim, Momentaufnahme ohne Gewähr. Tageskosten: eigene Berechnung nach Hersteller-Fütterungsempfehlung.`;

export const META_TITLE = "Beruhigungsmittel für Hunde im Test: 3 Topseller";
export const META_DESCRIPTION =
  "Beruhigungsmittel für Hunde im Test: Chillout Drops, mammaly Relax Time und ADAPTIL Chews im Vergleich – Punkte, Etikett, Studienlage, Kosten pro Tag.";
export const H1 = "Beruhigungsmittel für Hunde im Test: Drei Topseller im Vergleich";

export type Kriterium = { name: string; punkte: number; max: number; text: string };
export type Dosis = { hund: string; menge: string; tryptophan?: string; theanin?: string; eurTag: string; reichweite: string; stueck: string };

export type Produkt = {
  slug: string;
  /** Status der Quellenlage: Herstellerseite oder unbestätigt. */
  status: string;
  unbestaetigt: boolean;
  name: string;
  kurz: string;
  marke: string;
  asin: string;
  packung: string;
  preis: string;
  summe: number;
  ampel: "Rot";
  note: string;
  notenwort: string;
  kriterien: Kriterium[];
  deckel: string;
  /** Kurzform für die Punktetabelle. */
  deckelKurz: string;
  eurTag: { kg10: string; kg20: string; kg30: string };
  reichweite: string;
  dosis: Dosis[];
  dosisHinweis?: string;
  dosisEinleitung?: string;
  verdict: string;
};

export const PRODUKTE: Produkt[] = [
  {
    slug: "adaptil",
    status: "unbestätigt (Originaletikett, EAN und Nettomasse fehlen)",
    unbestaetigt: true,
    name: "EXPRESS CALM by ADAPTIL Chews, 30 Stück",
    kurz: "EXPRESS CALM by ADAPTIL Chews",
    marke: "ADAPTIL",
    asin: "B0HJHF7PZS",
    packung: "30 Stück (90 g / 60 g / „Artikelgewicht 120 g“: Nettomasse unbestätigt)",
    preis: "24,99 €",
    summe: 43,
    ampel: "Rot",
    note: "4,5",
    notenwort: "ausreichend",
    kriterien: [
      { name: "Wirkstoffauswahl", punkte: 10, max: 20, text: "L-Tryptophan 12; L-Theanin mit einzelnen Hundestudien (Araujo 2010 placebokontrolliert, herstellergesponsert; Pike 2015 offen) kein Abzug; −1 GABA (nur Pilotstudie mit n = 4, Menge nicht deklariert); −1 Vitamin B1 ohne Beleg für den beworbenen Zweck." },
      { name: "Wirkstoffdosierung", punkte: 6, max: 30, text: "Laut Händlertext L-Tryptophan und L-Theanin mit Menge angegeben, aber die beworbene GABA-Menge ist nicht deklariert; L-Theanin 24–36 mg/Tag (20 kg) liegt unter der Anxitane-Studiendosis von 100 mg/Tag. Höchstens 10 wegen fehlender Referenzdosis, Abzug für die fehlende GABA-Menge." },
      { name: "Werbeaussagen", punkte: 9, max: 20, text: "Band 6–11: „Wissenschaftlich belegt“/„in wissenschaftlich belegten Mengen“ ohne gefundene Studie zur Chews-Rezeptur und ohne prüfbare GABA-Menge; „Schneller Effekt: Unterstützt Hunde dabei, sich sofort zu entspannen“; „Von Tierärzten entwickelt/empfohlen“. Positiv: Aggression ausdrücklich ausgeschlossen, Hinweise zu Trächtigkeit und Alter." },
      { name: "Trägerqualität", punkte: 13, max: 15, text: "Start 15; −2 Tapiokastärke (Stärke als Trägerbestandteil). Kein Zucker, keine Farbstoffe, keine Konservierungsmittel deklariert." },
      { name: "Transparenz – Mengen", punkte: 3, max: 5, text: "Laut Händlertext Tryptophan, B1, Grüntee-Extrakt und L-Theanin mit mg/kg; −2 GABA-Menge nicht deklariert, Feuchtigkeit nicht deklariert." },
      { name: "Transparenz – Unterlagen", punkte: 2, max: 10, text: "Kein Originaletikett-Foto, keine EAN/GTIN; adaptil.de zeigt bei den Chews die Creme-Deklaration; Chews-Angaben nur aus Händlertexten; dreifacher Widerspruch bei Deklaration, Nettomasse und Dosierung." },
    ],
    deckel: "Fehlende Wirkstoffmenge (GABA) → max. 50, Summe 43, greift nicht. Heilaussage nein. Sicherheit OK (Hinweise vorhanden). → 43.",
    deckelKurz: "fehlende GABA-Menge: max. 50 (greift nicht)",
    eurTag: { kg10: "0,83 €", kg20: "1,67 €", kg30: "1,67 €" },
    reichweite: "30 / 15 / 15 Tage",
    dosis: [
      { hund: "10 kg (4–15 kg: 1)", stueck: "1 Chew", menge: "3,0 / 2,0 g", tryptophan: "88 / 59 mg", theanin: "18 / 12 mg", eurTag: "0,83 €", reichweite: "30 Tage" },
      { hund: "20 kg (15–30 kg: 2)", stueck: "2 Chews", menge: "6,0 / 4,0 g", tryptophan: "176 / 118 mg", theanin: "36 / 24 mg", eurTag: "1,67 €", reichweite: "15 Tage" },
      { hund: "30 kg (15–30 kg: 2)", stueck: "2 Chews", menge: "6,0 / 4,0 g", tryptophan: "176 / 118 mg", theanin: "36 / 24 mg", eurTag: "1,67 €", reichweite: "15 Tage" },
    ],
    dosisEinleitung: "Tagesdosis und Kosten (eigene Berechnung, unbestätigt (Originaletikett, EAN und Nettomasse fehlen)): Grundlage ist die Dosierung aus dem Amazon-Bild 71F0+Kcp9BL; nach dem Amazon-Textblock „Gebrauchsanweisung“ wären es halb so viele Chews und damit etwa halbe Tageskosten. Beide Varianten sind unbestätigt.",
    dosisHinweis: "Alle Werte dieser Tabelle: unbestätigt (Originaletikett, EAN und Nettomasse fehlen). Menge, L-Tryptophan und L-Theanin je Tag: erster Wert bei 90 g Packungsgewicht, zweiter bei 60 g. Über 30 kg: 3 Chews/Tag = 2,50 €/Tag, Reichweite 10 Tage.",
    verdict: "Vorläufig 43 von 100 Punkten, Ampel Rot, Note 4,5 · ausreichend, unbestätigt (Originaletikett, EAN und Nettomasse fehlen). Klare Grenzen beim Einsatz, aber GABA-Menge nicht deklariert.",
  },
  {
    slug: "mammaly",
    status: "Deklaration auf Herstellerseite",
    unbestaetigt: false,
    name: "mammaly Relax Time, 120 Snacks",
    kurz: "mammaly Relax Time",
    marke: "mammaly",
    asin: "B09YCYN89Y",
    packung: "120 Snacks (350 g laut Hersteller)",
    preis: "37,99 €",
    summe: 45,
    ampel: "Rot",
    note: "4,4",
    notenwort: "ausreichend",
    kriterien: [
      { name: "Wirkstoffauswahl", punkte: 9, max: 20, text: "L-Tryptophan 12; −1 Melisse (gemahlene Blätter; kontrollierte Hundestudie nur zu standardisiertem Extrakt in weit höherer Dosis), −1 Baldrianwurzel, −1 Kaseinat (nicht als Alpha-Casozepin deklariert)." },
      { name: "Wirkstoffdosierung", punkte: 10, max: 30, text: "L-Tryptophan 43.100 mg/kg deklariert; keine belegte Referenzdosis → höchstens 10." },
      { name: "Werbeaussagen", punkte: 7, max: 20, text: "Band 6–11 (unbelegte Wirkversprechen): „Studienbasiert“ ohne Produktstudie; „beruhigt und entspannt bei Angst und Stress“; „unterstützt emotionale Ausgeglichenheit bei Reizbarkeit und Aggression“; „über 80 %“ aus eigener Kundenbefragung; „hypoallergen“/„allergikerfreundlich“ ohne Diätstatus." },
      { name: "Trägerqualität", punkte: 10, max: 15, text: "Start 15; −3 Reismehl als Hauptbestandteil (Getreidemehl); −2 Konservierungsmittel nur als Gruppenangabe. Kein Zucker, keine Farbstoffe deklariert." },
      { name: "Transparenz – Mengen", punkte: 4, max: 5, text: "L-Tryptophan mit mg/kg und Kennnummer, Kräuter mit Prozent, Feuchtigkeit 25,4 %; −1 Algenöl ohne Menge, Gewicht 350 g (Hersteller) vs. 325 g (Amazon-Grundpreis)." },
      { name: "Transparenz – Unterlagen", punkte: 5, max: 10, text: "Vollständige Deklaration auf der Herstellerseite, Fütterungstabelle mit Reichweite, Betriebsnummer." },
    ],
    deckel: "Alibi-Dosierung nein (Menge deklariert, keine Referenzdosis, daher keine Alibi-Quote). Fehlende Wirkstoffmenge nein. Heilaussage: nicht angesetzt („bei Angst und Stress“ als Verhaltensbeschreibung gewertet). Sicherheit: OK. → 45.",
    deckelKurz: "keiner greift",
    eurTag: { kg10: "0,63 €", kg20: "1,27 €", kg30: "2,53 €" },
    reichweite: "60 / 30 / 15 Tage",
    dosis: [
      { hund: "10 kg (bis 10 kg: 2)", stueck: "2 Snacks", menge: "5,83 g", tryptophan: "251 mg", eurTag: "0,63 €", reichweite: "60 Tage" },
      { hund: "20 kg (10–25 kg: 4)", stueck: "4 Snacks", menge: "11,67 g", tryptophan: "503 mg", eurTag: "1,27 €", reichweite: "30 Tage" },
      { hund: "30 kg (ab 25 kg: 8)", stueck: "8 Snacks", menge: "23,33 g", tryptophan: "1.006 mg", eurTag: "2,53 €", reichweite: "15 Tage" },
    ],
    verdict: "45 von 100 Punkten, Ampel Rot, Note 4,4 · ausreichend. Vollständigste Deklaration auf der Herstellerseite, aber Werbung mit Baldrian (0,4 %) und ohne Produktstudie.",
  },
  {
    slug: "tierliebhaber",
    status: "Deklaration auf Herstellerseite",
    unbestaetigt: false,
    name: "Tierliebhaber Chillout Drops, 350 g",
    kurz: "Tierliebhaber Chillout Drops",
    marke: "Tierliebhaber",
    asin: "B0BXB66DTY",
    packung: "350 g (ca. 160 Drops)",
    preis: "23,90 €",
    summe: 35,
    ampel: "Rot",
    note: "4,9",
    notenwort: "mangelhaft",
    kriterien: [
      { name: "Wirkstoffauswahl", punkte: 3, max: 20, text: "L-Tryptophan 12; −1 je für Baldrian, Melisse, Johanniskraut, Anis, Fenchel, Lavendel, Kümmel, Hopfen, Passionsblume (keine kontrollierten klinischen Hundestudien zur oralen Einzelgabe gefunden bzw. bei Melisse nur Extraktstudie in weit höherer Dosis)." },
      { name: "Wirkstoffdosierung", punkte: 10, max: 30, text: "L-Tryptophan 40.000 mg deklariert (Bezugsgröße „je kg“ fehlt auf der Seite, fachlich mg/kg); keine belegte Referenzdosis → höchstens 10." },
      { name: "Werbeaussagen", punkte: 2, max: 20, text: "Band 0–5 (Krankheitsbezüge bzw. Angaben, die wir für irreführend halten): „Arznei gegen depressive Zustände“, „Behandlung von Angstzuständen“, „krampflösend, schmerzstillend“, „Baldrian-Extrakte“ (deklariert ist „Baldrian (3 %)“), Produkt als „Beruhigungsmittel“ bezeichnet." },
      { name: "Trägerqualität", punkte: 13, max: 15, text: "Start 15; −2 Hirse als Hauptbestandteil (Getreide). Kein Zucker, keine Farbstoffe, keine Konservierungsmittel deklariert; Kräuter überwiegend mit Prozentangabe." },
      { name: "Transparenz – Mengen", punkte: 3, max: 5, text: "Tryptophan mit Menge, sieben Kräuter mit Prozent; −2 Hopfen und Passionsblume ohne Menge, Feuchtigkeit nicht deklariert, Bezugsgröße beim Tryptophan fehlt." },
      { name: "Transparenz – Unterlagen", punkte: 4, max: 10, text: "Deklaration und Fütterungstabelle auf der Herstellerseite; Abzug für widersprüchliche Angaben auf derselben Seite (Vorlaufzeit 14 Tage vs. 4–5 Tage; „nicht für eine dauerhafte Fütterung geeignet“ vs. „können auch dauerhaft gefüttert werden“)." },
    ],
    deckel: "Heilaussage ja → max. 67, Summe 35, greift nicht. Alibi nein. Sicherheit: Der Hersteller weist selbst auf Wechselwirkungen der Kräuter mit Medikamenten hin und rät zur Rücksprache mit dem Tierarzt; der Hinweis fehlt also nicht → kein Sicherheitsdeckel. → 35.",
    deckelKurz: "Heilaussage: max. 67 (greift nicht)",
    eurTag: { kg10: "0,60 €", kg20: "0,90 €", kg30: "1,20 €" },
    reichweite: "40 / 26,7 / 20 Tage",
    dosis: [
      { hund: "10 kg (bis 10 kg: 4)", stueck: "4 Drops", menge: "8,75 g", tryptophan: "350 mg", eurTag: "0,60 €", reichweite: "40 Tage" },
      { hund: "20 kg (bis 20 kg: 6)", stueck: "6 Drops", menge: "13,13 g", tryptophan: "525 mg", eurTag: "0,90 €", reichweite: "26,7 Tage" },
      { hund: "30 kg (bis 35 kg: 8)", stueck: "8 Drops", menge: "17,50 g", tryptophan: "700 mg", eurTag: "1,20 €", reichweite: "20 Tage" },
    ],
    dosisHinweis: "Tageskosten 30 kg: 23,90 € × 8/160 = 1,195 €, kaufmännisch gerundet 1,20 €.",
    verdict: "35 von 100 Punkten, Ampel Rot, Note 4,9 · mangelhaft. Krankheitsbezogene Werbeaussagen und neun Kräuter ohne Beleg.",
  },
];

/** Notenformel der Ergänzungsfutter-Methodik: linear zwischen den Ankern 51 = 4,0 und 34 = 5,0 (hier für den Bereich 34–51). */
export function noteFuerPunkte(punkte: number): string {
  return (Math.round((4 + (51 - punkte) / 17) * 10) / 10).toFixed(1).replace(".", ",");
}

export type Wirkstoffzeile = { stoff: string; mammaly: string; adaptil: string; tierliebhaber: string };
export const WIRKSTOFFE_20KG: Wirkstoffzeile[] = [
  { stoff: "L-Tryptophan", mammaly: "503 mg (25,1 mg/kg)", adaptil: "176 mg / 118 mg (8,8 / 5,9 mg/kg)", tierliebhaber: "525 mg (26,3 mg/kg)" },
  { stoff: "L-Theanin", mammaly: "nicht enthalten", adaptil: "36 mg / 24 mg", tierliebhaber: "nicht enthalten" },
  { stoff: "GABA", mammaly: "nicht enthalten", adaptil: "Menge nicht deklariert", tierliebhaber: "nicht enthalten" },
  { stoff: "Melisse", mammaly: "583 mg (Blätter 5 %)", adaptil: "nicht enthalten", tierliebhaber: "394 mg (3 %)" },
  { stoff: "Baldrian", mammaly: "47 mg (Wurzel 0,4 %)", adaptil: "nicht enthalten", tierliebhaber: "394 mg (3 %)" },
  { stoff: "Johanniskraut", mammaly: "nicht enthalten", adaptil: "nicht enthalten", tierliebhaber: "394 mg (3 %)" },
  { stoff: "Kaseinat", mammaly: "82 mg (0,7 %), Alpha-Casozepin nicht deklariert", adaptil: "nicht enthalten", tierliebhaber: "nicht enthalten" },
  { stoff: "Passionsblume / Hopfen", mammaly: "nicht enthalten", adaptil: "nicht enthalten", tierliebhaber: "enthalten, Menge nicht deklariert" },
];

export const FAQ: { question: string; answer: string }[] = [
  { question: "Welches Ergebnis haben die Beruhigungsmittel für Hunde im Test?", answer: "mammaly Relax Time erreicht 45 von 100 Punkten, ADAPTIL Chews vorläufig 43 Punkte (unbestätigt (Originaletikett, EAN und Nettomasse fehlen)) und Tierliebhaber Chillout Drops 35 Punkte. Alle drei liegen im roten Bereich. Eine Rangfolge leiten wir nicht ab, solange die ADAPTIL-Angaben unbestätigt sind." },
  { question: "Was hilft Hunden bei Silvester?", answer: "Ein ruhiger Rückzugsort, vertraute Abläufe und bei starker Angst eine tierärztliche Abklärung. Ein Ergänzungsfutter kann höchstens ein Baustein sein." },
  { question: "Hilft L-Tryptophan beim Hund?", answer: "Die Studienlage ist widersprüchlich. Eine Übersichtsarbeit von 2024 kommt zu dem Schluss, dass Tryptophan als Ergänzung allein nicht ausreicht, um Angst bei erwachsenen Hunden zu verringern." },
  { question: "Was kosten Beruhigungssnacks für Hunde pro Tag?", answer: "Nach unserer Berechnung mit Amazon.de-Preisen vom 26.12.2026 kostet ein 20-kg-Hund pro Tag 0,90 € bei Tierliebhaber, 1,27 € bei mammaly und 1,67 € bei ADAPTIL (ADAPTIL-Wert unbestätigt (Originaletikett, EAN und Nettomasse fehlen))." },
  { question: "Sind diese Produkte Arzneimittel?", answer: "Nein. Alle drei sind Ergänzungsfuttermittel für Hunde. Futtermittel dürfen nicht damit werben, Krankheiten zu verhüten, zu behandeln oder zu heilen." },
  { question: "Warum hat Tierliebhaber hier 35 Punkte, im Einzeltest aber 43?", answer: "Der ältere Einzeltest (43/100 Punkte, Rot) bleibt unverändert. Er wurde nach Methodik Version 1 mit sechs Kriterien bewertet, dieser Vergleich nach der aktuellen Ergänzungsfutter-Methodik mit fünf Kriterien. Die Punktzahlen sind nicht direkt vergleichbar." },
  { question: "Wann sollte ich mit meinem Hund zum Tierarzt?", answer: "Wenn der Hund bei Geräuschen panisch reagiert, sich verletzt, nicht mehr frisst oder aggressiv wird, und immer, wenn er Medikamente bekommt." },
];

export const QUELLEN: { text: string; href?: string }[] = [
  { text: "Tierliebhaber, Chillout Drops (abgerufen 26.12.2026)", href: "https://tierliebhaber.de/products/chillout-drops" },
  { text: "mammaly, Relax Time (abgerufen 26.12.2026)", href: "https://www.mammaly.de/products/relax-time" },
  { text: "ADAPTIL, EXPRESS CALM Chews (Hersteller-Webtext; abgerufen 26.12.2026; zeigt Creme-Deklaration)", href: "https://www.adaptil.de/products/express-calm-by-adaptil-chews" },
  { text: "Tierarzt24, ADAPTIL Express Calm Chews (Händlertext, kein bestätigtes Originaletikett; abgerufen 26.12.2026)", href: "https://www.tierarzt24.de/adaptil-express-calm-chews" },
  { text: "Newpharma, ADAPTIL Express Calm Kaubissen (Händlertext, kein bestätigtes Originaletikett; abgerufen 26.12.2026)", href: "https://www.newpharma.de/adaptil/897316/adaptil-express-calm-kaubissen-30-stuck.html" },
  { text: "Maxi Zoo DK, ADAPTIL Express Calm Chew 30 Stk (Händlerangabe Gewicht; abgerufen 26.12.2026)", href: "https://www.maxizoo.dk/products/adaptil-express-calm-chew-30-stk" },
  { text: "ARA-Live-Prüfung der deutschen Einzelpackung ADAPTIL B0HJHF7PZS vom 26.12.2026 (Amazon.de, adaptil.de Shopify-JSON, tierdocshop.de): kein Originaletikett-Foto, keine EAN/GTIN, dreifacher Widerspruch bei Deklaration, Nettomasse und Dosierung." },
  { text: "Amazon.de, Bestseller Entspannungs- & Anti-Stress-Mittel für Hunde sowie Produktseiten B0BXB66DTY, B09YCYN89Y, B0FLB524R7, B0HJHF7PZS (abgerufen 26.12.2026, laut Dossier)", href: "https://www.amazon.de/gp/bestsellers/pet-supplies/470664031" },
  { text: "Sofyan LM (2024): In adult dogs is supplementary tryptophan in the diet effective in reducing signs of anxiety? Veterinary Evidence 9(4).", href: "https://doi.org/10.18849/ve.v9i4.686" },
  { text: "Bosch G et al. (2009), zitiert nach Sofyan 2024" },
  { text: "Kato M et al. (2012), zitiert nach Sofyan 2024" },
  { text: "Araujo JA et al. (2010), Journal of Veterinary Behavior (laut Dossier)" },
  { text: "Pike AL et al. (2015), Journal of Veterinary Behavior (laut Dossier)" },
  { text: "Orale GABA-Gabe bei Shih Tzu, PubMed 23216545 (laut Dossier)", href: "https://pubmed.ncbi.nlm.nih.gov/23216545/" },
  { text: "Melissen-Extrakt bei Beagles, PubMed 40646521 (laut Dossier)", href: "https://pubmed.ncbi.nlm.nih.gov/40646521/" },
  { text: "Verordnung (EG) Nr. 767/2009, Art. 11 und 13", href: "https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32009R0767" },
  { text: "Futterprüfer, Methodik Ergänzungsfutter (abgerufen 26.12.2026)", href: "/methodik/ergaenzungsfutter" },
  { text: "Futterprüfer, Methodik (abgerufen 26.12.2026)", href: "/methodik" },
  { text: "Futterprüfer, Einzeltests Chillout Drops und mammaly Relax Time (abgerufen 26.12.2026)", href: "/ergaenzungsfuttermittel-hund" },
];
