/**
 * Redaktionstexte der Hubs (Paket 8.2, von Redaktion fertig und rechtlich freigegeben).
 * Reine Funktionen: Zahlen kommen als Argumente aus derselben Zählabfrage wie die sichtbaren Seitenzähler.
 * Titel ohne Markensuffix: das Root-Layout hängt „| Futterprüfer“ an.
 */

export type HubText = string | { href: string; text: string };
export type HubParagraph = HubText[];

export type HubCopy = { title: string; h1: string; description: string; intro: HubParagraph[] };

export type HubCounts = { alleinHund: number; alleinKatze: number; ergHund: number; ergKatze: number; tests: number; posts: number };

const t = (href: string, text: string) => ({ href, text });

export function alleinHundCopy(n: number): HubCopy {
  return {
    title: `Hundefutter Test 2026: ${n} Hundefutter im Test`,
    h1: `Hundefutter im Test: ${n} Alleinfutter für Hunde`,
    description: `Hundefutter Test 2026: ${n} Alleinfutter für Hunde, nass, trocken und tiefgekühlt, nach 100-Punkte-Schema bewertet. Mit Punkten, Note und Ampel je Produkt.`,
    intro: [
      [
        "Wer „Hundefutter Test“ sucht, meint selten das Wort, das im Futtermittelrecht steht: Alleinfuttermittel. Gemeint ist das Futter, das jeden Tag im Napf landet. Ein Alleinfuttermittel soll den Tagesbedarf allein decken, so beschreibt es auch unser ",
        t("/blog/alleinfuttermittel-ergaenzungsfuttermittel", "Ratgeber zum Unterschied zwischen Allein- und Ergänzungsfutter"),
        `. Hier stehen ${n} Hundefutter, nass, trocken und tiefgekühlt, alle nach demselben 100-Punkte-Schema bewertet, mit Punkten, Note und Ampel. Wir lesen dabei zuerst die Rückseite der Packung. Vorne steht das Versprechen, hinten die Zusammensetzung. Manchmal sind das zwei verschiedene Geschichten.`,
      ],
      [
        "Wer gezielt sucht, findet den ",
        t("/blog/nassfutter-test-rind-hund-oktober-2026", "Vergleich von 7 Rind-Nassfuttern für Hunde"),
        " und den ",
        t("/blog/trockenmasse-berechnen-nass-trockenfutter", "Ratgeber zur Trockenmasse"),
        ", mit dem sich Nass- und Trockenfutter fair vergleichen lassen. Wie wir bewerten, steht in der ",
        t("/methodik", "Methodik"),
        ".",
      ],
    ],
  };
}

export function alleinKatzeCopy(n: number): HubCopy {
  return {
    title: `Katzenfutter Test 2026: ${n} Sorten im Test`,
    h1: `Katzenfutter im Test: ${n} Alleinfutter für Katzen`,
    description: `Katzenfutter Test 2026: ${n} Alleinfutter für Katzen, nass und trocken, nach 100-Punkte-Schema bewertet. Mit Punkten, Note und Ampel je Produkt.`,
    intro: [
      [
        `„Katzenfutter Test“ ist die Suche, „Alleinfuttermittel für Katzen“ ist der Begriff aus dem Futtermittelrecht. Die Katze im Napf interessiert sich für keins von beiden, sie prüft mit der Nase. Hier stehen ${n} Alleinfutter für Katzen im Test, nass und trocken, bewertet nach demselben 100-Punkte-Schema. Ein Alleinfutter soll den Tagesbedarf allein decken. Ob die Deklaration dazu passt, zeigt die Zusammensetzung, nicht die Vorderseite mit dem schnurrenden Model.`,
      ],
      [
        "Zum Einlesen: ",
        t("/blog/katzenfutter-richtig-auswaehlen", "wie man Katzen-Alleinfutter am Etikett erkennt"),
        ", ",
        t("/blog/monoprotein-katzenfutter-test-2026", "der Vergleich von 3 Monoprotein-Nassfuttern"),
        " und die Frage, ",
        t("/blog/nassfutter-oder-trockenfutter-katze", "ob Nass- oder Trockenfutter für Katzen besser passt"),
        ".",
      ],
    ],
  };
}

export function ergKatzeCopy(n: number): HubCopy {
  return {
    title: `Nahrungsergänzung Katze Test 2026: ${n} im Test`,
    h1: `Nahrungsergänzung für Katzen im Test: ${n} Ergänzungsfuttermittel`,
    description: `Nahrungsergänzung für Katzen im Test: ${n} Ergänzungsfuttermittel, von Snacks bis Pasten, nach Punkten, Note und Ampel bewertet. Stand 24.12.2026.`,
    intro: [
      [
        `Viele Katzenhalter suchen nach „Nahrungsergänzung für Katzen“. Auf dem Etikett steht dafür ein anderes Wort: Ergänzungsfuttermittel. Rechtlich ist das ein Futtermittel, das den Tagesbedarf allein nicht deckt und zu einer Ration dazugehört. Hier stehen ${n} Ergänzungsfuttermittel für Katzen im Test, von Snacks über Filets in Brühe bis zu Pasten und Pulver, jeweils mit Punkten, Note und Ampel. Snacks sind nebenbei bemerkt auch Ergänzungsfutter, auch wenn die Tüte nach Belohnung aussieht. Genau deshalb prüfen wir sie wie jedes andere Produkt: nach Zusammensetzung und Deklaration.`,
      ],
      [
        "Mehr Hintergrund: ",
        t("/blog/katzen-nahrungsergaenzung", "Nahrungsergänzung für Katzen, was nötig ist und was nicht"),
        ", und ",
        t("/blog/ergaenzungsfutter-katze", "Ergänzungsfutter für Katzen richtig einordnen"),
        ".",
      ],
    ],
  };
}

/** Hub Ergänzungsfutter Hund: Titel bleibt, H1 wird erweitert, Zusatzabsatz kommt unter „Der Überblick“. */
export function ergHundCopy(n: number) {
  return {
    h1: "Ergänzungsfutter und Nahrungsergänzung für Hunde im Test: nachgerechnet, nicht nach Werbespruch",
    description: `Nahrungsergänzung Hund Test 2026: ${n} Ergänzungsfuttermittel für Gelenke, Lachsöl, Kotfressen, Verdauung und Zähne nach Punkten, Dosis und Ampel.`,
    overviewExtra: `Wer nach „Nahrungsergänzungsmittel für Hunde“ sucht, meint in aller Regel genau das, was hier steht. Das Wort klingt nach Apotheke, rechtlich ist es ein Ergänzungsfuttermittel: ein Futter, das den Tagesbedarf allein nicht deckt. Derzeit stehen hier ${n} Tests, sortiert nach Zweck. Ein Mittel für die Gelenke und ein Öl fürs Fell treten nicht gegeneinander an. Deshalb gibt es keinen Gesamtsieger, sondern Tabellen je Thema.`,
  };
}

export function testsCopy(c: HubCounts): HubCopy {
  return {
    title: `Futtertests Hund & Katze: alle ${c.tests} Ergebnisse`,
    h1: `Hundefutter- und Katzenfutter-Tests: alle ${c.tests} Ergebnisse`,
    description: `Alle ${c.tests} Futtertests für Hund und Katze: Hundefutter, Katzenfutter und Ergänzungsfutter mit Punkten, Note und Ampel. Filtern nach Tierart und Punkten.`,
    intro: [
      [
        `${c.tests} Futtertests für Hund und Katze, alle nach demselben 100-Punkte-Schema: `,
        t("/alleinfuttermittel-hund", `${c.alleinHund} Hundefutter`),
        " und ",
        t("/alleinfuttermittel-katze", `${c.alleinKatze} Katzenfutter`),
        " als Alleinfutter, dazu ",
        t("/ergaenzungsfuttermittel-hund", `${c.ergHund} Ergänzungsfuttermittel für Hunde`),
        " und ",
        t("/ergaenzungsfuttermittel-katze", `${c.ergKatze} für Katzen`),
        ". Jeder Test nennt Punkte, Note und Ampel und zeigt, worauf die Bewertung beruht. Wer ein bestimmtes Produkt sucht, filtert nach Marke oder Punkten. Wer erst verstehen will, worauf es ankommt, beginnt mit der ",
        t("/blog/futterdeklaration-richtig-lesen", "Deklaration"),
        ". Denn ein Futtertest ist am Ende vor allem eins: gründliches Etikettenlesen. Wie wir bewerten, steht in der ",
        t("/methodik", "Methodik"),
        ".",
      ],
    ],
  };
}

export function blogCopy(n: number): HubCopy {
  return {
    title: "Ratgeber Hunde- & Katzenfutter: Deklaration",
    h1: "Ratgeber für Hunde- und Katzenfutter: Deklaration, Inhaltsstoffe, Tests",
    description: `Ratgeber zu Hunde- und Katzenfutter: ${n} Beiträge zu Deklaration, Inhaltsstoffen, Zusatzstoffen und Futtermenge, dazu Vergleiche unserer Futtertests.`,
    intro: [
      [
        `${n} Ratgeber zu Hunde- und Katzenfutter, von der Frage, `,
        t("/blog/rohasche-im-futter", "was Rohasche ist"),
        ", bis zum ",
        t("/blog/lachsoel-hund-vergleich", "Vergleich von Lachsölen"),
        ". Hier geht es um das, was auf der Packung steht und was dort fehlt: ",
        t("/blog/futterdeklaration-richtig-lesen", "Deklaration"),
        ", Inhaltsstoffe, ",
        t("/blog/zusatzstoffe-hundefutter", "Zusatzstoffe"),
        ", Fütterungsmenge. Dazu kommen Vergleiche aus unseren ",
        t("/tests", "Tests"),
        ". Futtermittelwerbung ist ein eigenes Genre. Wir lesen lieber die Zutatenliste.",
      ],
    ],
  };
}

/** Kategorie-Slug → Copy für die drei Hubs ohne eigene Komponente. */
export function categoryCopy(slug: string, c: HubCounts): HubCopy | null {
  if (slug === "alleinfuttermittel-hund") return alleinHundCopy(c.alleinHund);
  if (slug === "alleinfuttermittel-katze") return alleinKatzeCopy(c.alleinKatze);
  if (slug === "ergaenzungsfuttermittel-katze") return ergKatzeCopy(c.ergKatze);
  return null;
}
