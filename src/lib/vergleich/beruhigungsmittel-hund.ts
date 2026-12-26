/**
 * Redaktioneller Vergleich „Beruhigungsmittel für Hunde im Test“ (Stand 26.12.2026, DOG1-Update, SHA-256 0851ba9fba14).
 * Dateibasiert: keine Datenbank, kein Storage, keine Formulare. Alle Zahlen stehen hier, die Seite rechnet nichts neu.
 * Alle Wertungen vorläufig, keine Rangfolge (alphabetisch nach Marke). Kein Affiliate-Link, kein Offer, keine Review-Strukturdaten.
 */

export const PATH = "/vergleich/beruhigungsmittel-hund";
export const STAND = "26.12.2026";
export const PUBLISHED_ISO = "2026-12-26";
export const PREIS_HINWEIS = `Preise: Stand ${STAND}, Amazon.de Deutschland, Momentaufnahme ohne Gewähr. Tageskosten: eigene Berechnung nach Hersteller-Fütterungsempfehlung.`;
export const KEINE_RANGFOLGE = "Alphabetisch nach Marke, keine Rangfolge. Die Wertungen sind vorläufig und kein endgültiges Gesamtergebnis.";

export const META_TITLE = "Beruhigungsmittel für Hunde im Test: 3 Snacks im Vergleich";
export const META_DESCRIPTION =
  "Beruhigungsmittel für Hunde im Test: DOG1 Relax Snack, mammaly Relax Time und Chillout Drops im Vergleich – Etikett, Studienlage, Kosten pro Tag.";
export const H1 = "Beruhigungsmittel für Hunde im Test: Drei Snacks im Vergleich";

export type Kriterium = { name: string; punkte: number; max: number; text: string };
export type Kosten = { kg10: string; kg20: string; kg30: string; kg40: string };

export type Produkt = {
  slug: string;
  /** Kurzstatus für Hero und Direktvergleich. */
  statusKurz: string;
  /** Statuszelle der Punktetabelle. */
  statusLang: string;
  unbestaetigt: boolean;
  name: string;
  /** Überschrift der Produktkarte. */
  titel: string;
  kurz: string;
  marke: string;
  asin: string;
  summe: number;
  ampel: "Rot";
  note: string;
  notenwort: string;
  kriterien: Kriterium[];
  deckelKurz: string;
  /** Ausführliche Deckelprüfung, sofern der Entwurf eine nennt. */
  deckel?: string;
  /** €/Tag je Hundegewicht. */
  eurTag: Kosten;
  /** Tagesdosis, Menge, Kosten und Reichweite je Hundegewicht (Text der Tabelle). */
  tagesdosis: Kosten;
};

export const PRODUKTE: Produkt[] = [
  {
    slug: "dog1",
    statusKurz: "vorläufig, unbestätigt (Packungsprüfung offen)",
    statusLang: "vorläufig, unbestätigt (flaches Rück-/Seitenetikettfoto mit Barcode/EAN fehlt online)",
    unbestaetigt: true,
    name: "DOG1 Relax Snack, 280 g",
    titel: "DOG1 Relax Snack: Ashwagandha, Vitalpilze und eine Grafik mit Krankheitsbezug",
    kurz: "DOG1 Relax Snack",
    marke: "DOG1",
    asin: "B0FXMYKN1H",
    summe: 40,
    ampel: "Rot",
    note: "4,6",
    notenwort: "mangelhaft",
    kriterien: [
      { name: "Wirkstoffauswahl", punkte: 6, max: 20, text: "L-Tryptophan 12; −1 Ashwagandha-Wurzelpulver (Hundestudie Kaur 2022 nur mit standardisiertem Extrakt), −1 Hericium (nur kleine Pilotuntersuchungen), −1 Reishi (keine robusten Hundestudien zur Beruhigung gefunden), −1 Passionsblumenkraut, −1 Baldrianwurzel, −1 Bacillus velezensis (als Darmflorastabilisator zugelassen, nicht zur Beruhigung belegt)." },
      { name: "Wirkstoffdosierung", punkte: 10, max: 30, text: "L-Tryptophan 40.000 mg je kg angegeben; keine belegte Referenzdosis → höchstens 10." },
      { name: "Werbeaussagen", punkte: 3, max: 20, text: "Band 0–5: Produktgrafik „Ashwagandha: kann bei Angst- und Zwangsstörungen unterstützten“ [sic] ist eine krankheitsbezogene Aussage (Art. 13 Abs. 3 VO (EG) Nr. 767/2009); „Innovative Rezeptur für schnelle Ergebnisse“ widerspricht „mind. 4 Wochen täglich füttern“; „vier wissenschaftlich anerkannte Beruhigungs-Wirkstoffe“; „Trennungsangst“." },
      { name: "Trägerqualität", punkte: 15, max: 15, text: "Süßkartoffeln, Glycerin, Insektenprotein, Pilze, Kräuter; kein Zucker, keine Farbstoffe, keine Konservierungsmittel angegeben." },
      { name: "Transparenz – Mengen", punkte: 3, max: 5, text: "L-Tryptophan, Pilze, Ashwagandha, Passionsblume, Inulin, Baldrian mit Menge, Feuchte <14 %; −2 Hauptkomponenten (Süßkartoffeln, Glycerin, Larvenmehl, Hefen) ohne Prozent." },
      { name: "Transparenz – Unterlagen", punkte: 3, max: 10, text: "Deklarationstext über 5 Kanäle wortgleich; aber online kein flaches Rück-/Seitenetikettfoto mit EAN; DLG-Siegel-Badge auf der Dose ohne verlinkten Prüfbescheid oder Prüfnummer." },
    ],
    deckelKurz: "Heilaussage: max. 67 (greift nicht)",
    deckel: "Heilaussage (krankheitsbezogene Grafik) → max. 67, greift nicht. Sicherheit: Arzneimittel-Hinweis vorhanden → OK. → 40.",
    eurTag: { kg10: "0,43 €", kg20: "0,86 €", kg30: "1,28 €", kg40: "1,71 €" },
    tagesdosis: {
      kg10: "2 Stk (4,00 g) · 0,43 €/Tag · 70,0 Tage",
      kg20: "4 Stk (8,00 g) · 0,86 €/Tag · 35,0 Tage",
      kg30: "6 Stk (12,00 g) · 1,28 €/Tag · 23,3 Tage",
      kg40: "8 Stk (16,00 g) · 1,71 €/Tag · 17,5 Tage",
    },
  },
  {
    slug: "mammaly",
    statusKurz: "vorläufig",
    statusLang: "vorläufig",
    unbestaetigt: false,
    name: "mammaly Relax Time, 120 Snacks",
    titel: "mammaly Relax Time: Vollständige Deklaration, aber Baldrian als Randnotiz",
    kurz: "mammaly Relax Time",
    marke: "mammaly",
    asin: "B09YCYN89Y",
    summe: 45,
    ampel: "Rot",
    note: "4,4",
    notenwort: "ausreichend",
    kriterien: [
      { name: "Wirkstoffauswahl", punkte: 9, max: 20, text: "L-Tryptophan 12; −1 Melisse, −1 Baldrianwurzel, −1 Kaseinat (nicht als Alpha-Casozepin deklariert)." },
      { name: "Wirkstoffdosierung", punkte: 10, max: 30, text: "L-Tryptophan 43.100 mg/kg deklariert; keine belegte Referenzdosis → höchstens 10." },
      { name: "Werbeaussagen", punkte: 7, max: 20, text: "„Studienbasiert“ ohne Produktstudie; „beruhigt und entspannt bei Angst und Stress“; „Reizbarkeit und Aggression“; Wirkungsangaben aus eigener Kundenbefragung; „hypoallergen“/„allergikerfreundlich“." },
      { name: "Trägerqualität", punkte: 10, max: 15, text: "−3 Reismehl als Hauptbestandteil; −2 Konservierungsmittel nur als Gruppenangabe." },
      { name: "Transparenz – Mengen", punkte: 4, max: 5, text: "Tryptophan mit mg/kg, Kräuter mit Prozent, Feuchtigkeit 25,4 %; −1 Algenöl ohne Menge, 350 g vs. 325 g." },
      { name: "Transparenz – Unterlagen", punkte: 5, max: 10, text: "Vollständige Deklaration, Fütterungstabelle, Betriebsnummer; DLG-Prüfbescheid 057697 V3 öffentlich, aber nur Seite 1 von 8." },
    ],
    deckelKurz: "keiner greift",
    eurTag: { kg10: "0,63 €", kg20: "1,27 €", kg30: "2,53 €", kg40: "2,53 €" },
    tagesdosis: {
      kg10: "2 Stk (5,83 g) · 0,63 €/Tag · 60,0 Tage",
      kg20: "4 Stk (11,67 g) · 1,27 €/Tag · 30,0 Tage",
      kg30: "8 Stk (23,33 g) · 2,53 €/Tag · 15,0 Tage",
      kg40: "8 Stk (23,33 g) · 2,53 €/Tag · 15,0 Tage",
    },
  },
  {
    slug: "tierliebhaber",
    statusKurz: "vorläufig, unbestätigt (Packungsabgleich offen)",
    statusLang: "vorläufig, unbestätigt (Packungsabgleich zu „40.000 mg“ ohne „/kg“ offen)",
    unbestaetigt: true,
    name: "Tierliebhaber Chillout Drops, 350 g",
    titel: "Tierliebhaber Chillout Drops: Viele Kräuter, große Worte",
    kurz: "Tierliebhaber Chillout Drops",
    marke: "Tierliebhaber",
    asin: "B0BXB66DTY",
    summe: 35,
    ampel: "Rot",
    note: "4,9",
    notenwort: "mangelhaft",
    kriterien: [
      { name: "Wirkstoffauswahl", punkte: 3, max: 20, text: "L-Tryptophan 12; −1 je für Baldrian, Melisse, Johanniskraut, Anis, Fenchel, Lavendel, Kümmel, Hopfen, Passionsblume." },
      { name: "Wirkstoffdosierung", punkte: 10, max: 30, text: "L-Tryptophan „40.000 mg“ angegeben; keine belegte Referenzdosis → höchstens 10." },
      { name: "Werbeaussagen", punkte: 2, max: 20, text: "Band 0–5: „Arznei gegen depressive Zustände“, Satz zur „Behandlung von Angstzuständen“, „krampflösend, schmerzstillend“, „Baldrian-Extrakte“ (deklariert „Baldrian (3 %)“)." },
      { name: "Trägerqualität", punkte: 13, max: 15, text: "−2 Hirse als Hauptbestandteil." },
      { name: "Transparenz – Mengen", punkte: 3, max: 5, text: "−2 Hopfen und Passionsblume ohne Menge, Feuchtigkeit nicht deklariert, Bezugsgröße beim Tryptophan online nicht angegeben." },
      { name: "Transparenz – Unterlagen", punkte: 4, max: 10, text: "Deklaration und Fütterungstabelle online; widersprüchliche Angaben (Vorlaufzeit 14 Tage vs. 4–5 Tage; Dauerfütterung); Packungsabgleich offen." },
    ],
    deckelKurz: "Heilaussage: max. 67 (greift nicht)",
    eurTag: { kg10: "0,60 €", kg20: "0,90 €", kg30: "1,19 €", kg40: "1,49 €" },
    tagesdosis: {
      kg10: "4 Stk (8,75 g) · 0,60 €/Tag · 40,0 Tage",
      kg20: "6 Stk (13,13 g) · 0,90 €/Tag · 26,7 Tage",
      kg30: "8 Stk (17,50 g) · 1,19 €/Tag · 20,0 Tage",
      kg40: "10 Stk (21,88 g) · 1,49 €/Tag · 16,0 Tage",
    },
  },
];

/** Notenformel der Ergänzungsfutter-Methodik: linear zwischen den Ankern 51 = 4,0 und 34 = 5,0 (hier für den Bereich 34–51). */
export function noteFuerPunkte(punkte: number): string {
  return (Math.round((4 + (51 - punkte) / 17) * 10) / 10).toFixed(1).replace(".", ",");
}

/** Packungen für die Kostenprüfung im Test: Preis in €, Stückzahl je Packung. */
export const PACKUNGEN = { dog1: { preis: 29.95, stueck: 140 }, mammaly: { preis: 37.99, stueck: 120 }, tierliebhaber: { preis: 23.9, stueck: 160 } } as const;

export type Wirkstoffzeile = { stoff: string; dog1: string; mammaly: string; tierliebhaber: string };
export const WIRKSTOFFE_20KG: Wirkstoffzeile[] = [
  { stoff: "L-Tryptophan", dog1: "320 mg (16,0 mg/kg)", mammaly: "503 mg (25,1 mg/kg)", tierliebhaber: "525 mg (26,3 mg/kg; bei Einordnung 40.000 mg/kg, Packungsabgleich offen)" },
  { stoff: "Baldrian", dog1: "80 mg (1 %)", mammaly: "47 mg (0,4 %)", tierliebhaber: "394 mg (3 %)" },
  { stoff: "Melisse", dog1: "nicht enthalten", mammaly: "583 mg (5 %)", tierliebhaber: "394 mg (3 %)" },
  { stoff: "Passionsblume", dog1: "120 mg (1,5 %)", mammaly: "nicht enthalten", tierliebhaber: "enthalten, Menge nicht deklariert" },
  { stoff: "Johanniskraut", dog1: "nicht enthalten", mammaly: "nicht enthalten", tierliebhaber: "394 mg (3 %)" },
  { stoff: "Ashwagandha / Hericium / Reishi", dog1: "160 mg / 200 mg / 200 mg", mammaly: "nicht enthalten", tierliebhaber: "nicht enthalten" },
  { stoff: "Bacillus velezensis", dog1: "2,80 × 10^8 KBE", mammaly: "3,97 × 10^8 KBE", tierliebhaber: "nicht enthalten" },
];

export const FAQ: { question: string; answer: string }[] = [
  { question: "Welches Ergebnis haben die Beruhigungsmittel für Hunde im Test?", answer: "Nach vorläufiger Wertung erreicht DOG1 Relax Snack 40 von 100 Punkten, mammaly Relax Time 45 Punkte und Tierliebhaber Chillout Drops 35 Punkte. Alle drei liegen im roten Bereich. Das ist kein endgültiges Gesamtergebnis, und eine Rangfolge leiten wir nicht ab." },
  { question: "Was hilft Hunden bei Silvester?", answer: "Ein ruhiger Rückzugsort, vertraute Abläufe und bei starker Angst eine tierärztliche Abklärung. Ein Ergänzungsfutter kann höchstens ein Baustein sein." },
  { question: "Hilft L-Tryptophan beim Hund?", answer: "Die Studienlage ist widersprüchlich. Eine Übersichtsarbeit von 2024 kommt zu dem Schluss, dass Tryptophan als Ergänzung allein nicht ausreicht, um Angst bei erwachsenen Hunden zu verringern." },
  { question: "Was kosten Beruhigungssnacks für Hunde pro Tag?", answer: "Nach unserer Berechnung mit Amazon.de-Preisen vom 26.12.2026 kostet ein 20-kg-Hund pro Tag 0,86 € bei DOG1, 1,27 € bei mammaly und 0,90 € bei Tierliebhaber. Bei DOG1 steht der Packungsabgleich noch aus; die Kosten sagen nichts über eine Wirkung aus." },
  { question: "Ist das DLG-Siegel bei mammaly ein Wirksamkeitsnachweis?", answer: "Nein. Der DLG-Prüfbescheid 057697 V3 belegt ein Qualitätssiegel für Heimtiernahrung, keine beruhigende Wirkung. Im veröffentlichten PDF liegt nur Seite 1 von 8 vor." },
  { question: "Sind diese Produkte Arzneimittel?", answer: "Nein. Alle drei sind Ergänzungsfuttermittel für Hunde. Futtermittel dürfen nicht damit werben, Krankheiten zu verhüten, zu behandeln oder zu heilen." },
  { question: "Warum hat Tierliebhaber hier 35 Punkte, im Einzeltest aber 43?", answer: "Der ältere Einzeltest (43/100 Punkte, Rot) bleibt unverändert. Er wurde nach Methodik Version 1 mit sechs Kriterien bewertet, dieser Vergleich nach der aktuellen Ergänzungsfutter-Methodik mit fünf Kriterien. Die Punktzahlen sind nicht direkt vergleichbar." },
  { question: "Wann sollte ich mit meinem Hund zum Tierarzt?", answer: "Wenn der Hund bei Geräuschen panisch reagiert, sich verletzt, nicht mehr frisst oder aggressiv wird, und immer, wenn er Medikamente bekommt." },
];

export const QUELLEN: { text: string; href?: string }[] = [
  { text: "DOG1, Relax Snack (Herstellerseite; abgerufen 26.12.2026)", href: "https://getdog1.de/products/relax-snack-hunde" },
  { text: "DOG1, Impressum (abgerufen 26.12.2026)", href: "https://getdog1.de/policies/legal-notice" },
  { text: "Amazon.de, DOG1 Relax Snack B0FXMYKN1H (Händler-/Listingtext)" },
  { text: "Shop-Apotheke, DOG1 Relax Snack (EAN 4262557510005)" },
  { text: "DocMorris und Zooplus, DOG1 Relax Snack (Listingtexte)" },
  { text: "mammaly, Relax Time (abgerufen 26.12.2026)", href: "https://www.mammaly.de/products/relax-time" },
  { text: "DLG-Prüfbescheid 057697 V3 (mammaly Relax Time), lokal: dlg-pruefbescheid-057697-v3.pdf (nur Seite 1 von 8)" },
  { text: "Tierliebhaber, Chillout Drops (abgerufen 26.12.2026)", href: "https://tierliebhaber.de/products/chillout-drops" },
  { text: "NaPeMa, Impressum (abgerufen 26.12.2026)", href: "https://www.napema.de/impressum" },
  { text: "Amazon.de, Bestseller Entspannungs- & Anti-Stress-Mittel für Hunde, Produktseiten B0FXMYKN1H, B09YCYN89Y, B0BXB66DTY (26.12.2026, laut Dossier)" },
  { text: "Sofyan LM (2024): Veterinary Evidence 9(4).", href: "https://doi.org/10.18849/ve.v9i4.686" },
  { text: "Kaur J et al. (2022), Journal of Veterinary Behavior, DOI 10.1016/j.jveb.2022.03.002 (laut DOG1-Update-Dossier)" },
  { text: "Melissen-Extrakt bei Beagles, PubMed 40646521 (laut Dossier)", href: "https://pubmed.ncbi.nlm.nih.gov/40646521/" },
  { text: "Verordnung (EG) Nr. 767/2009, Art. 11 und 13", href: "https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32009R0767" },
  { text: "Futterprüfer, Methodik Ergänzungsfutter (abgerufen 26.12.2026)", href: "/methodik/ergaenzungsfutter" },
  { text: "Futterprüfer, Einzeltests Chillout Drops und mammaly Relax Time (abgerufen 26.12.2026)", href: "/ergaenzungsfuttermittel-hund" },
];
