/**
 * Redaktioneller Deklarations- und Produktvergleich „DOG1 Relax Snack gegen mammaly Relax Time“ (Stand 31.12.2026).
 * Dateibasiert: keine Datenbank, kein Storage, keine Formulare. Alle Zahlen stehen hier, die Seite rechnet nichts neu.
 * Kein Praxistest, kein Labortest, keine Rangfolge (alphabetisch nach Marke), kein gekürter Sieger.
 * Kein Affiliate-Link, kein Offer, keine Review-Strukturdaten.
 */

export const PATH = "/vergleich/beruhigungsmittel-hund";
export const STAND = "31.12.2026";
export const PUBLISHED_ISO = "2026-12-31";
export const PREIS_HINWEIS = `Preise: Stand ${STAND}, Amazon.de Deutschland (Hersteller-Shops zum Vergleich genannt), Momentaufnahme ohne Gewähr. Tageskosten: eigene Berechnung nach Hersteller-Fütterungsempfehlung.`;
export const KEINE_RANGFOLGE = "Alphabetisch nach Marke, keine Rangfolge, kein Praxistest und kein gekürter Sieger. Die rezepturbasierten Kriterienwertungen sind vorläufig.";

export const META_TITLE = "Beruhigungsmittel Hund: DOG1 vs. mammaly im Vergleich";
export const META_DESCRIPTION =
  "Deklarations- und Produktvergleich: DOG1 Relax Snack (280 g) gegen mammaly Relax Time (120 Snacks) – Etikett, Studienlage, Fütterung und Tageskosten.";
export const H1 = "Beruhigungsmittel für Hunde im Vergleich: DOG1 Relax Snack gegen mammaly Relax Time";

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
  /** €/Tag je Hundegewicht (Basis: Amazon.de Deutschland). */
  eurTag: Kosten;
  /** Tagesdosis, Menge, Kosten und Reichweite je Hundegewicht (Text der Tabelle). */
  tagesdosis: Kosten;
};

export const PRODUKTE: Produkt[] = [
  {
    slug: "dog1",
    statusKurz: "vorläufig, unbestätigt (Packungsprüfung offen)",
    statusLang: "vorläufig, unbestätigt (flaches Rück-/Seitenetikettfoto mit Barcode/EAN und DLG-Prüfbescheid fehlen online)",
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
      { name: "Transparenz – Mengen", punkte: 3, max: 5, text: "Tryptophan mit mg/kg, Kräuter/Pilze mit Prozent, Feuchte <14 %; −2 Hauptkomponenten (Süßkartoffeln, Glycerin, Larvenmehl, Hefen, Insektenfett, Rapsöl, Rosmarin) ohne Prozentangabe." },
      { name: "Transparenz – Unterlagen", punkte: 3, max: 10, text: "Betriebsnummer 07 317 000 0422 und Arzneimittel-Warnhinweis vorhanden; aber kein flaches Rück-/Seitenetikettfoto mit EAN, DLG-Siegel-Badge auf der Dose ohne Prüfbescheid oder Prüfnummer, keine Studiennachweise." },
    ],
    deckelKurz: "Heilaussage: max. 67 (greift nicht)",
    deckel: "Heilaussage („Angst- und Zwangsstörungen“) → Deckel max. 67 (greift bei 40/100 nicht); Krankheitsbezug auf der Produktgrafik bleibt nach unserer Einschätzung der schwerste Kritikpunkt.",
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
    statusLang: "vorläufig (DLG-PDF nur Seite 1 von 8; Gewichtsangabe 350 g vs. Amazon-Grundpreis)",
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
      { name: "Transparenz – Mengen", punkte: 4, max: 5, text: "Tryptophan mit mg/kg, Kräuter mit Prozent, Feuchtigkeit 25,4 %; −1 Algenöl ohne Menge, Abweichung bei Gewichts-/Grundpreisangaben auf Amazon.de." },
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
];

/** Notenformel der Ergänzungsfutter-Methodik: linear zwischen den Ankern 51 = 4,0 und 34 = 5,0 (hier für den Bereich 34–51). */
export function noteFuerPunkte(punkte: number): string {
  return (Math.round((4 + (51 - punkte) / 17) * 10) / 10).toFixed(1).replace(".", ",");
}

/** Packungen für die Kostenprüfung im Test: Amazon.de-Preis in € (Stand 31.12.2026), Stückzahl je Packung. */
export const PACKUNGEN = { dog1: { preis: 29.95, stueck: 140 }, mammaly: { preis: 37.99, stueck: 120 } } as const;

export type Wirkstoffzeile = { stoff: string; dog1: string; mammaly: string };
export const WIRKSTOFFE_20KG: Wirkstoffzeile[] = [
  { stoff: "L-Tryptophan", dog1: "320 mg (16,0 mg/kg)", mammaly: "503 mg (25,1 mg/kg)" },
  { stoff: "Baldrian", dog1: "80 mg (1 %)", mammaly: "47 mg (0,4 %)" },
  { stoff: "Melisse", dog1: "nicht enthalten", mammaly: "583 mg (5 %)" },
  { stoff: "Passionsblume", dog1: "120 mg (1,5 %)", mammaly: "nicht enthalten" },
  { stoff: "Ashwagandha / Hericium / Reishi", dog1: "160 mg / 200 mg / 200 mg", mammaly: "nicht enthalten" },
  { stoff: "Bacillus velezensis", dog1: "2,80 × 10^8 KBE", mammaly: "3,97 × 10^8 KBE" },
];

export const FAQ: { question: string; answer: string }[] = [
  { question: "Welches Ergebnis hat der Vergleich DOG1 Relax Snack gegen mammaly Relax Time?", answer: "In unserem rezeptur- und deklarationsbasierten Vergleich erreicht DOG1 Relax Snack vorläufig 40 von 100 Punkten (unbestätigt, Packungsprüfung offen) und mammaly Relax Time vorläufig 45 von 100 Punkten. Beide liegen im roten Bereich. Ein Praxistest wurde nicht durchgeführt, und eine Rangfolge leiten wir nicht ab." },
  { question: "Ist das ein Praxistest oder ein Deklarationsvergleich?", answer: "Es ist ein transparenter Deklarations- und Produktvergleich auf Basis öffentlich zugänglicher Hersteller-, Etiketten- und Shop-Angaben (Stand 31.12.2026) nach unserer Ergänzungsfutter-Methodik. Eigene Laboranalysen oder Fütterungsversuche an Hunden wurden nicht durchgeführt." },
  { question: "Was hilft Hunden bei Silvester?", answer: "Ein ruhiger Rückzugsort, vertraute Abläufe und bei starker Angst eine tierärztliche Abklärung. Ein Ergänzungsfutter kann höchstens ein Baustein sein." },
  { question: "Hilft L-Tryptophan beim Hund?", answer: "Die Studienlage ist widersprüchlich. Eine Übersichtsarbeit von 2024 kommt zu dem Schluss, dass Tryptophan als Ergänzung allein nicht ausreicht, um Angst bei erwachsenen Hunden zu verringern." },
  { question: "Was kosten DOG1 Relax Snack und mammaly Relax Time pro Tag?", answer: "Nach unserer Berechnung mit Amazon.de-Preisen vom 31.12.2026 (Deutschland) kostet ein 20-kg-Hund pro Tag 0,86 € bei DOG1 (29,95 € für 140 Snacks; Hersteller-Shop 29,90 €) und 1,27 € bei mammaly (37,99 € für 120 Snacks; Hersteller-Shop 49,99 €). Bei einem 40-kg-Hund liegen die Tageskosten bei 1,71 € (DOG1) beziehungsweise 2,53 € (mammaly). Die Kosten sagen nichts über eine Wirkung aus." },
  { question: "Ist das DLG-Siegel bei mammaly oder DOG1 ein Wirksamkeitsnachweis?", answer: "Nein. Bei mammaly belegt der DLG-Prüfbescheid 057697 V3 ein Qualitätssiegel für Heimtiernahrung, keine beruhigende Wirkung; im veröffentlichten PDF liegt nur Seite 1 von 8 vor. Bei DOG1 ist auf der Dose ein DLG-Siegel-Badge zu sehen, ohne dass auf getdog1.de ein Prüfbescheid oder eine Prüfnummer verlinkt ist." },
  { question: "Sind diese Produkte Arzneimittel?", answer: "Nein. Beide sind Ergänzungsfuttermittel für Hunde. Futtermittel dürfen nach Art. 13 Abs. 3 VO (EG) Nr. 767/2009 nicht damit werben, Krankheiten zu verhüten, zu behandeln oder zu heilen." },
  { question: "Wann sollte ich mit meinem Hund zum Tierarzt?", answer: "Wenn der Hund bei Geräuschen panisch reagiert, sich verletzt, nicht mehr frisst oder aggressiv wird, und immer, wenn er Medikamente bekommt." },
];

/** DOG1 Relax Snack 280 g: Händlertexte zur Zusammensetzung, jeweils abgerufen am 31.12.2026. */
export const DOG1_HAENDLER_ZUSAMMENSETZUNG: { quelle: string; href?: string; text: string }[] = [
  { quelle: "Amazon.de Deutschland, ASIN B0FXMYKN1H, 280 g", text: "Süßkartoffeln* (extrudiert), Pflanzenglycerin, verarbeitetes tierisches Protein (Hermetia illucens Larvenmehl), Pilze* (Hericium erinaceus, 2,5 %), Pilze* (Reishi, 2,5 %), Withania somnifera Wurzelpulver 2 %, Hefen und Hefenerzeugnisse*, Passionsblumenkraut* (Passiflora incarnata, 1,5 %), Rohlecithin, Inulin aus Zichorienwurzel* 1,15 %, Baldrianwurzel* (Valeriana officinalis, 1 %), Insektenfett (Hermetia illucens), Rapsöl, Rosmarin*, *getrocknet und gemahlen." },
  { quelle: "Shop-Apotheke, 280 g, EAN 4262557510005", href: "https://www.shop-apotheke.com/tiergesundheit/upmTDD9TU/dog1-relax-snack-fuer-hunde.htm", text: "Süßkartoffeln* (extrudiert), Pflanzenglycerin, verarbeitetes tierisches Protein (Hermetia illucens Larvenmehl), Pilze* (Hericium erinaceus, 2,5 %), Pilze* (Reishi, 2,5 %), Withania somnifera Wurzelpulver 2 %, Hefen und Hefenerzeugnisse*, Passionsblumenkraut* (Passiflora incarnata, 1,5 %), Rohlecithin, Inulin aus Zichorienwurzel* 1,15 %, Baldrianwurzel* (Valeriana officinalis, 1 %), Insektenfett (Hermetia illucens), Rapsöl, Rosmarin*. *getrocknet & gemahlen" },
  { quelle: "DocMorris, 280 g, EAN 4262557510005", href: "https://www.docmorris.de/dog1-relax-snack-zur-beruhigung-fuer-hunde/CK19YM9J", text: "Süßkartoffeln* (extrudiert), Pflanzenglycerin, verarbeitetes tierisches Protein (Hermetia illucens Larvenmehl), Pilze* (Hericium erinaceus, 2,5 %), Pilze* (Reishi, 2,5 %), Withania somnifera Wurzelpulver 2 %, Hefen und Hefenerzeugnisse*, Passionsblumenkraut* (Passiflora incarnata, 1,5 %), Rohlecithin, Inulin aus Zichorienwurzel* 1,15 %, Baldrianwurzel* (Valeriana officinalis, 1 %), Insektenfett (Hermetia illucens), Rapsöl, Rosmarin*, *getrocknet und gemahlen." },
  { quelle: "Zooplus, 280 g, EAN 4262557510005", href: "https://www.zooplus.de/shop/hunde/hundesnacks/senior/9980182210", text: "Süßkartoffeln* (extrudiert), Pflanzenglycerin, verarbeitetes tierisches Protein (Hermetia illucens Larvenmehl), Pilze* (Hericium erinaceus, 2,5 %), Pilze* (Reishi, 2,5 %), Withania somnifera Wurzelpulver 2 %, Hefen und Hefenerzeugnisse*, Passionsblumenkraut* (Passiflora incarnata, 1,5 %), Rohlecithin, Inulin aus Zichorienwurzel* 1,15 %, Baldrianwurzel* (Valeriana officinalis, 1 %), Insektenfett (Hermetia illucens), Rapsöl, Rosmarin*. *getrocknet & gemahlen" },
];

export const QUELLEN: { text: string; href?: string }[] = [
  { text: "DOG1, Relax Snack 1 × 280 g (Herstellerseite, EAN 4262557510005; abgerufen 31.12.2026)", href: "https://getdog1.de/products/relax-snack-hunde" },
  { text: "DOG1, Impressum (abgerufen 31.12.2026)", href: "https://getdog1.de/policies/legal-notice" },
  { text: "Amazon.de Deutschland, DOG1 Relax Snack 280 g B0FXMYKN1H (Händler-/Listingtext, abgerufen und Preisstand 31.12.2026)" },
  { text: "Shop-Apotheke, DOG1 Relax Snack 280 g (EAN 4262557510005; abgerufen 31.12.2026)", href: "https://www.shop-apotheke.com/tiergesundheit/upmTDD9TU/dog1-relax-snack-fuer-hunde.htm" },
  { text: "DocMorris, DOG1 Relax Snack 280 g (EAN 4262557510005; abgerufen 31.12.2026)", href: "https://www.docmorris.de/dog1-relax-snack-zur-beruhigung-fuer-hunde/CK19YM9J" },
  { text: "Zooplus, DOG1 Relax Snack 280 g (EAN 4262557510005; abgerufen 31.12.2026)", href: "https://www.zooplus.de/shop/hunde/hundesnacks/senior/9980182210" },
  { text: "mammaly, Relax Time (Herstellerseite; abgerufen 31.12.2026)", href: "https://www.mammaly.de/products/relax-time" },
  { text: "Amazon.de Deutschland, mammaly Relax Time B09YCYN89Y (Händler-/Listingtext, Preisstand 31.12.2026)" },
  { text: "DLG-Prüfbescheid 057697 V3 (mammaly Relax Time, 14.10.2026, Peturo GmbH, 350 g, GTIN 4270001589231; nur Seite 1 von 8 öffentlich)" },
  { text: "NaPeMa, Impressum (Betriebsnummer 07 317 000 0422; abgerufen 26.12.2026)", href: "https://www.napema.de/impressum" },
  { text: "Sofyan LM (2024): Veterinary Evidence 9(4).", href: "https://doi.org/10.18849/ve.v9i4.686" },
  { text: "Kaur J et al. (2022), Journal of Veterinary Behavior, DOI 10.1016/j.jveb.2022.03.002" },
  { text: "Melissen-Extrakt bei Beagles, PubMed 40646521", href: "https://pubmed.ncbi.nlm.nih.gov/40646521/" },
  { text: "Verordnung (EG) Nr. 767/2009, Art. 11 und 13", href: "https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32009R0767" },
  { text: "Futterprüfer, Methodik Ergänzungsfutter", href: "/methodik/ergaenzungsfutter" },
  { text: "Futterprüfer, Einzeltest mammaly Relax Time (Alt-Methodik, unverändert)", href: "/ergaenzungsfuttermittel-hund/mammaly-relax-time-test" },
];
