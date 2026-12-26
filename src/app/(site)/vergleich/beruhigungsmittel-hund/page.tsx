import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CriteriaBars, type CriteriaBarItem } from "@/components/criteria-bars";
import { JsonLd } from "@/components/json-ld";
import { AuthorCredit } from "@/components/author-credit";
import { Reveal } from "@/components/reveal";
import { ScoreRing } from "@/components/score-ring";
import { contentAuthor } from "@/lib/attribution";
import { faqPageJsonLd } from "@/lib/faq-schema";
import type { Scores } from "@/lib/scoring";
import { DEFAULT_OG_IMAGE, SITE, absoluteUrl } from "@/lib/site";
import { FAQ, H1, META_DESCRIPTION, META_TITLE, PATH, PREIS_HINWEIS, PRODUKTE, PUBLISHED_ISO, QUELLEN, STAND, WIRKSTOFFE_20KG, type Produkt } from "@/lib/vergleich/beruhigungsmittel-hund";
import "@/styles/vergleichstest.css";
import "./page.css";

/** Rein dateibasiert: keine Datenbank, kein Storage, keine Formulare. */
export const dynamic = "force-static";

/** Vorschau: bis zur Freigabe noindex (zusätzlich X-Robots-Tag in next.config.ts), nicht in der Sitemap, nirgends verlinkt. */
export const metadata: Metadata = {
  title: { absolute: META_TITLE },
  description: META_DESCRIPTION,
  robots: { index: false, follow: false },
  alternates: { canonical: PATH },
  openGraph: { type: "article", locale: "de_DE", siteName: SITE.name, url: PATH, title: META_TITLE, description: META_DESCRIPTION, images: [DEFAULT_OG_IMAGE] },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESCRIPTION, images: [DEFAULT_OG_IMAGE] },
};

/**
 * Nur Produktstammdaten. Solange die Wertungen vorläufig sind, bewusst ohne Bewertungs- und Preisdaten
 * (Vorgabe Redaktion/Rechtsprüfung); die Punkte stehen nur im sichtbaren Text.
 */
function productLd(p: Produkt) {
  return { "@type": "Product", name: p.kurz, brand: { "@type": "Brand", name: p.marke }, sku: p.asin, category: "Ergänzungsfuttermittel für Hunde" };
}

function articleLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: H1,
    description: META_DESCRIPTION,
    // Vor Go-live: datePublished/dateModified auf das Veröffentlichungsdatum setzen.
    datePublished: PUBLISHED_ISO,
    dateModified: PUBLISHED_ISO,
    inLanguage: "de-DE",
    mainEntityOfPage: absoluteUrl(PATH),
    author: contentAuthor(null),
    publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
  };
}

function itemListLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: H1,
    itemListOrder: "https://schema.org/ItemListUnordered",
    numberOfItems: PRODUKTE.length,
    itemListElement: PRODUKTE.map((p) => ({ "@type": "ListItem", item: productLd(p) })),
  };
}

function barItems(p: Produkt): CriteriaBarItem[] {
  const k = p.kriterien;
  return [
    { key: "auswahl", label: "Auswahl der Wirkstoffe", max: 20, value: k[0].punkte },
    { key: "dosierung", label: "Dosierung", max: 30, value: k[1].punkte },
    { key: "werbung", label: "Werbeaussagen", max: 20, value: k[2].punkte },
    { key: "traeger", label: "Trägerqualität", max: 15, value: k[3].punkte },
    { key: "transparenz", label: "Transparenz", max: 15, value: k[4].punkte + k[5].punkte },
  ];
}

const Rot = () => <span className="vt-ampel vt-ampel-schlecht">Rot</span>;

function ProduktKarte({ p, lead, facts, extra, pro, con, merk }: { p: Produkt; lead: ReactNode; facts: ReactNode; extra: ReactNode; pro: ReactNode[]; con: ReactNode[]; merk: ReactNode }) {
  return (
    <>
      <section id={p.slug} className="fp-box vt-card vt-schlecht" aria-labelledby={`${p.slug}-h`}>
        <div className="vt-card-head">
          <span className="vt-score vt-score-lg vt-score-schlecht" aria-label={`${p.summe} von 100 Punkten, vorläufig`}>{p.summe}<span className="vt-score-max">/100</span></span>
          <div className="vt-card-meta">
            <Rot />
            <span className="vt-scoreline">Note {p.note} · {p.notenwort}</span>
            <span className="vt-pack">vorläufig{p.unbestaetigt ? ", unbestätigt" : ""}</span>
          </div>
        </div>
        <h2 id={`${p.slug}-h`}>{p.titel}</h2>
        <p>{lead}</p>
        <Reveal>
          <CriteriaBars scores={{} as Scores} items={barItems(p)} />
        </Reveal>
        <ul className="vt-reasons">
          {p.kriterien.map((k) => (
            <li key={k.name}><strong>{k.name} ({k.punkte}/{k.max}):</strong> {k.text}</li>
          ))}
        </ul>
        <div className="vt-facts">{facts}</div>
        {extra}
        <div className="vt-procon">
          <div className="vt-pro"><p className="vt-label">Das spricht dafür</p><ul>{pro.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
          <div className="vt-con"><p className="vt-label">Das spricht dagegen</p><ul>{con.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
        </div>
      </section>
      {merk}
    </>
  );
}

export default function BeruhigungsmittelHundPage() {
  const faqLd = faqPageJsonLd(FAQ);
  const [dog1, mammaly, tier] = PRODUKTE;
  return (
    <article className="mx-auto max-w-3xl px-4">
      <JsonLd data={articleLd()} />
      <JsonLd data={itemListLd()} />
      {faqLd ? <JsonLd data={faqLd} /> : null}
      <Breadcrumbs items={[{ label: "Tests", href: "/tests" }, { label: "Ergänzungsfutter Hund", href: "/ergaenzungsfuttermittel-hund" }, { label: "Beruhigungsmittel für Hunde im Test", href: PATH }]} />

      <header className="mt-4 rounded-3xl bg-brand-soft p-6 md:p-8">
        <p className="text-sm font-extrabold uppercase tracking-wide text-brand-strong">Vergleichstest · Ergänzungsfutter Hund · Stand {STAND}</p>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight md:text-5xl">{H1}</h1>
        <p className="mt-3 text-sm text-muted">Von <AuthorCredit slug={null} /> · <time dateTime={PUBLISHED_ISO}>{STAND}</time></p>
      </header>

      <div className="prose-fp mt-8">
        <div>
          <p>„Beruhigungsmittel für Hunde – Keep Calm, eat Chillout Drops“: So überschreibt Tierliebhaber seine Produktseite (abgerufen am {STAND}). Kurz vor Silvester landen solche Snacks besonders gern im Einkaufswagen. Wir haben drei Kauartikel aus der Amazon.de-Kategorie „Entspannungs- &amp; Anti-Stress-Mittel für Hunde“ nach unserer Ergänzungsfutter-Methodik verglichen. Die Wertungen sind vorläufig, und alle drei liegen derzeit im roten Bereich.</p>

          <section className="fp-box vt-verdict" aria-label="Das Wichtigste in Kürze">
            <p className="vt-label">📌 Das Wichtigste in Kürze</p>
            <p>Alle drei Produkte liegen nach vorläufiger Wertung im roten Bereich. Alphabetisch sortiert, keine Rangfolge, kein endgültiges Gesamtergebnis.</p>
            <ul>
              <li>DOG1 Relax Snack, 280 g: vorläufig 40/100 Punkte, Rot, Note 4,6 · mangelhaft (unbestätigt, Packungsprüfung offen).</li>
              <li>mammaly Relax Time, 120 Snacks: vorläufig 45/100 Punkte, Rot, Note 4,4 · ausreichend.</li>
              <li>Tierliebhaber Chillout Drops, 350 g: vorläufig 35/100 Punkte, Rot, Note 4,9 · mangelhaft (unbestätigt, Packungsabgleich offen).</li>
              <li>Alphabetisch sortiert, keine Rangfolge.</li>
              <li>Peer-reviewte Wirksamkeitsstudien zu den fertigen Rezepturen haben wir nicht verifiziert.</li>
              <li>Bei echter Panik vor Feuerwerk oder Gewitter gehört der Hund in die Tierarztpraxis, nicht nur zum Snack.</li>
            </ul>
          </section>

          <nav aria-label="Inhalt">
            <p><strong>Inhalt</strong></p>
            <ol>
              <li><a href="#so-verglichen">So haben wir verglichen</a></li>
              <li><a href="#ergebnisse">Die vorläufigen Ergebnisse</a></li>
              <li><a href="#dog1">DOG1 Relax Snack</a></li>
              <li><a href="#mammaly">mammaly Relax Time</a></li>
              <li><a href="#tierliebhaber">Tierliebhaber Chillout Drops</a></li>
              <li><a href="#studienlage">Studienlage: Rezeptur gegen Einzelzutat</a></li>
              <li><a href="#tierarzt">Silvester, Gewitter, Reise, Alltag: Wann der Tierarzt gefragt ist</a></li>
              <li><a href="#fazit">Fazit</a></li>
              <li><a href="#detail">Bewertung im Detail</a></li>
              <li><a href="#faq">Häufige Fragen</a></li>
            </ol>
          </nav>

          <h2>Drei Snacks, ein Versprechen: Ruhe auf Zuruf</h2>
          <p>Silvester, Gewitter, die Autofahrt zum Urlaub: Für jeden dieser Momente gibt es inzwischen einen Snack, der Gelassenheit verspricht. Alle drei Produkte sind Ergänzungsfuttermittel für Hunde, keine Arzneimittel. Das Wort „Beruhigungsmittel“ stammt aus der Werbung, nicht vom Etikett.</p>
          <p>Ausgewählt haben wir nach dem Verkaufsrang der Kauartikel auf Amazon.de (Stand {STAND}, Amazon.de Deutschland), mit drei getrennten Marken.</p>

          <section id="so-verglichen" className="fp-box vt-method">
            <h2>So haben wir verglichen</h2>
            <p>Alle drei Produkte haben wir nach derselben aktuellen <Link href="/methodik/ergaenzungsfutter">Ergänzungsfutter-Methodik</Link> mit fünf Kriterien bewertet: Auswahl der Wirkstoffe (20 Punkte), Dosierung (30), Werbeaussagen (20), Trägerqualität (15) und Transparenz (15). Grundlage sind die veröffentlichten Deklarationen und Herstellerangaben vom {STAND}. Eigene Labor- oder Fütterungsversuche haben wir nicht durchgeführt. Der Preis zählt nicht in die Punkte. Mehr dazu im Ratgeber <Link href="/blog/ergaenzungsfutter-bewerten-hund-katze">Ergänzungsfutter bewerten</Link>.</p>
          </section>

          <h2 id="ergebnisse">Die vorläufigen Ergebnisse</h2>
          <div className="vt-gauges">
            {PRODUKTE.map((p) => (
              <a key={p.slug} href={`#${p.slug}`} className="vt-gauge-card vt-schlecht">
                <span className="vt-gauge-place">Vorläufig{p.unbestaetigt ? " · unbestätigt" : ""}</span>
                <span className="fp-gauge fp-gauge-live"><ScoreRing score={p.summe} size={140} compact ariaLabel={`Vorläufige Gesamtwertung: ${p.summe} von 100 Punkten – Ampel Rot${p.unbestaetigt ? " – unbestätigt" : ""}`} /></span>
                <span className="vt-gauge-name">{p.kurz}</span>
                <span className="vt-ampel vt-ampel-schlecht">Rot · Note {p.note}</span>
                <span className="vt-gauge-more">Zur Produktkarte ↓</span>
              </a>
            ))}
          </div>

          <div className="fp-box vt-table-box">
            <table className="vt-table vt-stack">
              <thead><tr><th>Status</th><th>Produkt</th><th>Punkte (vorläufig)</th><th>Ampel</th><th>Note</th></tr></thead>
              <tbody>
                {PRODUKTE.map((p) => (
                  <tr key={p.slug}><td data-label="Status">{p.statusKurz}</td><td className="vt-c-name">{p.name}</td><td data-label="Punkte (vorläufig)">{p.summe}</td><td data-label="Ampel"><Rot /></td><td data-label="Note">{p.note} · {p.notenwort}</td></tr>
                ))}
              </tbody>
            </table>
            <p>Alphabetisch nach Marke, keine Rangfolge. Vorläufige Wertungen, kein endgültiges Gesamtergebnis.</p>
          </div>

          <div className="fp-box vt-table-box">
            <table className="vt-table vt-stack">
              <thead><tr><th>Produkt</th><th>€/Tag 10 kg</th><th>€/Tag 20 kg</th><th>€/Tag 30 kg</th><th>€/Tag 40 kg</th></tr></thead>
              <tbody>
                {PRODUKTE.map((p) => (
                  <tr key={p.slug}><td className="vt-c-name">{p.kurz}</td><td data-label="€/Tag 10 kg">{p.eurTag.kg10}</td><td data-label="€/Tag 20 kg">{p.eurTag.kg20}</td><td data-label="€/Tag 30 kg">{p.eurTag.kg30}</td><td data-label="€/Tag 40 kg">{p.eurTag.kg40}</td></tr>
                ))}
              </tbody>
            </table>
            <p>{PREIS_HINWEIS} Bei DOG1 steht der Abgleich der Nettomasse mit der Packung noch aus. Ein niedriger Tagespreis sagt nichts über eine Wirkung aus.</p>
          </div>

          <ProduktKarte
            p={dog1}
            lead={<>DOG1 Relax Snack erreicht vorläufig <strong>40 von 100 Punkten</strong>, Ampel Rot, Note 4,6 · mangelhaft. Die Wertung ist unbestätigt, weil online kein flaches Rück- oder Seitenetikettfoto der Packung mit Barcode/EAN vorliegt. ASIN B0FXMYKN1H, 280 g (ca. 140 Snacks), 29,95 €.</>}
            facts={
              <>
                <p><strong>Zusammensetzung (getrocknet &amp; gemahlen mit *; getdog1.de, wortgleich über 5 Kanäle, {STAND}):</strong> <Link href="/lexikon/suesskartoffel">Süßkartoffeln</Link>* (extrudiert), Pflanzenglycerin, verarbeitetes tierisches Protein (<Link href="/blog/insektenprotein-hundefutter">Hermetia illucens</Link> Larvenmehl), Pilze* (Hericium erinaceus, 2,5 %), Pilze* (Reishi, 2,5 %), Withania somnifera Wurzelpulver 2 %, Hefen und Hefenerzeugnisse*, Passionsblumenkraut* (Passiflora incarnata, 1,5 %), Rohlecithin, <Link href="/lexikon/inulin">Inulin</Link> aus Zichorienwurzel* 1,15 %, Baldrianwurzel* (Valeriana officinalis, 1 %), Insektenfett (Hermetia illucens), Rapsöl, Rosmarin*.</p>
                <p><strong>Zusatzstoffe je kg:</strong> L-Tryptophan (3c440) 40.000 mg; <em>Bacillus velezensis</em> DSM 15544 (4b1820) 3,5 × 10^10 KBE</p>
                <p><strong>Analytik:</strong> Rohprotein 16 %, Rohfaser 5 %, Rohfett 4 %, Rohasche 8,5 %, Feuchte &lt;14 %</p>
                <p><strong>Tagesdosis:</strong> 1 Snack pro 5 kg Körpergewicht; „mind. 4 Wochen täglich füttern“. Für einen 20-kg-Hund sind das 4 Snacks, 0,86 € pro Tag.</p>
                <p><strong>Hinweis des Herstellers:</strong> Bei gleichzeitiger Anwendung von Arzneimitteln mit beruhigender oder sedierender Wirkung vorab tierärztlich abstimmen.</p>
                <p><strong>Weitere Angaben:</strong> EAN 4262557510005 bei Shop-Apotheke ausgewiesen; auf Amazon.de nicht im Produktdatenblock. Betriebsnummer 07 317 000 0422 (NaPeMa).</p>
                <p><strong>Deckelprüfung:</strong> {dog1.deckel}</p>
              </>
            }
            extra={
              <>
                <p>Kritisch ist eine Produktgrafik: „Ashwagandha: kann bei Angst- und Zwangsstörungen unterstützten“ [sic]. Angst- und Zwangsstörungen sind Krankheitsbilder. Nach unserer Einschätzung ist das eine krankheitsbezogene Aussage, mit der ein Futtermittel nicht werben darf (Art. 13 Abs. 3 VO (EG) Nr. 767/2009). Dazu kommt ein Widerspruch: Die Grafik verspricht „schnelle Ergebnisse“, die Anwendungshinweise verlangen „mind. 4 Wochen täglich füttern“.</p>
                <p>Auf der Dose ist ein DLG-Siegel-Badge zu sehen, ein Prüfbescheid oder eine Prüfnummer ist auf getdog1.de aber nicht verlinkt. Aus Preis oder Zutatenliste lässt sich keine Wirkung ableiten: Für Ashwagandha gibt es eine Hundestudie, allerdings mit standardisiertem Extrakt, nicht mit Wurzelpulver.</p>
                <p><strong>Was zeigen Erfahrungen mit DOG1 Relax Snack?</strong> Amazon.de nennt 4,1 von 5 Sternen bei 99 Bewertungen (Stand {STAND}). Das sind Einzelmeinungen, kein Wirkungsnachweis.</p>
              </>
            }
            pro={[
              "Die Deklaration ist über fünf Verkaufskanäle wortgleich, das spricht für Sorgfalt.",
              "Hinweis, bei gleichzeitiger Gabe von Arzneimitteln mit beruhigender oder sedierender Wirkung vorher den Tierarzt zu fragen.",
              "Trägerqualität 15/15: kein Zucker, keine Farbstoffe, keine Konservierungsmittel angegeben.",
            ]}
            con={[
              "Produktgrafik mit Krankheitsbezug („Angst- und Zwangsstörungen“), nach unserer Einschätzung nicht zulässig.",
              "„Schnelle Ergebnisse“ widerspricht „mind. 4 Wochen täglich füttern“.",
              "DLG-Siegel-Badge auf der Dose ohne verlinkten Prüfbescheid oder Prüfnummer.",
              "Kein flaches Rück-/Seitenetikettfoto mit EAN online: Wertung unbestätigt.",
              "Hauptkomponenten (Süßkartoffeln, Glycerin, Larvenmehl, Hefen) ohne Prozentangabe.",
            ]}
            merk={null}
          />

          <ProduktKarte
            p={mammaly}
            lead={<>mammaly Relax Time erreicht vorläufig <strong>45 von 100 Punkten</strong>, Ampel Rot, Note 4,4 · ausreichend. ASIN B09YCYN89Y, 120 Snacks, 37,99 €.</>}
            facts={
              <>
                <p><strong>Zusammensetzung (mammaly.de, {STAND}):</strong> Reismehl, pflanzliches Glycerin, hydrolysierte Hühnerleber gemahlen 10 %, <Link href="/lexikon/bierhefe">Bierhefe</Link>, Melissenblätter gemahlen 5 %, Hefenerzeugnisse (BIOLEX® MB40) 2,2 %, Geflügelfett, Algenöl (Veramaris®), Zichorienwurzel gemahlen 1,4 %, Kaseinat 0,7 %, Baldrianwurzel gemahlen 0,4 %.</p>
                <p><strong>Zusatzstoffe je kg:</strong> L-Tryptophan (3c441) 43.100 mg, Beta-Carotin 300 mg, Vitamin E 9 mg, <em>Bacillus velezensis</em> (4b1820) 3,4 × 10¹⁰ KBE, Konservierungsmittel (Einzelstoff nicht deklariert)</p>
                <p><strong>Analytik:</strong> Rohprotein 16,6 %, Rohfett 5,4 %, Rohasche 4,4 %, Rohfaser 0,5 %, Feuchtigkeit 25,4 %</p>
                <p><strong>Tagesdosis:</strong> bis 10 kg 2 Snacks, 10–25 kg 4 Snacks, ab 25 kg 8 Snacks.</p>
              </>
            }
            extra={
              <>
                <p>Der Baldrian wird im Amazon-Titel hervorgehoben, steht aber mit 0,4 % an letzter Stelle. Ein 20-kg-Hund bekommt davon rund 47 mg am Tag (eigene Berechnung). Mehr zur Marke: <Link href="/blog/mammaly-firma-werbeaussagen">mammaly: Firma und Werbeaussagen</Link>.</p>
                <p><strong>DLG-Prüfbescheid 057697 V3</strong> (14.10.2026, Peturo GmbH, Relax Time, 350 g, GTIN 4270001589231, Charge 5869): belegt die Verleihung des DLG-Qualitätssiegels für Heimtiernahrung, ist aber <strong>kein Wirksamkeitsnachweis für Beruhigung</strong>. Im öffentlich gehosteten PDF liegt nur Seite 1 von 8 vor; Prüfkriterien und Einzelergebnisse fehlen.</p>
                <p><strong>Kundenbefragungen getrennt:</strong> Die Wirkungsumfrage (68 Teilnehmer, Juni/Juli 2024) betrifft Halterangaben zu Stressverhalten, Nervosität, Ängstlichkeit und Reizbarkeit. Die Akzeptanzbefragung (170 Teilnehmer, März 2026) betrifft nur die Fressakzeptanz („Über 96 % Akzeptanz“). Beide sind vom Hersteller in Auftrag gegebene Befragungen, keine kontrollierten Studien.</p>
                <p><strong>Was zeigen Erfahrungen mit mammaly Relax Time?</strong> Amazon.de nennt 4,2 von 5 Sternen (809 Bewertungen, gemeinsam mit der 60er-Variante; Stand {STAND}). Einzelmeinungen, kein Wirkungsnachweis.</p>
              </>
            }
            pro={[
              "Vollständige Deklaration: Feuchtigkeit, Tryptophanmenge und Kräuteranteile stehen dabei.",
              "Fütterungstabelle und Betriebsnummer vorhanden.",
              "DLG-Prüfbescheid 057697 V3 öffentlich zugänglich (kein Wirksamkeitsnachweis, nur Seite 1 von 8).",
            ]}
            con={[
              "Baldrian im Amazon-Titel hervorgehoben, in der Zutatenliste mit 0,4 % an letzter Stelle.",
              "„Studienbasiert“ ohne Produktstudie; Wirkungsangaben stammen aus einer Herstellerbefragung.",
              "Kaseinat nicht als Alpha-Casozepin deklariert.",
              "Reismehl als Hauptbestandteil, Konservierungsmittel nur als Gruppenangabe, Algenöl ohne Menge.",
              "Packungsgewicht: 350 g (Hersteller, DLG-Bescheid) gegenüber 325 g (Amazon-Grundpreis).",
            ]}
            merk={
              <section className="fp-box vt-merk">
                <p>Hinweis zum älteren Einzeltest</p>
                <p>Unser <Link href="/ergaenzungsfuttermittel-hund/mammaly-relax-time-test">Einzeltest mammaly Relax Time</Link> vom 16.10.2026 kam auf 53/100 Punkte (Gelb), bewertet nach den sechs Kriterien der Alt-Methodik. Punktzahlen nach sechs und nach fünf Kriterien lassen sich nicht direkt vergleichen (<Link href="/methodik">Methodik</Link>). Der Einzeltest bleibt unverändert.</p>
              </section>
            }
          />

          <ProduktKarte
            p={tier}
            lead={<>Tierliebhaber Chillout Drops erreicht vorläufig <strong>35 von 100 Punkten</strong>, Ampel Rot, Note 4,9 · mangelhaft. Die Wertung ist unbestätigt, weil der Abgleich mit der physischen Packung noch offen ist. ASIN B0BXB66DTY, 350 g (ca. 160 Drops), 23,90 €.</>}
            facts={
              <>
                <p><strong>Zusammensetzung (tierliebhaber.de, {STAND}):</strong> Hirse, Pflanzliches Glycerin, Insektenproteine aus Hermetia-Larven (10 %), Baldrian (3 %), Melisse (3 %), Johanniskraut (3 %), Anis (3 %), Fenchel (2,5 %), Lavendel (1,5 %), Kümmel (1,5 %), Lecithin, Hagebutte, Hopfen, Passionsblume, Insektenfett (Hermetia illucens), Rosmarin.</p>
                <p><strong>Zusatzstoffe:</strong> L-Tryptophan (3c440) 40.000 mg (Bezugsgröße online nicht angegeben)</p>
                <p><strong>Analytik:</strong> Rohprotein 16 %, Rohfett 6 %, Rohfaser 4 %, Rohasche 6 %; Feuchtigkeit nicht deklariert</p>
                <p><strong>Tagesdosis (Tabelle):</strong> bis 10 kg 4 Drops, bis 20 kg 6 Drops, bis 35 kg 8 Drops, ab 35 kg 10 Drops.</p>
              </>
            }
            extra={
              <>
                <p><strong>Johanniskraut-Zitat (tierliebhaber.de, {STAND}):</strong> „… deshalb darf Johanniskraut in unseren Chillout Drops natürlich nicht fehlen. Die Pflanze ermöglicht eine Behandlung von Angstzuständen und Stress beim Hund ohne chemische Arzneimittel.“ Der Satz ist grammatikalisch der Pflanze Johanniskraut zugeschrieben, steht aber im unmittelbaren Werbekontext der Chillout Drops und verknüpft die Zutat direkt mit dem Produkt. Nach unserer Einschätzung ist das eine Aussage mit Krankheitsbezug (Art. 13 Abs. 3 VO (EG) Nr. 767/2009). Wie man solche Aussagen erkennt, zeigt <Link href="/blog/irrefuehrende-werbung-tierfutter-erkennen">Irreführende Werbung bei Tierfutter erkennen</Link>.</p>
                <p><strong>L-Tryptophan „40.000 mg“ ohne „/kg“:</strong> Auf der Herstellerseite fehlt hinter „L-Tryptophan (3c440) 40.000 mg“ die Bezugsgröße. Händlerangaben (u. a. Shop-Apotheke, Amazon) entsprechen 40.000 mg/kg. Der Abgleich mit der physischen Packung ist offen; die Berechnungen gehen von mg/kg aus.</p>
                <p><strong>Was zeigen Erfahrungen mit Tierliebhaber Chillout Drops?</strong> Amazon.de nennt 4,3 von 5 Sternen bei 338 Bewertungen (Stand {STAND}). Einzelmeinungen.</p>
              </>
            }
            pro={[
              "Sicherheitshinweis des Herstellers zu Wechselwirkungen der Kräuter mit Medikamenten.",
              "Kräuter überwiegend mit Prozentangabe deklariert.",
              "Deklaration und Fütterungstabelle online verfügbar.",
            ]}
            con={[
              "Johanniskraut-Satz mit Krankheitsbezug im Werbekontext der Chillout Drops.",
              "Weitere Werbeaussagen („Arznei gegen depressive Zustände“, „krampflösend, schmerzstillend“, „Baldrian-Extrakte“ bei deklariertem „Baldrian (3 %)“).",
              "Anwendungshinweise widersprüchlich: einmal „14 Tage“, einmal „4 bis 5 Tage“ vor der Stresssituation; einmal „nicht für eine dauerhafte Fütterung geeignet“, einmal „können auch dauerhaft gefüttert werden“.",
              "L-Tryptophan „40.000 mg“ ohne „/kg“; Packungsabgleich offen.",
              "Neun Kräuter ohne Beleg, Hopfen und Passionsblume ohne Mengenangabe, Feuchtigkeit nicht deklariert.",
            ]}
            merk={
              <section className="fp-box vt-merk">
                <p>Hinweis zum älteren Einzeltest</p>
                <p>Unser <Link href="/ergaenzungsfuttermittel-hund/tierliebhaber-chillout-drops">Einzeltest Tierliebhaber Chillout Drops</Link> (28.09.2026, aktualisiert 16.10.2026) kam auf 43/100 Punkte, Rot, nach Methodik Version 1 mit sechs Kriterien (Alt-Methodik). Dieser Vergleich bewertet nach der aktuellen Ergänzungsfutter-Methodik mit fünf Kriterien. Die Punktzahlen lassen sich nicht direkt vergleichen. Der Einzeltest bleibt unverändert.</p>
              </section>
            }
          />

          <h2 id="studienlage">Studienlage: Die Rezeptur ist nicht die Einzelzutat</h2>
          <p>Peer-reviewte Wirksamkeitsstudien zu den fertigen Rezepturen haben wir nicht verifiziert (Recherche am {STAND}). Was Hersteller an Studien oder Befragungen nennen, betrifft Einzelzutaten, andere Produkte oder eigene Kundenbefragungen.</p>
          <p>Für L-Tryptophan hat Sofyan (2024) in <em>Veterinary Evidence</em> die Studienlage geprüft. Von zwei geeigneten Studien fand eine keinen signifikanten Effekt, die andere zeigte niedrigere Angstwerte nach Einschätzung der Halter, aber keinen Unterschied beim Cortisol. Das Fazit: Tryptophan allein reiche als Behandlung nicht aus, um Angst bei erwachsenen Hunden zu verringern.</p>
          <p>Für die Kräuter ist die Lage dünn: Eine kontrollierte Studie an Beagles untersuchte einen Melissen-Extrakt mit 200 mg je kg Körpergewicht, ein Vielfaches dessen, was die Snacks an Pflanzenmaterial liefern. Wer „studienbasiert“ oder „wissenschaftlich anerkannt“ liest, sollte fragen: Welche Studie, und mit welchem Produkt?</p>

          <section id="tierarzt" className="fp-box vt-warn">
            <h2>Silvester, Gewitter, Reise, Alltag: Wann der Tierarzt gefragt ist</h2>
            <p>Ein Snack kann ein Baustein sein, mehr aber nicht. Ein Hund, der bei Silvester oder Gewitter zittert, sich verkriecht, hechelt oder fliehen will, leidet. Hier gehört die Abklärung in die Tierarztpraxis. Praktische Alltagstipps: <Link href="/blog/hund-geraeuschempfindlich-alltag">Hund hat Angst vor Geräuschen</Link>.</p>
            <p>Aussagen wie „schnelle Ergebnisse“ oder Angaben zu einer Wirkung über längere Zeit sind Herstelleraussagen und keine erwiesene Wirkdauer.</p>
            <ul>
              <li><strong>Silvester:</strong> Rückzugsort einrichten, bei früherer Panik frühzeitig mit der Tierarztpraxis sprechen.</li>
              <li><strong>Gewitter:</strong> Nicht planbar, ein eingeübter Rückzugsort zählt mehr als ein Snack auf Zuruf.</li>
              <li><strong>Reise:</strong> Vorher ausprobieren, wie der Hund auf ein neues Produkt reagiert.</li>
              <li><strong>Alltag und Alleinbleiben:</strong> Ursachen klären; Training und Beschäftigung sind die Basis.</li>
              <li><strong>Medikamente:</strong> Vor der Gabe eines Ergänzungsfutters mit Kräutern oder Tryptophan den Tierarzt fragen.</li>
            </ul>
          </section>

          <section id="fazit" className="fp-box vt-fazit">
            <h2>Fazit: Beruhigungsmittel für Hunde im Test Dezember 2026 – viel Versprechen, wenig Beleg</h2>
            <p>Im Vergleich „Beruhigungsmittel für Hunde im Test“ liegen alle drei Produkte nach vorläufiger Wertung im roten Bereich: DOG1 Relax Snack mit 40 von 100 Punkten (Note 4,6 · mangelhaft, unbestätigt), mammaly Relax Time mit 45 Punkten (Note 4,4 · ausreichend) und Tierliebhaber Chillout Drops mit 35 Punkten (Note 4,9 · mangelhaft, unbestätigt). Eine Rangfolge leiten wir daraus nicht ab; die Wertungen sind kein endgültiges Gesamtergebnis, solange die Packungsprüfungen offen sind.</p>
            <p><strong>Kurz gesagt</strong></p>
            <ul>
              <li>Alle drei sind Ergänzungsfuttermittel, alle drei vorläufig Rot.</li>
              <li>DOG1 zeigt eine Produktgrafik mit Krankheitsbezug und ein DLG-Badge ohne verlinkten Prüfbescheid.</li>
              <li>mammaly deklariert vollständig; das DLG-Qualitätssiegel ist kein Wirksamkeitsnachweis.</li>
              <li>Tierliebhaber wirbt mit Aussagen, die wir für krankheitsbezogen halten.</li>
            </ul>
            <p>Nach unserer Einschätzung verkauft diese Produktgruppe vor allem ein Gefühl: die Hoffnung, dass ein Snack die Nacht rettet. Die Deklarationen zeigen Tryptophan, Kräuter und Pilze, die Studienlage zeigt wenig Belastbares. Wer seinem Hund an Silvester wirklich helfen will, beginnt am besten mit einem ruhigen Rückzugsort und, wenn nötig, mit dem Tierarzt. Der Snack ist dann allenfalls die Beilage.</p>
          </section>

          <section id="detail" className="fp-box vt-detail">
            <h2>Bewertung im Detail</h2>
            <details className="vt-acc">
              <summary>Vorläufige Punktetabelle (alphabetisch, keine Rangfolge)</summary>
              <p>Alle drei Produkte nach derselben aktuellen 5-Kriterien-Ergänzungsfutter-Methodik. {PREIS_HINWEIS}</p>
              <div className="vt-scroll" tabIndex={0} role="region" aria-label="Tabelle, horizontal scrollbar">
              <table>
                <thead><tr><th>Status</th><th>Produkt (ASIN)</th><th>Auswahl /20</th><th>Dosierung /30</th><th>Werbung /20</th><th>Träger /15</th><th>Transparenz /15</th><th>Summe</th><th>Deckel</th><th>Vorläufig</th><th>Ampel</th><th>Note</th><th>Affiliate</th></tr></thead>
                <tbody>
                  {PRODUKTE.map((p) => {
                    const k = p.kriterien;
                    return (
                      <tr key={p.slug}><td>{p.statusLang}</td><td>{p.name} ({p.asin})</td><td>{k[0].punkte}</td><td>{k[1].punkte}</td><td>{k[2].punkte}</td><td>{k[3].punkte}</td><td>{k[4].punkte + k[5].punkte} ({k[4].punkte} + {k[5].punkte})</td><td>{p.summe}</td><td>{p.deckelKurz}</td><td><strong>{p.summe}</strong></td><td>Rot</td><td>{p.note} · {p.notenwort}</td><td>nein</td></tr>
                    );
                  })}
                </tbody>
              </table>
              </div>
              <p>Alphabetisch nach Marke, keine Rangfolge. Die Wertungen sind vorläufig und kein endgültiges Gesamtergebnis.</p>
              <p>Notenberechnung (linear zwischen den Ankern 51 = 4,0 und 34 = 5,0): 40 → 4,65 → 4,6 · 45 → 4,35 → 4,4 · 35 → 4,94 → 4,9.</p>
            </details>
            <details className="vt-acc">
              <summary>Tagesdosis, Tageskosten und Reichweite</summary>
              <p>Eigene Berechnung nach Hersteller-Fütterungsempfehlung (Amazon.de Deutschland, {STAND}).</p>
              <div className="vt-scroll" tabIndex={0} role="region" aria-label="Tabelle, horizontal scrollbar">
              <table>
                <thead><tr><th>Produkt</th><th>10 kg</th><th>20 kg</th><th>30 kg</th><th>40 kg</th></tr></thead>
                <tbody>
                  <tr><td>DOG1 Relax Snack (1 Snack je 5 kg)</td><td>{dog1.tagesdosis.kg10}</td><td>{dog1.tagesdosis.kg20}</td><td>{dog1.tagesdosis.kg30}</td><td>{dog1.tagesdosis.kg40}</td></tr>
                  <tr><td>mammaly Relax Time 120er</td><td>{mammaly.tagesdosis.kg10}</td><td>{mammaly.tagesdosis.kg20}</td><td>{mammaly.tagesdosis.kg30}</td><td>{mammaly.tagesdosis.kg40}</td></tr>
                  <tr><td>Tierliebhaber Chillout Drops</td><td>{tier.tagesdosis.kg10}</td><td>{tier.tagesdosis.kg20}</td><td>{tier.tagesdosis.kg30}</td><td>{tier.tagesdosis.kg40}</td></tr>
                </tbody>
              </table>
              </div>
              <p>Einordnung: Die Tageskosten hängen von Stückzahl und Fütterungsempfehlung ab. Bei DOG1 ist die Packungsprüfung (Nettomasse 280 g auf dem Etikett) noch offen; bei mammaly weichen 350 g (Hersteller, DLG-Bescheid) und 325 g (Amazon-Grundpreis) ab, was Stückzahl, Tageskosten und Reichweite aber nicht verändert. Die Kosten sagen nichts über eine Wirkung aus.</p>
              <p><strong>Alle drei vorläufig Rot.</strong> Deshalb gibt es keinen Affiliate-Link und keinen Affiliate-Tag.</p>
            </details>
            <details className="vt-acc">
              <summary>Gemeinsame Bewertungsbasis</summary>
              <ul>
                <li><strong>Hauptwirkstoff aller drei Produkte: L-Tryptophan.</strong> Evidenz beim Hund widersprüchlich (Sofyan 2024, <em>Veterinary Evidence</em>: Bosch et al. 2009 ohne insgesamt signifikanten Effekt; Kato et al. 2012 mit Kombination aus Alpha-Casozepin und L-Tryptophan, ohne signifikanten Cortisol-Unterschied). → Band „widersprüchliche Studienlage“ (11–16), Ausgangswert <strong>12/20</strong>.</li>
                <li><strong>Abzug je beigemischtem Stoff ohne Beleg: −1.</strong></li>
                <li><strong>Dosierung:</strong> keine Referenzdosis für L-Tryptophan oder andere Beruhigungsstoffe → höchstens 10 Punkte; bei angegebener Menge 10/30.</li>
                <li><strong>Transparenz – Unterlagen:</strong> nach öffentlich zugänglichen Angaben. Fehlende Labor-Nachweise, Chargen- oder Stabilitäts-CoA werden gemäß Regel vom 21.12.2026 weder kritisiert noch abgezogen.</li>
                <li>Keine Wirksamkeitsaussage allein aus Preisen oder Zutaten.</li>
              </ul>
            </details>
            <details className="vt-acc">
              <summary>Wirkstoffmengen pro Tag (20-kg-Hund, laut DOG1-Update-Dossier)</summary>
              <div className="vt-scroll" tabIndex={0} role="region" aria-label="Tabelle, horizontal scrollbar">
              <table>
                <thead><tr><th>Bestandteil</th><th>DOG1 Relax Snack (4 Snacks, 8 g)</th><th>mammaly Relax Time (4 Snacks)</th><th>Tierliebhaber Chillout Drops (6 Drops)</th></tr></thead>
                <tbody>
                  {WIRKSTOFFE_20KG.map((w) => (
                    <tr key={w.stoff}><td>{w.stoff}</td><td>{w.dog1}</td><td>{w.mammaly}</td><td>{w.tierliebhaber}</td></tr>
                  ))}
                </tbody>
              </table>
              </div>
            </details>
          </section>

          <section id="faq" className="fp-box vt-faq">
            <h2>Häufige Fragen</h2>
            {FAQ.map((f) => (
              <details key={f.question} className="vt-acc">
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </section>

          <section className="fp-box vt-sources">
            <h2>Transparenz und Quellen</h2>
            <details className="vt-acc">
              <summary>Transparenzhinweis</summary>
              <p>Die Bewertung erfolgt ohne Auftrag und ohne Bezahlung durch die Hersteller auf Basis öffentlich zugänglicher Angaben (Stand {STAND}); eigene Labor- oder Praxistests wurden nicht durchgeführt. Die interne Prüfung möglicher geschäftlicher Beziehungen läuft vor Go-live noch. Die Betriebsnummer 07 317 000 0422, die bei Tierliebhaber und DOG1 genannt wird, gehört zur Natural Petfood Manufacture GmbH (NaPeMa, Pirmasens); sie ist ein öffentlicher Hinweis auf dieselbe Produktionsstätte bzw. Lohnherstellung, aber keine Bestätigung einer gesellschaftsrechtlichen Verbindung. Dieser Vergleich enthält keine Affiliate-Links.</p>
            </details>
            <details className="vt-acc">
              <summary>Quellen</summary>
              <ol>
                {QUELLEN.map((q) => (
                  <li key={q.text}>
                    {q.href ? (q.href.startsWith("/") ? <Link href={q.href}>{q.text}</Link> : <a href={q.href} target="_blank" rel="noopener noreferrer nofollow">{q.text}</a>) : q.text}
                  </li>
                ))}
              </ol>
              <p>Alle Preise und Bewertungen: Stand {STAND}.</p>
            </details>
          </section>
        </div>
      </div>
    </article>
  );
}
