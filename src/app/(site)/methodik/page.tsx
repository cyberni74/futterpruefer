import type { Metadata } from "next";
import Link from "next/link";
import { trimMetaDescription } from "@/lib/seo";
import { EF_DECKEL } from "@/lib/ergaenzung";
import { EMPFOHLEN_AB, HARMFUL_FAIL_RATIO, METHODOLOGY_CHANGELOG, METHODOLOGY_CHANGELOG_ABGRENZUNG, METHODOLOGY_CHANGELOG_ERGAENZUNG, METHODOLOGY_CHANGELOG_NOTEN_V3, METHODOLOGY_CHANGELOG_NOTENWOERTER, METHODOLOGY_STAND, NOTENWOERTER_STAND, notenTabelle, PUBLISHED_CRITERIA, PUBLISHED_MAX_TOTAL, RATING_THRESHOLDS, type CriterionKey } from "@/lib/scoring";
import { PageShell } from "@/components/page-shell";
import { ConfidentialitySeal } from "@/components/confidentiality-seal";

export const metadata: Metadata = {
  title: "Methodik: So bewerten wir Hunde- und Katzenfutter",
  description: trimMetaDescription("Sechs Kriterien, 100 Punkte, offene Gewichtung: So prüfen wir Rohstoffe, Zusatzstoffe, Nährstoffprofil, Deklaration, Bedarfsdeckung, Preis und Werbeaussagen von Hunde- und Katzenfutter."),
  alternates: { canonical: "/methodik" },
  openGraph: { type: "article", url: "/methodik", title: "Methodik: So bewerten wir Hunde- und Katzenfutter", images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }] },
};

const SECTIONS = [
  ["grundsaetze", "Unsere Grundsätze"],
  ["kriterien", "Die sechs Kriterien im Detail"],
  ["transparenz", "Herstellerunterlagen"],
  ["gesamtnote", "Gesamtnote, Ampel und Warnsignal"],
  ["ablauf", "Ablauf einer Bewertung"],
  ["quellen", "Woher die Informationen stammen"],
  ["trockensubstanz", "Vergleichbar durch Trockensubstanz"],
  ["werbeaussagen", "Der Werbeaussagen-Check"],
  ["grenzen", "Was ein Test nicht leisten kann"],
  ["aktualisierung", "Aktualisierung und Korrekturen"],
  ["unabhaengigkeit", "Finanzierung und Hersteller"],
] as const;

const DETAIL: Record<CriterionKey, { fragen: string; punkte: string; abzug: string[] }> = {
  scoreRaw: {
    fragen: "Welche Rohstoffe stecken im Futter, wie hoch ist ihr Anteil und passen sie zur Tierart? Bei Hunden und vor allem bei Katzen zählt ein nachvollziehbarer Anteil an tierischem Eiweiß, möglichst aus klar benannten Fleischsorten.",
    punkte: "Punkte gibt es für eine offene Deklaration mit Mengenangaben, konkret benannte Fleisch- und Gemüsesorten und eine sinnvolle Rohstoffreihenfolge.",
    abzug: ["Sammelbegriffe wie „tierische Nebenerzeugnisse“ oder „pflanzliche Nebenerzeugnisse“ ohne Aufschlüsselung", "Geringer Fleischanteil bei hohem Anteil an Füllstoffen", "Rezepturen, die zur Tierart nicht passen, etwa viel Getreide oder Hülsenfrüchte bei Katzen"],
  },
  scoreHarmful: {
    fragen: "Enthält das Futter Zusätze oder Stoffe, die für Hund oder Katze ungeeignet oder überflüssig sind? Jeder Inhaltsstoff ist im Futter-Lexikon mit einer Ampel eingeordnet.",
    punkte: "Volle Punktzahl gibt es, wenn keine bedenklichen oder überflüssigen Zusätze deklariert sind und Konservierung und Antioxidation nachvollziehbar sind.",
    abzug: ["Zugesetzter Zucker, Karamell, Melasse oder Farbstoffe", "Synthetische Antioxidantien wie BHA, BHT oder Ethoxyquin", "Unspezifische Angaben zu Konservierungsstoffen, die eine Prüfung unmöglich machen", "Bekannte Rückrufe oder Auffälligkeiten bei Schadstoffprüfungen, soweit öffentlich dokumentiert"],
  },
  scoreNutrients: {
    fragen: "Stimmen Protein, Fett, Rohfaser und Rohasche, und wie sieht es bei Vitaminen und Mineralstoffen aus? Wir rechnen die analytischen Bestandteile auf die Trockensubstanz um, damit Nass- und Trockenfutter vergleichbar sind.",
    punkte: "Punkte gibt es für ein ausgewogenes Profil, das zu Tierart und Lebensphase passt, und für plausible Angaben zu Zusatzstoffen wie Vitaminen und Spurenelementen.",
    abzug: ["Auffällig hohe oder niedrige Gehalte im Verhältnis zur Tierart", "Fehlende Angaben, etwa zur Feuchtigkeit, die eine Einordnung erschweren", "Ungünstige Verhältnisse wichtiger Mineralstoffe, soweit angegeben"],
  },
  scoreDeclaration: {
    fragen: "Wie ehrlich und nachvollziehbar informiert der Hersteller? Hier fließt der Werbeaussagen-Check ein: Halten die Versprechen auf Packung und im Shop, was sie ankündigen, und sind sie aus unserer Sicht rechtlich ohne Einwand?",
    punkte: "Volle Punktzahl gibt es für klare, vollständige Angaben und Werbeaussagen, die sachlich belegt und ohne Einwand sind.",
    abzug: ["Werbeaussagen, die wir für irreführend halten, etwa krankheitsbezogene Versprechen bei Alleinfutter", "Anpreisungen ohne nachprüfbaren Kern (z. B. „das Beste für Ihren Liebling“)", "Unvollständige oder widersprüchliche Angaben auf Verpackung und Herstellerseite"],
  },
  scoreNeeds: {
    fragen: "Passt das Futter zu dem, was das Tier braucht? Wir prüfen, ob es als Alleinfuttermittel den Bedarf deckt oder als Ergänzung korrekt gekennzeichnet ist, und für welche Lebensphase es gedacht ist.",
    punkte: "Punkte gibt es für eine klare Zielgruppe, eine plausible Fütterungsempfehlung und eine Rezeptur, die zum erklärten Zweck passt.",
    abzug: ["Fehlende oder unrealistische Fütterungsempfehlung", "Ergänzungsfutter, das wie ein Alleinfutter beworben wird", "Rezeptur und Zielgruppe passen nicht zusammen, z. B. Senioren-Futter mit auffälligem Phosphorgehalt"],
  },
  scoreValue: {
    fragen: "Steht der Preis in einem angemessenen Verhältnis zu dem, was das Futter bietet? Wir vergleichen Kilopreis und Preis pro Tagesration mit der Qualität der Rezeptur. Preis-Leistung vergleichen wir je Tierart: Hundefutter mit Hundefutter, Katzenfutter mit Katzenfutter, jeweils bezogen auf die Kosten je 1.000 kcal. Preis-Leistung bei veganem und vegetarischem Alleinfutter (seit 05.11.2026): eigene Vergleichsgruppe, Preis je 1.000 kcal. Trocken: unter 2,50 € = 5, bis 3,49 € = 4, bis 4,49 € = 3, bis 5,99 € = 2, ab 6,00 € = 1. Nass: unter 8,00 € = 5, bis 9,99 € = 4, bis 11,99 € = 3, bis 14,99 € = 2, ab 15,00 € = 1. Grund: Pflanzliche Proteinkonzentrate und die nötigen Zusätze haben nach unserer Einschätzung eine andere Kostenstruktur als fleischhaltiges Futter, das deshalb hier kein Preismaßstab ist. Redaktionelle Methodenentscheidung.",
    punkte: "Dieses Kriterium hat bewusst nur wenig Gewicht: Ein günstiges Futter wird dadurch nicht gut, ein teures nicht automatisch schlecht.",
    abzug: ["Hoher Preis bei durchschnittlicher oder schwacher Rezeptur", "Unverhältnismäßig kleine Packungsgrößen oder Tagesrationen"],
  },
};

/** Tabelle Punkte → Note → Ampel (Notenschlüssel V3, Notenwörter nach deutschen Schulnoten). */
const NOTEN_TABELLE = notenTabelle();

const SOURCES = [
  "Das Etikett und die Angaben des Herstellers (Zusammensetzung, analytische Bestandteile, Zusatzstoffe, Fütterungsempfehlung)",
  "Produktseiten des Herstellers und gängiger Händler, auch für Werbeaussagen",
  "Öffentlich zugängliche Ergebnisse unabhängiger Prüfungen, etwa von Öko-Test oder Stiftung Warentest, und amtliche Rückrufmeldungen",
  "Rechtliche Vorgaben, vor allem VO (EG) 767/2009 (Kennzeichnung von Futtermitteln), Katalog der Einzelfuttermittel: VO (EU) Nr. 68/2013, geändert durch VO (EU) 2017/1017, Liste der Verwendungszwecke von Diätfuttermitteln: VO (EU) 2020/354 und das Gesetz gegen den unlauteren Wettbewerb (UWG)",
  "Nährstoffempfehlungen der FEDIAF, des europäischen Heimtierfutter-Verbands",
];

export default function MethodikPage() {
  return (
    <PageShell crumb="Methodik" path="/methodik" title="Unsere Methodik" intro={`Jedes Alleinfutter durchläuft dieselbe Prüfung mit sechs Kriterien und maximal ${PUBLISHED_MAX_TOTAL} Punkten. Kriterien und Ampel: Stand ${METHODOLOGY_STAND}; Notenschlüssel: Stand 19.11.2026; Notenwörter: Stand ${NOTENWOERTER_STAND}. Hier steht, was wir prüfen, woher die Informationen stammen und wo die Grenzen eines Tests liegen.`}>
      <nav aria-label="Inhalt dieser Seite" className="rounded-2xl border border-border bg-surface p-5 shadow-card">
        <p className="text-sm font-bold uppercase tracking-wide text-muted">Auf dieser Seite</p>
        <ol className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">
          {SECTIONS.map(([id, label], i) => (
            <li key={id} className="flex gap-2">
              <span className="w-5 shrink-0 text-right text-sm tabular-nums text-muted">{i + 1}.</span>
              <a href={`#${id}`} className="py-1 font-semibold text-brand hover:underline">{label}</a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="prose-fp mt-10">
        <h2 id="grundsaetze">Unsere Grundsätze</h2>
        <p>Futter ist die wichtigste tägliche Entscheidung für die Gesundheit von Hund und Katze, und die Verpackung zeigt vor allem Werbung. Unsere Bewertung soll Ihnen helfen, hinter diese Werbung zu schauen. Dafür gelten drei Regeln:</p>
        <ul>
          <li><strong>Nachvollziehbar:</strong> Jedes Kriterium, jede Gewichtung und jede Punktzahl ist offengelegt. Auf jeder Testseite sehen Sie, wie die Note zustande kommt.</li>
          <li><strong>Gleiche Maßstäbe:</strong> Alle Produkte einer Methodik-Version werden nach denselben Kriterien bewertet, mit Ausnahme der im Abschnitt „Ausnahmen“ und im Änderungsprotokoll vom 05.11.2026 genannten Bewertungen, getrennt nach Hunden und Katzen sowie nach Alleinfutter und <Link href="/methodik/ergaenzungsfutter">Ergänzungsfutter</Link>. Für Alleinfutter sind das die sechs Kriterien unten. Ältere Tests von Snacks, Kauartikeln und Ergänzungsfuttermitteln sind ebenfalls nach diesen sechs Kriterien bewertet, erkennbar an den sechs Teilnoten im Testergebnis. Seit dem 27.10.2026 gilt: Ergänzungsfutter, die ein Futter im Alltagssinn sind und keinen benannten Wirkstoff haben, etwa Nassfutter-Filets und Snacks, bewerten wir weiterhin nach diesen sechs Kriterien, damit sie vergleichbar bleiben. Funktionelle Ergänzungsfutter mit Wirkstoff oder Wirkversprechen, etwa Tropfen, Pulver, Öle und Tabletten, bewerten wir nach den fünf Kriterien der <Link href="/methodik/ergaenzungsfutter#geltungsbereich">Ergänzungsfutter-Methodik</Link>.</li>
          <li><strong>Begründet:</strong> Kritik wird immer erklärt und, wo möglich, mit einer Quelle belegt. Unsere Einstufungen sind begründete fachliche Einschätzungen.</li>
        </ul>
      </div>

      <section id="kriterien" aria-labelledby="kriterien-h" className="mt-12 scroll-mt-28">
        <h2 id="kriterien-h" className="text-2xl font-extrabold">Die sechs Kriterien im Detail</h2>
        <p className="mt-2 text-muted">Jedes Alleinfutter durchläuft dieselbe Prüfung mit sechs Kriterien und maximal {PUBLISHED_MAX_TOTAL} Punkten. Rohstoffe und Zusätze machen zusammen 50 der 100 Punkte aus, der Preis fünf. Diese Gewichtung gilt für alle veröffentlichten Alleinfutter-Tests.</p>
        <div className="mt-5 overflow-x-auto rounded-2xl border border-border">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Bewertungskriterien und Gewichtung, Stand {METHODOLOGY_STAND}</caption>
            <thead className="bg-bg-soft"><tr><th scope="col" className="p-3">Kriterium</th><th scope="col" className="p-3">Inhalt</th><th scope="col" className="p-3 text-right">Punkte</th></tr></thead>
            <tbody>
              {PUBLISHED_CRITERIA.map((c) => (
                <tr key={c.key} className="border-t border-border"><th scope="row" className="p-3 font-semibold">{c.label}</th><td className="p-3 text-muted">{c.description}</td><td className="p-3 text-right font-bold tabular-nums">{c.max}</td></tr>
              ))}
              <tr className="border-t border-border bg-bg-soft"><th scope="row" className="p-3 font-bold">Gesamt</th><td /><td className="p-3 text-right font-extrabold">{PUBLISHED_MAX_TOTAL}</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-muted">{METHODOLOGY_CHANGELOG_NOTENWOERTER}</p>
        <p className="mt-2 text-sm text-muted">{METHODOLOGY_CHANGELOG_NOTEN_V3}</p>
        {METHODOLOGY_CHANGELOG.slice(0, -1).map((entry) => (
          <p key={entry} className="mt-2 text-sm text-muted">{entry}</p>
        ))}
        <p className="mt-2 text-sm text-muted">Stand {METHODOLOGY_STAND}. {METHODOLOGY_CHANGELOG_ERGAENZUNG}</p>
        <p className="mt-2 text-sm text-muted">{METHODOLOGY_CHANGELOG_ABGRENZUNG}</p>
        <p className="mt-2 text-sm text-muted">{METHODOLOGY_CHANGELOG[METHODOLOGY_CHANGELOG.length - 1]}</p>

        <div className="mt-8 space-y-5">
          {PUBLISHED_CRITERIA.filter((c): c is typeof c & { key: CriterionKey } => c.key in DETAIL).map((c, i) => {
            const d = DETAIL[c.key];
            return (
              <article key={c.key} className="rounded-2xl border border-border bg-surface p-5 shadow-card">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-lg font-extrabold"><span className="mr-2 text-sm tabular-nums text-muted">{i + 1}.</span>{c.label}</h3>
                  <span className="shrink-0 rounded-full bg-brand-soft px-3 py-1 text-sm font-bold text-brand-strong tabular-nums">{c.max} Punkte</span>
                </div>
                <p className="mt-3"><strong>Was wir prüfen:</strong> {d.fragen}</p>
                <p className="mt-2"><strong>Was Punkte bringt:</strong> {d.punkte}</p>
                <p className="mt-2 font-semibold">Was Punkte kostet:</p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-muted">
                  {d.abzug.map((a) => <li key={a}>{a}</li>)}
                </ul>
              </article>
            );
          })}
        </div>

        <article id="transparenz" className="mt-8 scroll-mt-28 rounded-2xl border border-border bg-surface p-5 shadow-card">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-lg font-extrabold">Herstellerunterlagen</h3>
            <span className="shrink-0 rounded-full bg-brand-soft px-3 py-1 text-sm font-bold text-brand-strong">nicht Teil der Note</span>
          </div>
          <p className="mt-3">Bei Alleinfutter fließen Unterlagen des Herstellers, etwa Laboranalysen oder unterschriebene Erklärungen, derzeit nicht in die Note ein. Wir bewerten, was auf der Amazon-Produktseite, der Verpackung und der Herstellerseite steht. Fehlende oder widersprüchliche Angaben wirken sich im Kriterium „Deklaration & Transparenz“ aus.</p>
          <p className="mt-2">Bei Ergänzungsfuttermitteln bewerten wir Herstellerunterlagen mit bis zu 10 Punkten nach festen Stufen, beschrieben in der <Link href="/methodik/ergaenzungsfutter#transparenz">Methodik für Ergänzungsfutter</Link>.</p>
          <p className="mt-2">Ändern wir die Gewichtung für Alleinfutter, steht das mit Datum in der Änderungshistorie auf dieser Seite.</p>
          <p className="mt-2">Vertraulich übermittelte Rezepturen und Mengenanteile veröffentlichen wir nicht. Können wir die Transparenz daran prüfen, werten wir das im Kriterium „Deklaration &amp; Transparenz“ positiv. Laboranalysen und unterschriebene Erklärungen bleiben davon unberührt und fließen bei Alleinfutter derzeit nicht in die Note ein.</p>
        </article>
        <ConfidentialitySeal
          heading="h4"
          className="mt-5"
          link={{ href: "/fuer-hersteller", label: "Für Hersteller: vertraulich einreichen" }}
        />
      </section>

      <div className="prose-fp mt-12">
        <h2 id="gesamtnote">Gesamtnote, Ampel und Warnsignal</h2>
        <p>Die Punkte der sechs Kriterien werden zur Gesamtnote von maximal {PUBLISHED_MAX_TOTAL} Punkten addiert.</p>
        <h3 id="ampel-version-2">Ampel und Note – Ampel Version 2 (seit 05.11.2026), Notenschlüssel seit 19.11.2026, Notenwörter seit {NOTENWOERTER_STAND}</h3>
        <p>Jedes Produkt erhält bis zu 100 Punkte. Daraus ergeben sich Ampel und Note:</p>
        <ul>
          <li><strong className="text-good">Grün (ab {RATING_THRESHOLDS.gut} Punkten, Note 1,0–2,3):</strong> empfehlenswert</li>
          <li><strong className="text-mid">Gelb ({RATING_THRESHOLDS.mittel}–{RATING_THRESHOLDS.gut - 1} Punkte, Note 2,4–4,0):</strong> mit Abstrichen</li>
          <li><strong className="text-bad">Rot (bis {RATING_THRESHOLDS.mittel - 1} Punkte, Note 4,1–6,0):</strong> keine Empfehlung</li>
        </ul>
        <p>Grün heißt empfehlenswert. Unser Siegel ‚Empfohlen‘ vergeben wir zusätzlich erst ab {EMPFOHLEN_AB} Punkten.</p>
        <table>
          <thead><tr><th scope="col">Punkte</th><th scope="col">Note</th><th scope="col">Ampel</th></tr></thead>
          <tbody>
            {NOTEN_TABELLE.map((z) => (<tr key={z.punkte}><td>{z.punkte}</td><td>{z.note}</td><td>{z.ampel}</td></tr>))}
          </tbody>
        </table>
        <p>Wir rechnen unsere Punkte in Zehntelschritten in Noten von 1,0 bis 6,0 um, damit sichtbar bleibt, ob ein Futter am oberen oder unteren Rand einer Stufe liegt. Die sechs Notenwörter von ‚sehr gut‘ bis ‚ungenügend‘ folgen den deutschen Schulnoten: 1,0–1,5 sehr gut, 1,6–2,5 gut, 2,6–3,5 befriedigend, 3,6–4,5 ausreichend, 4,6–5,5 mangelhaft, 5,6–6,0 ungenügend.</p>
        <p>Feste Ankerpunkte: 100 Punkte = 1,0, 72 = 2,0, 60 = 3,0, 51 = 4,0, 34 = 5,0, 0 = 6,0. Dazwischen rechnen wir linear und runden kaufmännisch auf eine Nachkommastelle. Jede Ampelgrenze fällt auf eine Notengrenze: Grün ist immer mindestens „gut“, Rot immer „ausreichend“, „mangelhaft“ oder „ungenügend“. Die Gelb-Klemme für die Anzeige lautet 2,4–4,0; Grün 1,0–2,3; Rot 4,1–6,0.</p>
        <p>Unsere Notenwörter folgen den deutschen Schulnoten und unserer 100-Punkte-Skala: ‚sehr gut‘ heißt Note 1,0–1,5 (85–100 Punkte), ‚gut‘ heißt Note 1,6–2,5. 72 Punkte ergeben Note 2,0 und damit ‚gut‘; die Ampel bleibt Grün. Sie sind mit den Noten anderer Futtertests nicht vergleichbar.</p>
        <p><strong>Obergrenzen:</strong></p>
        <ul>
          <li>Schadstoffe & Bedenkliches unter 10 von 20 Punkten: höchstens <strong>50</strong> Punkte (ausreichend).</li>
          <li>Bei Alleinfuttermitteln Nährstoffprofil unter 8 von 20 oder Bedarfsdeckung unter 4 von 10 Punkten: höchstens <strong>50</strong> Punkte (ausreichend).</li>
          <li>Rohstoffqualität unter 12 von 30 oder Deklaration & Transparenz unter 6 von 15 Punkten: höchstens <strong>59</strong> Punkte (befriedigend).</li>
          <li>Funktionelle Ergänzungsfutter: Wirkstoffauswahl und Dosierung zusammen unter 20 von 50: höchstens <strong>50</strong>. Werbeaussagen unter 8 von 20, Trägerqualität unter 6 von 15 oder Transparenz unter 6 von 15: höchstens <strong>59</strong>. Alibi-Dosierung oder keine deklarierte Wirkstoffmenge ≤ <strong>{EF_DECKEL.alibi}</strong>, Heilaussage ≤ <strong>{EF_DECKEL.heilaussage}</strong>, Sicherheit mittel ≤ <strong>{EF_DECKEL.sicherheitMittel}</strong>, Sicherheit schwer ≤ <strong>{EF_DECKEL.sicherheitSchwer}</strong> (jeweils mit Warnsignal bei Sicherheit).</li>
        </ul>
        <p><strong>Warum sich die Grenzen geändert haben:</strong> Unsere Kriterien bleiben streng. Schon kleine Lücken bei Deklaration und Werbeangaben kosten Punkte. Mit den bisherigen Grenzen (Grün ab 80, Gelb ab 60) lag fast jedes Produkt im Gelb- oder Rotbereich. Gute und mittelmäßige Rezepturen waren an der Ampel kaum zu unterscheiden. Deshalb haben wir entschieden, alle Ampelgrenzen einheitlich um 15 % zu senken: Aus 80 wird 68, aus 60 wird 51. Das ist eine redaktionelle Entscheidung über die Einstufung, keine neue Prüfung der Produkte. Kriterien und Gewichtung bleiben gleich. Punkte ändern sich nur dort, wo eine Obergrenze greift (24 Bewertungen). Die Grenzen gelten für alle Kategorien gleich, also für Alleinfutter, Ergänzungsfutter und Snacks, für Hund und Katze, mit den Ausnahmen unten.</p>
        <h3 id="ausnahmen">Ausnahmen</h3>
        <p>Seit dem 05.11.2026 bewerten wir nach Version 2 mit denselben Grenzen und Regeln für alle Produkte – mit diesen Ausnahmen:</p>
        <ul>
          <li><strong>Tierliebhaber und Medidog:</strong> Die 43 Tests von Produkten der Marke Tierliebhaber und die zwei Tests von Medidog haben wir bei der Umstellung nicht angepasst. Das ist eine redaktionelle Entscheidung. Für diese Tests gelten weiter die Grenzen von Version 1 (Grün ab 80, Gelb ab 60, Rot unter 60 Punkten); die neuen Obergrenzen für Alleinfutter wenden wir auf sie nicht an. Maßgeblich ist der Bewertungsstand auf der jeweiligen Testseite.</li>
          <li><strong>Was das bedeutet:</strong> Nach Version 2 hätten neun Tierliebhaber-Produkte wegen zu knapper Deklaration höchstens 59 statt 60 bis 65 Punkte (acht Nassfutter-Sorten und das Gelenk Pulver), und zehn Tierliebhaber-Produkte mit 51 bis 57 Punkten wären Gelb statt Rot. Diese Tests sind deshalb nicht direkt mit Tests nach Version 2 vergleichbar; in Ranglisten und Vergleichen führen wir sie nicht zusammen mit ihnen.</li>
          <li><strong>Einzelbewertungen:</strong> Tierliebhaber Gras- & Kotfresser Drops (92 Punkte) und Medidog Ulmenrinden Paste (82 Punkte) sind Einzelbewertungen außerhalb der aktuellen Methodik (Bewertungsstand 27.10.2026). Für ihre Produktart erarbeiten wir eine eigene Methodik, die wir hier veröffentlichen, bevor wir sie anwenden.</li>
          <li><strong>MEDIDOG Haut- & Fellglück Paste:</strong> Teamwertung von 91,8 Punkten (Ampel Grün, Note 1,3 · sehr gut) nach Entscheidung des Herausgebers, außerhalb der veröffentlichten Methodik Ergänzungsfutter (ergaenzung-v1.1). Die Gesamtwertung von 91,8 Punkten beruht auf dem Praxistest des Testteams. Sie ist keine Summe der fünf Kriterien und belegt keine Wirkung gegen Juckreiz, Haarausfall oder andere Hautbefunde. Nach dieser Methodik würden die Deckel für Alibi-Dosierung und für eine Werbung mit Krankheitsbezug Grün ausschließen; die Methodik-Gegenrechnung liegt bei 28 von 100 Punkten und wird hier nicht als Gesamtwertung ausgewiesen. Maßgeblich ist der Bewertungsstand auf der <Link href="/ergaenzungsfuttermittel-hund/medidog-haut-und-fellglueck-paste">Testseite</Link>.</li>
        </ul>
        <h3 id="abwertungsregeln">Abwertungsregeln</h3>
        <p>Ein Produkt mit einem deutlichen Mangel wird auch nach den neuen Grenzen nicht Grün. Für Alleinfutter führen wir Obergrenzen neu ein: Bei deutlicher Schwäche in Rohstoffen oder Deklaration gibt es höchstens 59 Punkte (höchstens befriedigend), bei schweren Mängeln höchstens 50 Punkte (Rot). Für Ergänzungsfutter sinken die bestehenden Obergrenzen im selben Verhältnis: Heilaussage 79 → {EF_DECKEL.heilaussage} (nie Grün), Alibi-Dosierung, fehlende Wirkstoffmenge und Sicherheit mittel 59 → {EF_DECKEL.alibi}, Sicherheit schwer 39 → {EF_DECKEL.sicherheitSchwer}.</p>
        <p>Wo eine Obergrenze greift, kann der Punktwert deshalb sinken, auch ohne neue Prüfung des Produkts. Das betrifft 24 Bewertungen. Jede betroffene Seite nennt den alten und den neuen Wert.</p>
        <p>Erreicht ein Produkt im Kriterium „Schadstoffe & Bedenkliches“ weniger als {HARMFUL_FAIL_RATIO * 100} % der Punkte, erscheint unabhängig von der Gesamtnote ein rotes Warnsignal mit Begründung. Das sind unter 10 von 20 Punkten. Ein Futter kann also insgesamt gut abschneiden und trotzdem eine deutliche Warnung tragen, wenn einzelne Zusätze problematisch sind.</p>
        <p>Zu jeder Note gehören ein kurzes Fazit sowie eine Liste von Pro- und Contra-Punkten. Die Punktzahl ist ein Anhaltspunkt für den Vergleich, kein Urteil über das einzelne Tier.</p>

        <h2 id="ablauf">Ablauf einer Bewertung</h2>
        <ol>
          <li><strong>Erfassen:</strong> Wir übernehmen die vollständige Deklaration, die analytischen Bestandteile, Zusatzstoffe, Gebindegröße und Preise.</li>
          <li><strong>Rohstoffe prüfen:</strong> Qualität, Reihenfolge und Sinnhaftigkeit der Zutaten für die Tierart. Jeder Inhaltsstoff wird mit dem Futter-Lexikon abgeglichen.</li>
          <li><strong>Nährstoffprofil einordnen:</strong> Abgleich mit dem Bedarf von Hund oder Katze, umgerechnet auf die Trockensubstanz.</li>
          <li><strong>Werbeaussagen prüfen:</strong> Jede Aussage auf Packung und im Shop wird rechtlich und sachlich geprüft (u. a. VO (EG) 767/2009 Art. 11 und 13, UWG). Aussagen, die wir für irreführend halten, führen zu Abzügen bei „Deklaration & Transparenz“ und werden im Test als Faktencheck dokumentiert.</li>
          <li><strong>Preis einordnen:</strong> Kilopreis und Preis pro Tagesration im Verhältnis zur Qualität.</li>
          <li><strong>Veröffentlichen:</strong> Der Test erscheint mit Datum, Punkten je Kriterium, Fazit und Quellen.</li>
        </ol>

        <h2 id="quellen">Woher die Informationen stammen</h2>
        <p>Wir bewerten auf Grundlage dessen, was Hersteller und Behörden öffentlich zugänglich machen. Eigene Laboranalysen führen wir in der Regel nicht durch. Wo ein Test auf Laborwerten beruht, steht das ausdrücklich im Testbericht. Genutzt werden:</p>
        <ul>{SOURCES.map((s) => <li key={s}>{s}</li>)}</ul>
        <p>Wo Angaben fehlen oder sich widersprechen, schreiben wir das im Test dazu und bewerten vorsichtig. Wir erfinden keine Werte, und fehlende Angaben können sich im Kriterium „Deklaration & Transparenz“ auswirken.</p>

        <h2 id="trockensubstanz">Vergleichbar durch Trockensubstanz</h2>
        <p>Nassfutter besteht oft zu rund 80 % aus Wasser, Trockenfutter zu etwa 10 %. Ein Rohprotein-Wert von 10 % klingt in der Dose deshalb niedrig, ist aber nicht schlechter als 28 % im Trockenfutter. Damit beide fair vergleichbar sind, rechnen wir auf die Trockensubstanz um:</p>
        <p><strong>Wert in der Trockensubstanz = Wert laut Etikett ÷ (100 − Feuchtigkeit in %) × 100</strong></p>
        <p>Beispiel: 10 % Rohprotein bei 80 % Feuchtigkeit ergeben 10 ÷ 20 × 100 = 50 % Rohprotein in der Trockensubstanz. Diese Umrechnung zeigen wir auf jeder Testseite automatisch, sobald die Feuchtigkeit angegeben ist. Fehlt sie, weisen wir darauf hin.</p>

        <h2 id="werbeaussagen">Der Werbeaussagen-Check</h2>
        <p>Aussagen wie „stärkt das Immunsystem“, „natürlich“ oder „für gesunde Gelenke“ klingen nach Information, sind aber oft Marketing. Im Werbeaussagen-Check stellen wir jede Aussage des Herstellers der Bewertung gegenüber. Wir unterscheiden fünf Stufen:</p>
        <ul>
          <li><strong className="text-good">Ohne Einwand:</strong> sachlich richtig oder eine erkennbare Anpreisung ohne irreführenden Gehalt.</li>
          <li><strong className="text-brand">Plausibel:</strong> Es gibt nachvollziehbare Gründe für die Aussage, ein vollständiger Beleg fehlt.</li>
          <li><strong className="text-muted">Unbelegt:</strong> allgemeine Anpreisung ohne prüfbaren Inhalt oder ein vom Hersteller erklärter, aber nicht belegter Begriff. Wir können die Aussage weder bestätigen noch widerlegen.</li>
          <li><strong className="text-mid">Fragwürdig:</strong> nicht ohne Weiteres nachprüfbar oder unscharf, zum Beispiel ein undefinierter Begriff oder fehlende Mengenangaben.</li>
          <li><strong className="text-bad">Halten wir für irreführend:</strong> nach unserer Einschätzung nicht mit dem Kennzeichnungsrecht oder dem Wettbewerbsrecht vereinbar, zum Beispiel krankheitsbezogene Versprechen bei einem Futtermittel.</li>
        </ul>
        <p>Allgemeine Anpreisungen ohne prüfbaren Inhalt, etwa ‚Premium‘ oder ‚Beste Qualität‘, stufen wir als ‚Unbelegt‘ ein. Begriffe mit einem prüfbaren Gehalt, die der Hersteller weder erklärt noch belegt, etwa ‚Lebensmittelqualität‘ oder ‚nachhaltige Verpackung‘, stufen wir als ‚Fragwürdig‘ ein. Erklärt der Hersteller einen solchen Begriff nachvollziehbar, bleibt es bei ‚Unbelegt‘; ist er belegt, werten wir ‚Ohne Einwand‘. ‚Plausibel‘ und ‚Unbelegt‘ gelten nicht als ‚Ohne Einwand‘ und führen zu keinem Punktabzug.</p>
        <p>Als Richtwert für den Abzug im Kriterium „Deklaration & Transparenz“ gelten 3 Punkte je Aussage, die wir für irreführend halten, und 1 Punkt je fragwürdiger Aussage, insgesamt höchstens 15 Punkte. Der Abzug kann im Einzelfall abweichen. Jede Einstufung ist mit einer Begründung und, wo möglich, einer Rechtsgrundlage versehen. Sie ist unsere fachliche Meinung und keine Rechtsberatung. Aussagen, die wir für irreführend halten, erscheinen zusätzlich als Contra-Punkt und mit einem Hinweis oben im Test.</p>

        <h2 id="grenzen">Was ein Test nicht leisten kann</h2>
        <ul>
          <li><strong>Kein Ersatz für die Tierärztin oder den Tierarzt.</strong> Bei Erkrankungen, Allergien oder besonderen Bedürfnissen gehört die Fütterung in tierärztliche Hand.</li>
          <li><strong>Keine Aussage über Ihr Tier.</strong> Verträglichkeit und Akzeptanz sind individuell. Ein gut bewertetes Futter kann für ein einzelnes Tier ungeeignet sein, ein schwächer bewertetes gut vertragen werden.</li>
          <li><strong>Keine Fütterungsstudie.</strong> Wir bewerten Zusammensetzung und Angaben, nicht die Wirkung im Langzeitversuch.</li>
          <li><strong>Momentaufnahme.</strong> Hersteller ändern Rezepturen. Das Datum der letzten Aktualisierung steht auf jeder Testseite.</li>
        </ul>

        <h2 id="aktualisierung">Aktualisierung und Korrekturen</h2>
        <p>Bei Rezepturänderungen, neuen Erkenntnissen oder Rückrufen wird ein Test überarbeitet. Der Hinweis „Zuletzt aktualisiert“ nennt das Datum. Haben wir einen Fehler gemacht, korrigieren wir ihn sichtbar. Hinweise auf sachliche Fehler senden Sie bitte über das <Link href="/kontakt">Kontaktformular</Link>. Wir prüfen jeden Hinweis anhand der Quellen. Die Bewertung selbst ist nicht verhandelbar.</p>

        <h2 id="unabhaengigkeit">Finanzierung und Hersteller</h2>
        <p>Hersteller beauftragen oder bezahlen keine Tests und haben keinen Einfluss auf die Punkte. Futterprüfer finanziert sich über Provisionen aus dem Amazon-Partnerprogramm. Die Provision hängt nicht von der Punktzahl ab. Auch bei Produkten mit Rot-Bewertung verlinken wir die Amazon-Produktseite; ein solcher Link ist keine Kaufempfehlung. Wir fragen Hersteller nicht an. Belege, die Hersteller von sich aus einsenden, lesen wir. Laboranalysen und unterschriebene Erklärungen fließen bei Alleinfutter derzeit nicht in die Note ein. Vertraulich übermittelte Rezepturen und Mengenanteile veröffentlichen wir nicht; geprüfte Transparenz daraus werten wir im Kriterium „Deklaration &amp; Transparenz“ positiv. Bei Ergänzungsfuttermitteln gelten die Stufen der <Link href="/methodik/ergaenzungsfutter#transparenz">Ergänzungsfutter-Methodik</Link>.</p>
        <p>Begriffe aus den Tests erklären wir im <Link href="/lexikon">Futter-Lexikon</Link> und im <Link href="/glossar">Glossar</Link>. Antworten auf häufige Fragen finden Sie in der <Link href="/faq">FAQ</Link>. Hier geht es direkt zu den <Link href="/tests">Tests</Link>.</p>
      </div>
    </PageShell>
  );
}
