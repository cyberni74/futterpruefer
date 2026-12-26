import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { AuthorCredit } from "@/components/author-credit";
import { contentAuthor } from "@/lib/attribution";
import { faqPageJsonLd } from "@/lib/faq-schema";
import { productReviewJsonLd } from "@/lib/review-schema";
import { DEFAULT_OG_IMAGE, SITE, absoluteUrl } from "@/lib/site";
import { FAQ, H1, META_DESCRIPTION, META_TITLE, PATH, PREIS_HINWEIS, PRODUKTE, PUBLISHED_ISO, QUELLEN, STAND, WIRKSTOFFE_20KG, type Produkt } from "@/lib/vergleich/beruhigungsmittel-hund";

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


function RotChip() {
  return <span className="inline-flex items-center rounded-full bg-bad-soft px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide text-bad">Rot</span>;
}

function productLd(p: Produkt) {
  const full = productReviewJsonLd({
    brand: p.marke,
    productName: p.kurz,
    categoryName: "Ergänzungsfuttermittel für Hunde",
    totalScore: p.summe,
    verdict: p.verdict,
    publishedAt: new Date(PUBLISHED_ISO),
    updatedAt: new Date(PUBLISHED_ISO),
    authorSlug: null,
    images: [],
    pros: [],
    cons: [],
    asin: p.asin,
  });
  const rest = Object.fromEntries(Object.entries(full).filter(([k]) => k !== "@context")) as Omit<typeof full, "@context">;
  // Name ohne doppelte Marke („ADAPTIL EXPRESS CALM by ADAPTIL Chews“).
  return { ...rest, name: p.kurz, review: { ...rest.review, name: `${p.kurz} im Test` } };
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
    itemListOrder: "https://schema.org/ItemListOrderDescending",
    numberOfItems: PRODUKTE.length,
    itemListElement: PRODUKTE.map((p) => ({ "@type": "ListItem", position: p.platz, item: productLd(p) })),
  };
}

function KriterienTabelle({ p }: { p: Produkt }) {
  return (
    <table>
      <thead><tr><th>Kriterium</th><th>Punkte</th><th>Begründung</th></tr></thead>
      <tbody>
        {p.kriterien.map((k) => (
          <tr key={k.name}><td>{k.name}</td><td>{k.punkte}/{k.max}</td><td>{k.text}</td></tr>
        ))}
        <tr><td><strong>Summe</strong></td><td><strong>{p.summe}</strong></td><td>Rot · Note {p.note} · {p.notenwort}</td></tr>
      </tbody>
    </table>
  );
}

function DosisTabelle({ p, einheit }: { p: Produkt; einheit: string }) {
  const hatTheanin = p.dosis.some((d) => d.theanin);
  return (
    <table>
      <thead><tr><th>Hund</th><th>{einheit}/Tag</th><th>Menge</th><th>L-Tryptophan/Tag</th>{hatTheanin ? <th>L-Theanin/Tag</th> : null}<th>€/Tag</th><th>Reichweite</th></tr></thead>
      <tbody>
        {p.dosis.map((d) => (
          <tr key={d.hund}><td>{d.hund}</td><td>{d.stueck.split(" ")[0]}</td><td>{d.menge}</td><td>{d.tryptophan}</td>{hatTheanin ? <td>{d.theanin}</td> : null}<td>{d.eurTag}</td><td>{d.reichweite}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

export default function BeruhigungsmittelHundPage() {
  const faqLd = faqPageJsonLd(FAQ);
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
        <ol className="mt-5 grid gap-3 sm:grid-cols-3">
          {PRODUKTE.map((p) => (
            <li key={p.slug} className="rounded-2xl border border-border bg-surface p-4">
              <p className="text-xs font-bold text-muted">Platz {p.platz}</p>
              <p className="mt-1 text-sm font-extrabold leading-snug">{p.kurz}</p>
              <p className="mt-2 flex items-baseline gap-2"><span className="text-3xl font-extrabold tabular-nums">{p.summe}</span><span className="text-sm text-muted">/ 100</span><RotChip /></p>
              <p className="mt-1 text-xs text-muted">Note {p.note} · {p.notenwort}</p>
            </li>
          ))}
        </ol>
      </header>

      <div className="prose-fp mt-8">
        <p>„Beruhigungsmittel für Hunde – Keep Calm, eat Chillout Drops“: So überschreibt Tierliebhaber seine Produktseite (abgerufen am {STAND}). Kurz vor Silvester landen solche Snacks besonders gern im Einkaufswagen. Wir haben die drei meistverkauften Kauartikel der Amazon.de-Kategorie „Entspannungs- &amp; Anti-Stress-Mittel für Hunde“ nach unserer Ergänzungsfutter-Methodik verglichen: Keiner kommt über 45 von 100 Punkten.</p>

        <aside aria-label="Das Wichtigste in Kürze" className="rounded-2xl border border-border bg-bg-soft p-4">
          <p><strong>📌 Das Wichtigste in Kürze</strong></p>
          <ul>
            <li><strong>Bestplatziert:</strong> mammaly Relax Time, 120 Snacks – 45/100 Punkte, Rot, Note 4,4 · ausreichend.</li>
            <li><strong>Platz 2:</strong> EXPRESS CALM by ADAPTIL Chews – 43/100 Punkte, Rot, Note 4,5 · ausreichend.</li>
            <li><strong>Platz 3:</strong> Tierliebhaber Chillout Drops – 35/100 Punkte, Rot, Note 4,9 · mangelhaft.</li>
            <li>Zu keinem der drei Produkte haben wir eine peer-reviewte Studie zur konkreten Rezeptur gefunden.</li>
            <li>Bei echter Panik vor Feuerwerk oder Gewitter gehört der Hund in die Tierarztpraxis, nicht nur zum Snack.</li>
          </ul>
        </aside>

        <nav aria-label="Inhalt">
          <p><strong>Inhalt</strong></p>
          <ol>
            <li><a href="#so-verglichen">So haben wir verglichen</a></li>
            <li><a href="#ergebnisse">Die Ergebnisse im Direktvergleich</a></li>
            <li><a href="#mammaly">mammaly Relax Time</a></li>
            <li><a href="#adaptil">EXPRESS CALM by ADAPTIL Chews</a></li>
            <li><a href="#tierliebhaber">Tierliebhaber Chillout Drops</a></li>
            <li><a href="#studienlage">Studienlage: Rezeptur gegen Einzelzutat</a></li>
            <li><a href="#tierarzt">Silvester, Gewitter, Reise, Alltag: Wann der Tierarzt gefragt ist</a></li>
            <li><a href="#fazit">Fazit</a></li>
            <li><a href="#detail">Bewertung im Detail</a></li>
            <li><a href="#faq">Häufige Fragen</a></li>
          </ol>
        </nav>

        <h2>Drei Snacks, ein Versprechen: Ruhe auf Zuruf</h2>
        <p>Silvester, Gewitter, die Autofahrt zum Urlaub: Für jeden dieser Momente gibt es inzwischen einen Snack, der Gelassenheit verspricht. Rechtlich sind alle drei Produkte Ergänzungsfuttermittel für Hunde, keine Arzneimittel. Das Wort „Beruhigungsmittel“ stammt aus der Werbung, nicht vom Etikett.</p>
        <p>Ausgewählt haben wir nach dem Verkaufsrang der Kauartikel auf Amazon.de (Stand {STAND}, Lieferort 74379 Ingersheim). Tropfen, Sprays, Pulver und Halsbänder blieben außen vor, ebenso die kleinere 60er-Dose von mammaly, damit jede Marke nur einmal vorkommt.</p>

        <h2 id="so-verglichen">So haben wir verglichen</h2>
        <p>Alle drei Produkte haben wir nach derselben aktuellen <Link href="/methodik/ergaenzungsfutter">Ergänzungsfutter-Methodik</Link> mit fünf Kriterien bewertet: Auswahl der Wirkstoffe (20 Punkte), Dosierung (30), Werbeaussagen (20), Trägerqualität (15) und Transparenz (15). Grundlage sind die veröffentlichten Deklarationen und Herstellerangaben vom {STAND}. Eigene Labor- oder Fütterungsversuche haben wir nicht durchgeführt.</p>
        <p>Der Preis zählt nicht in die Punkte, die Tageskosten nennen wir trotzdem. Wer wissen möchte, wie wir Ergänzungsfutter grundsätzlich einordnen, findet das im Ratgeber <Link href="/blog/ergaenzungsfutter-bewerten-hund-katze">Ergänzungsfutter bewerten</Link>.</p>

        <h2 id="ergebnisse">Die Ergebnisse im Direktvergleich</h2>
        <table>
          <thead><tr><th>Platz</th><th>Produkt</th><th>Punkte</th><th>Ampel</th><th>Note</th><th>€/Tag 10 kg</th><th>€/Tag 20 kg</th><th>€/Tag 30 kg</th></tr></thead>
          <tbody>
            {PRODUKTE.map((p) => (
              <tr key={p.slug}><td>{p.platz}</td><td>{p.name}</td><td>{p.summe}</td><td>Rot</td><td>{p.note} · {p.notenwort}</td><td>{p.eurTag.kg10}</td><td>{p.eurTag.kg20}</td><td>{p.eurTag.kg30}</td></tr>
            ))}
          </tbody>
        </table>
        <p><em>{PREIS_HINWEIS}</em></p>
        <p>Das Feld liegt eng beieinander, und zwar im roten Bereich. Den Abstand machen vor allem die Werbeaussagen und die Transparenz. Beim Preis liegt Tierliebhaber vorn, bei der Deklaration mammaly. Ein Produkt, das Rezeptur, Belege und Werbung zusammenbringt, ist in diesem Trio nicht dabei.</p>

        <h2 id="mammaly">mammaly Relax Time: Die vollständigste Deklaration, aber Baldrian als Randnotiz</h2>
        <p>mammaly Relax Time erreicht <strong>45 von 100 Punkten</strong>, Ampel Rot, Note 4,4 · ausreichend. ASIN B09YCYN89Y, 120 Snacks, 37,99 €.</p>
        <table>
          <thead><tr><th>Angabe</th><th>mammaly Relax Time (mammaly.de, {STAND})</th></tr></thead>
          <tbody>
            <tr><td>Zusammensetzung</td><td>Reismehl, pflanzliches Glycerin, hydrolysierte Hühnerleber gemahlen 10 %, <Link href="/lexikon/bierhefe">Bierhefe</Link>, Melissenblätter gemahlen 5 %, Hefenerzeugnisse (BIOLEX® MB40) 2,2 %, Geflügelfett, Algenöl (Veramaris®), Zichorienwurzel gemahlen 1,4 %, Kaseinat 0,7 %, Baldrianwurzel gemahlen 0,4 %</td></tr>
            <tr><td>Zusatzstoffe je kg</td><td>L-Tryptophan (3c441) 43.100 mg, Beta-Carotin 300 mg, Vitamin E 9 mg, <em>Bacillus velezensis</em> (4b1820) 3,4 × 10¹⁰ KBE, Konservierungsmittel (Einzelstoff nicht deklariert)</td></tr>
            <tr><td>Analytik</td><td>Rohprotein 16,6 %, Rohfett 5,4 %, Rohasche 4,4 %, Rohfaser 0,5 %, Feuchtigkeit 25,4 %</td></tr>
            <tr><td>Nicht deklariert</td><td>Menge des Algenöls; Einzelstoff des Konservierungsmittels; Alpha-Casozepin-Gehalt des Kaseinats</td></tr>
          </tbody>
        </table>
        <p>Lob verdient die Deklaration: Feuchtigkeit, Tryptophanmenge und Kräuteranteile stehen dabei. Die Herstellerseite nennt 350 g für die 120 Snacks, der Amazon-Grundpreis rechnet mit 325 g. Für Stückzahl, Tageskosten und Reichweite spielt das keine Rolle, für die Grammmenge pro Snack schon.</p>
        <p>Dann der Baldrian. Im Amazon-Titel wird er hervorgehoben, in der Zutatenliste steht er mit 0,4 % an letzter Stelle. Ein 20-kg-Hund bekommt davon am Tag rund 47 mg (eigene Berechnung). Das ist wenig Kraut für ein großes Wort.</p>
        <p>Beim Kaseinat (0,7 %) bleibt offen, ob es sich um ein Alpha-Casozepin-Hydrolysat handelt, wie es in Studien untersucht wurde. Deklariert ist nur „Kaseinat“.</p>
        <p>In der Werbung steht „Studienbasiert“ und „beruhigt und entspannt bei Angst und Stress“, außerdem „unterstützt emotionale Ausgeglichenheit bei Reizbarkeit und Aggression“ (mammaly.de, {STAND}). Eine Studie zu diesem Produkt haben wir nicht gefunden; die Zahl „über 80 %“ stammt laut Herstellerfußnote aus einer eigenen Kundenbefragung. Aggression kann zudem eine Ursache haben, die ein Snack nicht klärt. Mehr zu den Werbeaussagen der Marke steht in unserem Beitrag <Link href="/blog/mammaly-firma-werbeaussagen">mammaly: Firma und Werbeaussagen</Link>.</p>
        <p><strong>Tagesdosis:</strong> bis 10 kg 2 Snacks, 10–25 kg 4 Snacks, ab 25 kg 8 Snacks. Ein 30-kg-Hund kostet damit 2,53 € pro Tag, die Dose reicht 15 Tage.</p>
        <p><strong>Was zeigen Erfahrungen mit mammaly Relax Time?</strong> Auf Amazon.de steht das Produkt bei 4,2 von 5 Sternen (809 Bewertungen, gemeinsam mit der 60er-Variante; Stand {STAND}). Solche Bewertungen sind Einzelmeinungen von Käufern, kein Wirkungsnachweis.</p>
        <blockquote><p>Hinweis zum älteren Einzeltest: Unser <Link href="/ergaenzungsfuttermittel-hund/mammaly-relax-time-test">Einzeltest mammaly Relax Time</Link> vom 16.10.2026 kam auf 53/100 Punkte (Gelb). Er wurde nach den sechs Kriterien bewertet. Punktzahlen nach sechs und nach fünf Kriterien lassen sich nicht direkt vergleichen (<Link href="/methodik">Methodik</Link>). Der Einzeltest bleibt unverändert.</p></blockquote>

        <h2 id="adaptil">EXPRESS CALM by ADAPTIL Chews: Großer Markenname, kleine Theanin-Menge</h2>
        <p>EXPRESS CALM by ADAPTIL Chews erreicht <strong>43 von 100 Punkten</strong>, Ampel Rot, Note 4,5 · ausreichend. ASIN B0HJHF7PZS, 30 Stück, 24,99 €. Es handelt sich um ein Ergänzungsfuttermittel von Ceva, nicht um ein Arzneimittel und nicht um das Pheromon-Halsband der Marke.</p>
        <table>
          <thead><tr><th>Angabe</th><th>ADAPTIL Chews (Tierarzt24.de / Newpharma.de, {STAND})</th></tr></thead>
          <tbody>
            <tr><td>Zusammensetzung</td><td>Gemahlene Kichererbsen, gemahlene <Link href="/lexikon/suesskartoffel">Süßkartoffeln</Link>, Tapiokastärke, Kokosglycerin, hydrolysierte Geflügelproteine, inaktive Hefen, Natriumchlorid, Kokosöl, zellfreier probiotischer Überstand (2,5 %), weißer destillierter Essig (gepuffert), Rapsöl</td></tr>
            <tr><td>Zusatzstoffe je kg</td><td>L-Tryptophan 29.400 mg, Vitamin B1 4.900 mg, Grüntee-Extrakt 15.000 mg (davon L-Theanin 6.000 mg), Zitronensäure 8.300 mg</td></tr>
            <tr><td>Analytik</td><td>Rohprotein 14 %, Rohfett 12,5 %, Rohasche 2,1 %, Rohfaser 1,7 %; Feuchtigkeit nicht deklariert</td></tr>
            <tr><td>Nicht deklariert</td><td>GABA-Menge in mg; Feuchtigkeit</td></tr>
          </tbody>
        </table>
        <p>Positiv fällt auf, was der Anbieter ausdrücklich ausschließt: Die Chews sind nicht zur Behandlung von Aggressionsverhalten bestimmt, nicht für trächtige oder säugende Hündinnen und erst ab 12 Monaten gedacht. Solche Grenzen nennt nicht jede Werbung.</p>
        <p>Schwieriger wird es bei den Angaben. Auf adaptil.de wird beim ausgewählten Produkt „Chews“ die Deklaration der Creme-Variante angezeigt, mit 87 % Feuchtigkeit ({STAND}). Die Chews-Deklaration fanden wir übereinstimmend bei Fachhändlern. Beim Gewicht nennen europäische Fachhändler 90 g für 30 Chews, der Amazon-Grundpreis rechnet mit 60 g.</p>
        <p>Und das GABA: Beworben wird „GABA natürlichen Ursprungs“, deklariert ist „zellfreier probiotischer Überstand (2,5 %)“ ohne Mengenangabe. Wie viel GABA ein Hund bekommt, lässt sich damit nicht nachprüfen. Die Aussage „in wissenschaftlich belegten Mengen“ bleibt deshalb für uns nicht überprüfbar. Eine peer-reviewte Studie zu dieser Chews-Rezeptur haben wir nicht gefunden; die Studien zur Marke ADAPTIL betreffen vor allem die Pheromon-Produkte.</p>
        <p>Beim L-Theanin liefert ein 20-kg-Hund je nach Gewichtsbasis 24 bis 36 mg am Tag (eigene Berechnung). In der placebokontrollierten Studie von Araujo et al. (2010) waren es 100 mg am Tag.</p>
        <p><strong>Tagesdosis:</strong> 4–15 kg 1 Chew, 15–30 kg 2 Chews, über 30 kg 3 Chews; mindestens 30 Minuten vor dem erwarteten Ereignis.</p>
        <p><strong>Was zeigen Erfahrungen mit EXPRESS CALM by ADAPTIL Chews?</strong> Amazon.de nennt 3,9 von 5 Sternen bei 1.038 Bewertungen (Stand {STAND}). Das sind Käufermeinungen, keine kontrollierte Prüfung.</p>

        <h2 id="tierliebhaber">Tierliebhaber Chillout Drops: Viele Kräuter, große Worte</h2>
        <p>Tierliebhaber Chillout Drops erreicht <strong>35 von 100 Punkten</strong>, Ampel Rot, Note 4,9 · mangelhaft. ASIN B0BXB66DTY, 350 g (ca. 160 Drops), 23,90 €.</p>
        <table>
          <thead><tr><th>Angabe</th><th>Chillout Drops (tierliebhaber.de, {STAND})</th></tr></thead>
          <tbody>
            <tr><td>Zusammensetzung</td><td>Hirse, Pflanzliches Glycerin, <Link href="/blog/insektenprotein-hundefutter">Insektenproteine</Link> aus Hermetia-Larven (10 %), Baldrian (3 %), Melisse (3 %), Johanniskraut (3 %), Anis (3 %), Fenchel (2,5 %), Lavendel (1,5 %), Kümmel (1,5 %), Lecithin, Hagebutte, Hopfen, Passionsblume, Insektenfett (Hermetia illucens), Rosmarin</td></tr>
            <tr><td>Zusatzstoffe</td><td>L-Tryptophan (3c440) 40.000 mg (Bezugsgröße nicht angegeben)</td></tr>
            <tr><td>Analytik</td><td>Rohprotein 16 %, Rohfett 6 %, Rohfaser 4 %, Rohasche 6 %; Feuchtigkeit nicht deklariert</td></tr>
            <tr><td>Nicht deklariert</td><td>Mengen von Hopfen, Passionsblume, Hagebutte und Rosmarin; Feuchtigkeit</td></tr>
          </tbody>
        </table>
        <p>Die Kräuterliste liest sich wie ein Apothekergarten: neun Pflanzen neben dem Tryptophan. Für Baldrian, Johanniskraut, Hopfen, Passionsblume und die übrigen haben wir keine kontrollierten klinischen Studien zur oralen Einzelgabe beim Hund gefunden. Nach unserer Methodik kostet jeder beigemischte Stoff ohne Beleg Punkte. So wird aus der Fülle ein Abzug.</p>
        <p>Gut ist der Sicherheitshinweis des Herstellers: „Bei gleichzeitiger Gabe von Medikamenten sollte vor der Fütterung ein Tierarzt befragt werden. Unsere Chillout-Produkte enthalten Kräuter, die die Wirkung von Medikamenten verstärken können.“ Das ist fair und wichtig, gerade wegen des Johanniskrauts.</p>
        <p>Weniger klar sind die Anwendungshinweise. Die Tabelle rät zur Gabe „am besten 14 Tage vor der Stresssituation“, der Text weiter unten nennt „4 bis 5 Tage“. An einer Stelle heißt es „Nicht für eine dauerhafte Fütterung geeignet“, an anderer „Unsere Drops können auch dauerhaft gefüttert werden“.</p>
        <p>Die Werbung geht deutlich weiter als ein Ergänzungsfutter tragen kann. Auf der Produktseite steht, Johanniskraut fungiere „als Arznei gegen depressive Zustände bei Vierbeinern“, die Drops ermöglichten „eine Behandlung von Angstzuständen und Stress beim Hund ohne chemische Arzneimittel“, und es wirkt „stimmungsaufhellend, beruhigend, krampflösend, schmerzstillend und kräftigend“ (tierliebhaber.de, {STAND}). Nach unserer Einschätzung sind das Aussagen mit Krankheitsbezug, die für ein Ergänzungsfuttermittel nicht passen (Art. 13 Abs. 3 VO (EG) Nr. 767/2009). Außerdem ist von „Baldrian-Extrakte[n]“ die Rede, deklariert ist „Baldrian (3 %)“. Wie man solche Aussagen erkennt, zeigt unser Beitrag <Link href="/blog/irrefuehrende-werbung-tierfutter-erkennen">Irreführende Werbung bei Tierfutter erkennen</Link>.</p>
        <p><strong>Tagesdosis (Tabelle):</strong> bis 10 kg 4 Drops, bis 20 kg 6 Drops, bis 35 kg 8 Drops. Damit ist Tierliebhaber pro Tag am günstigsten: 0,60 € bei 10 kg, 1,20 € bei 30 kg.</p>
        <p><strong>Was zeigen Erfahrungen mit Tierliebhaber Chillout Drops?</strong> Amazon.de nennt 4,3 von 5 Sternen bei 338 Bewertungen (Stand {STAND}). Auch das sind Einzelmeinungen.</p>
        <blockquote><p><strong>Hinweis zum älteren Einzeltest:</strong> Unser <Link href="/ergaenzungsfuttermittel-hund/tierliebhaber-chillout-drops">Einzeltest Tierliebhaber Chillout Drops</Link> (28.09.2026, aktualisiert 16.10.2026) kam auf 43/100 Punkte, Rot, nach Methodik Version 1 mit sechs Kriterien. Dieser Vergleich bewertet nach der aktuellen Ergänzungsfutter-Methodik mit fünf Kriterien. Die beiden Punktzahlen beruhen auf unterschiedlichen Kriterien und lassen sich nicht direkt vergleichen. Der Einzeltest bleibt unverändert.</p></blockquote>

        <h2 id="studienlage">Studienlage: Die Rezeptur ist nicht die Einzelzutat</h2>
        <p>Zu keinem der drei Produkte haben wir eine peer-reviewte Studie zur konkreten Rezeptur gefunden (Recherche am {STAND}). Was Hersteller an Studien nennen, betrifft Einzelzutaten oder andere Produkte.</p>
        <p>Für L-Tryptophan, den gemeinsamen Hauptwirkstoff, hat Sofyan (2024) in <em>Veterinary Evidence</em> die Studienlage geprüft. Von zwei geeigneten Studien fand eine keinen signifikanten Effekt, die andere zeigte niedrigere Angstwerte nach Einschätzung der Halter, aber keinen Unterschied beim Cortisol. Das Fazit: Tryptophan allein reiche als Behandlung nicht aus, um Angst bei erwachsenen Hunden zu verringern.</p>
        <p>Für L-Theanin gibt es einzelne Hundestudien, für oral gegebenes GABA nur eine Pilotstudie mit vier Hunden. Für die Kräuter ist die Lage dünn: Eine kontrollierte Studie an Beagles untersuchte einen Melissen-Extrakt mit 200 mg je kg Körpergewicht, ein Vielfaches dessen, was die Snacks an Pflanzenmaterial liefern. Studien zu den fertigen Rezepturen haben wir nicht gefunden. Wer also „studienbasiert“ liest, sollte fragen: Welche Studie, und mit welchem Produkt?</p>

        <h2 id="tierarzt">Silvester, Gewitter, Reise, Alltag: Wann der Tierarzt gefragt ist</h2>
        <p>Ein Snack kann ein Baustein sein, mehr aber nicht. Gerade bei Silvester und Gewitter ist der Unterschied wichtig: Ein Hund, der zittert, sich verkriecht, hechelt oder fliehen will, leidet. Hier gehört die Abklärung in die Tierarztpraxis, denn bei ausgeprägter Geräuschangst gibt es tierärztliche Möglichkeiten, die ein Ergänzungsfutter nicht ersetzt. Praktische Alltagstipps haben wir im Ratgeber <Link href="/blog/hund-geraeuschempfindlich-alltag">Hund hat Angst vor Geräuschen</Link> gesammelt.</p>
        <ul>
          <li><strong>Silvester:</strong> Rückzugsort einrichten, frühzeitig mit der Tierarztpraxis sprechen, wenn der Hund in den Vorjahren panisch reagiert hat.</li>
          <li><strong>Gewitter:</strong> Nicht planbar, deshalb zählt ein eingeübter Rückzugsort mehr als ein Snack auf Zuruf.</li>
          <li><strong>Reise:</strong> Vorher ausprobieren, wie der Hund auf ein neues Produkt reagiert, und Pausen einplanen.</li>
          <li><strong>Alltag und Alleinbleiben:</strong> Ursachen klären; Training und Beschäftigung sind die Basis.</li>
          <li><strong>Medikamente:</strong> Bekommt der Hund Arzneimittel, vor der Gabe eines Ergänzungsfutters mit Kräutern oder Tryptophan den Tierarzt fragen.</li>
        </ul>

        <h2 id="fazit">Fazit: Beruhigungsmittel für Hunde im Test Dezember 2026 – viel Versprechen, wenig Beleg</h2>
        <p>Bestplatziert ist mammaly Relax Time mit 45 von 100 Punkten (Rot, Note 4,4 · ausreichend), knapp vor EXPRESS CALM by ADAPTIL Chews mit 43 Punkten (Rot, Note 4,5 · ausreichend); Tierliebhaber Chillout Drops kommt auf 35 Punkte (Rot, Note 4,9 · mangelhaft).</p>
        <aside aria-label="Kurz gesagt" className="rounded-2xl border border-border bg-bg-soft p-4">
          <p><strong>Kurz gesagt</strong></p>
          <ul>
            <li>Alle drei sind Ergänzungsfuttermittel, keines erreicht Gelb oder Grün.</li>
            <li>mammaly deklariert am vollständigsten, wirbt aber mit Baldrian, der 0,4 % ausmacht.</li>
            <li>ADAPTIL nennt klare Grenzen, lässt aber die GABA-Menge offen.</li>
            <li>Tierliebhaber ist am günstigsten pro Tag, wirbt aber mit Aussagen, die wir für krankheitsbezogen halten.</li>
          </ul>
        </aside>
        <p>Nach unserer Einschätzung verkauft diese Produktgruppe vor allem ein Gefühl: die Hoffnung, dass ein Snack die Nacht rettet. Die Deklarationen zeigen Tryptophan, Kräuter und Extrakte, die Studienlage zeigt wenig Belastbares. Wer seinem Hund an Silvester wirklich helfen will, beginnt am besten mit einem ruhigen Rückzugsort und, wenn nötig, mit dem Tierarzt. Der Snack ist dann allenfalls die Beilage.</p>

        <h2 id="detail">Bewertung im Detail</h2>
        <h3>Gemeinsame Bewertungsbasis</h3>
        <ul>
          <li><strong>Hauptwirkstoff aller drei Produkte: L-Tryptophan.</strong> Die Evidenz beim Hund ist widersprüchlich: Sofyan (2024, <em>Veterinary Evidence</em>) wertet zwei geeignete randomisierte, placebokontrollierte Studien aus. Bosch et al. (2009, n = 207) fanden keinen insgesamt signifikanten Effekt auf angstbezogenes Verhalten; Kato et al. (2012, n = 44) fanden niedrigere Angstwerte der Halter bei einem Futter mit Alpha-Casozepin <strong>und</strong> L-Tryptophan, aber keinen signifikanten Unterschied beim Cortisol-Kreatinin-Verhältnis im Urin. Fazit von Sofyan: Tryptophan als Ergänzung „is thus not enough as a sole treatment“. → Band „widersprüchliche Studienlage“ (11–16), Ausgangswert <strong>12/20</strong>.</li>
          <li><strong>Abzug je beigemischtem Stoff ohne Beleg: −1</strong> (Methodik: −1 bis −2).</li>
          <li><strong>Dosierung:</strong> Die Referenztabelle der Methodik enthält keine Referenzdosis für L-Tryptophan oder andere Beruhigungsstoffe. Auch Sofyan 2024 nennt keine wirksame Dosis. → „Keine belegte Referenzdosis: höchstens 10 Punkte“. Bei deklarierter Menge: 10/30.</li>
          <li><strong>Transparenz – Unterlagen:</strong> bewertet nach öffentlich zugänglichen Produktangaben. Fehlende Labor-Nachweise, Chargen- oder Stabilitäts-CoA werden gemäß Redaktionsregel vom 21.12.2026 weder kritisiert noch als Abzug gewertet.</li>
          <li>Notenberechnung (linear zwischen den Ankern 51 = 4,0 und 34 = 5,0): 45 → 4,35 → 4,4 · 43 → 4,47 → 4,5 · 35 → 4,94 → 4,9.</li>
        </ul>

        {PRODUKTE.map((p) => (
          <section key={p.slug} aria-labelledby={`detail-${p.slug}`}>
            <h3 id={`detail-${p.slug}`}>{p.name} – {p.summe}/100</h3>
            <KriterienTabelle p={p} />
            <p><strong>Deckelprüfung:</strong> {p.deckel}</p>
            <h4>Tagesdosis und Kosten (eigene Berechnung)</h4>
            <DosisTabelle p={p} einheit={p.slug === "mammaly" ? "Snacks" : p.slug === "adaptil" ? "Chews" : "Drops"} />
            {p.dosisHinweis ? <p>{p.dosisHinweis}</p> : null}
          </section>
        ))}

        <h3>Originaletiketten und Packungsangaben</h3>
        <ul>
          <li><strong>mammaly Relax Time</strong> (mammaly.de, {STAND}): Packung 350 g (ca. 120 Snacks) laut Hersteller; Amazon-Grundpreis rechnet mit 325 g. Stückzahl, Tageskosten und Reichweite sind davon unberührt. Die 60er-Variante (B0FLB524R7, 175 g, 27,98 €) hat die gleiche Rezeptur je Snack (2,92 g), ist aber teurer pro Tag (0,93 / 1,87 / 3,73 €) und nicht Teil der Bewertung.</li>
          <li><strong>EXPRESS CALM by ADAPTIL Chews</strong> (Tierarzt24.de / Newpharma.de, {STAND}; adaptil.de zeigt die Creme-Deklaration): Gewicht 90 g (Maxi Zoo DK) vs. 60 g (Amazon-Grundpreis 416,50 €/kg). Rechtsstatus: Ergänzungsfuttermittel, kein Arzneimittel; ab 12 Monaten und ab 4 kg; nicht für trächtige/säugende Hündinnen.</li>
          <li><strong>Tierliebhaber Chillout Drops</strong> (tierliebhaber.de, {STAND}): Hinweise: nicht für Welpen unter 4 Monaten; Tierarzt fragen bei gleichzeitiger Gabe von Medikamenten.</li>
        </ul>
        <p>Die vollständigen Zusammensetzungen, Zusatzstoffe und Analysewerte stehen in den Tabellen der Produktabschnitte oben.</p>

        <h3>Wirkstoffmengen pro Tag im Vergleich (20-kg-Hund, eigene Berechnung)</h3>
        <table>
          <thead><tr><th>Bestandteil</th><th>mammaly Relax Time (4 Snacks)</th><th>ADAPTIL Chews (2 Chews, 90 g / 60 g)</th><th>Tierliebhaber Chillout Drops (6 Drops)</th></tr></thead>
          <tbody>
            {WIRKSTOFFE_20KG.map((w) => (
              <tr key={w.stoff}><td>{w.stoff}</td><td>{w.mammaly}</td><td>{w.adaptil}</td><td>{w.tierliebhaber}</td></tr>
            ))}
          </tbody>
        </table>

        <h2>Transparenzhinweis</h2>
        <p>Die Bewertung erfolgt ohne Auftrag und ohne Bezahlung durch die Hersteller auf Basis öffentlich zugänglicher Etiketten-, Shop- und Herstellerangaben (Stand {STAND}); eigene Labor- oder Praxistests wurden nicht durchgeführt. Geschäftsbeziehungen zu den Herstellern bestehen nicht. Für die Animagus GmbH (Tierliebhaber) hat der Betreiber von Futterprüfer am 05.11.2026 bestätigt, dass in den vorangegangenen 24 Monaten keine Verbindung bestand und weder ein Auftrag noch eine Zahlung für Tests erfolgte. Dieser Vergleich enthält keine Affiliate-Links.</p>

        <h2 id="faq">Häufige Fragen</h2>
        {FAQ.map((f) => (
          <div key={f.question}>
            <h3>{f.question}</h3>
            <p>{f.answer}</p>
          </div>
        ))}

        <h2>Quellen</h2>
        <ol>
          {QUELLEN.map((q) => (
            <li key={q.text}>
              {q.href ? (q.href.startsWith("/") ? <Link href={q.href}>{q.text}</Link> : <a href={q.href} target="_blank" rel="noopener noreferrer nofollow">{q.text}</a>) : q.text}
            </li>
          ))}
        </ol>
        <p><em>Alle Preise und Bewertungen: Stand {STAND}.</em></p>
      </div>
    </article>
  );
}
