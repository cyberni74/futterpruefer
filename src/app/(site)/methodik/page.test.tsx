import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import MethodikPage from "./page";
import ManufacturerPage from "../fuer-hersteller/page";
import { METHODOLOGY_CHANGELOG, METHODOLOGY_CHANGELOG_ABGRENZUNG, METHODOLOGY_CHANGELOG_ERGAENZUNG, METHODOLOGY_CHANGELOG_NOTENWOERTER, RATING_LABEL, RATING_THRESHOLDS } from "@/lib/scoring";

describe("Methodik Transparenz", () => {
  const html = renderToStaticMarkup(<MethodikPage />);

  it("zeigt die neue Gewichtung, den Stand und die Changelog-Zeile", () => {
    expect(html).toContain("Kriterien und Ampel: Stand 05.11.2026; Notenschlüssel: Stand 19.11.2026; Notenwörter: Stand 21.12.2026.");
    expect(html).toContain("folgen den deutschen Schulnoten: 1,0–1,5 sehr gut, 1,6–2,5 gut, 2,6–3,5 befriedigend, 3,6–4,5 ausreichend, 4,6–5,5 mangelhaft, 5,6–6,0 ungenügend.");
    expect(html).toContain(METHODOLOGY_CHANGELOG_NOTENWOERTER);
    expect(html).not.toContain("kennt man aus Schule");
    expect(html).toContain("100 Punkte = 1,0, 72 = 2,0, 60 = 3,0, 51 = 4,0, 34 = 5,0, 0 = 6,0");
    expect(html).not.toContain("Note 0,5–1,8");
    expect(html).toContain(METHODOLOGY_CHANGELOG_ERGAENZUNG);
    expect(METHODOLOGY_CHANGELOG_ERGAENZUNG).toContain("Durch diese Festlegung hat sich keine Punktzahl geändert. Ältere Tests funktioneller Produkte mit sechs Teilnoten bleiben nach den sechs Kriterien bewertet.");
    expect(html).toContain("Seit dem 27.10.2026 gilt: Ergänzungsfutter, die ein Futter im Alltagssinn sind und keinen benannten Wirkstoff haben");
    expect(html).toContain('href="/methodik/ergaenzungsfutter#geltungsbereich"');
    for (const entry of METHODOLOGY_CHANGELOG) expect(html).toContain(entry.replace(/&/g, "\u0026amp;"));
    const version2 = html.indexOf(METHODOLOGY_CHANGELOG[0].replace(/&/g, "\u0026amp;"));
    const vegan = html.indexOf(METHODOLOGY_CHANGELOG[1]);
    const werbeaussagen = html.indexOf(METHODOLOGY_CHANGELOG[2]);
    const neubewertung = html.indexOf(METHODOLOGY_CHANGELOG[3]);
    const preisLeistung = html.indexOf(METHODOLOGY_CHANGELOG[4]);
    const korrektur = html.indexOf(METHODOLOGY_CHANGELOG[5]);
    expect(version2).toBeGreaterThan(-1);
    expect(vegan).toBeGreaterThan(version2);
    expect(vegan).toBeGreaterThan(-1);
    expect(werbeaussagen).toBeGreaterThan(vegan);
    expect(werbeaussagen).toBeGreaterThan(-1);
    expect(neubewertung).toBeGreaterThan(werbeaussagen);
    expect(preisLeistung).toBeGreaterThan(neubewertung);
    expect(html.indexOf(METHODOLOGY_CHANGELOG_ERGAENZUNG)).toBeGreaterThan(preisLeistung);
    expect(korrektur).toBeGreaterThan(html.indexOf(METHODOLOGY_CHANGELOG_ABGRENZUNG));
    expect(METHODOLOGY_CHANGELOG[4]).toBe("27.10.2026 – Preis-Leistung: klargestellt, dass wir Preise je Tierart vergleichen. Bestehende Wertungen ändern sich dadurch nicht.");
    expect(html).toContain("Preis-Leistung vergleichen wir je Tierart: Hundefutter mit Hundefutter, Katzenfutter mit Katzenfutter, jeweils bezogen auf die Kosten je 1.000 kcal.");
    expect(html).toContain(METHODOLOGY_CHANGELOG_ABGRENZUNG);
    expect(METHODOLOGY_CHANGELOG[1].startsWith("05.11.2026 – Preis-Leistung bei veganem und vegetarischem Alleinfutter")).toBe(true);
    expect(html).toContain("Preis-Leistung bei veganem und vegetarischem Alleinfutter (seit 05.11.2026): eigene Vergleichsgruppe, Preis je 1.000 kcal.");
    expect(html).toContain("Trocken: unter 2,50 € = 5, bis 3,49 € = 4, bis 4,49 € = 3, bis 5,99 € = 2, ab 6,00 € = 1. Nass: unter 8,00 € = 5, bis 9,99 € = 4, bis 11,99 € = 3, bis 14,99 € = 2, ab 15,00 € = 1.");
    expect(html).toContain("Grund: Pflanzliche Proteinkonzentrate und die nötigen Zusätze haben nach unserer Einschätzung eine andere Kostenstruktur als fleischhaltiges Futter, das deshalb hier kein Preismaßstab ist.");
    expect(html).not.toContain("Fleischhaltiges Futter ist hier kein Preismaßstab");
    expect(html).toContain("Redaktionelle Methodenentscheidung.");
    expect(METHODOLOGY_CHANGELOG[1].endsWith("Neu bewertet: VEGDOG Adult Nass 68 → 70, AMI Cat 59 → 60 (Rot → Gelb), Benevo Original 50 → 51, Happy Dog Sensible India 58 → 60 (Rot → Gelb), VUTTER Nassfutter Wie Ente 75 → 79; Benevo Duo unverändert 36.")).toBe(true);
    expect(METHODOLOGY_CHANGELOG_ABGRENZUNG).toBe("27.10.2026: Abgrenzung Unbelegt/Fragwürdig ergänzt; entspricht unserer bisherigen Bewertungspraxis, keine Punktzahl geändert.");
    expect(html).toContain("Allgemeine Anpreisungen ohne prüfbaren Inhalt, etwa ‚Premium‘ oder ‚Beste Qualität‘, stufen wir als ‚Unbelegt‘ ein. Begriffe mit einem prüfbaren Gehalt, die der Hersteller weder erklärt noch belegt, etwa ‚Lebensmittelqualität‘ oder ‚nachhaltige Verpackung‘, stufen wir als ‚Fragwürdig‘ ein. Erklärt der Hersteller einen solchen Begriff nachvollziehbar, bleibt es bei ‚Unbelegt‘; ist er belegt, werten wir ‚Ohne Einwand‘.");
    expect(html).toContain("Wir unterscheiden fünf Stufen:");
    expect(html).not.toContain("Wir unterscheiden vier Stufen:");
    expect(html).toContain("Plausibel:</strong> Es gibt nachvollziehbare Gründe für die Aussage, ein vollständiger Beleg fehlt.");
    expect(html).toContain('<strong class="text-good">Ohne Einwand:</strong>');
    expect(html).toContain('<strong class="text-muted">Unbelegt:</strong> allgemeine Anpreisung ohne prüfbaren Inhalt oder ein vom Hersteller erklärter, aber nicht belegter Begriff. Wir können die Aussage weder bestätigen noch widerlegen.');
    const ohne = html.indexOf('<strong class="text-good">Ohne Einwand:</strong>');
    const unbelegt = html.indexOf('<strong class="text-muted">Unbelegt:</strong>');
    const fragwuerdig = html.indexOf('<strong class="text-mid">Fragwürdig:</strong>');
    expect(ohne).toBeGreaterThan(-1);
    expect(unbelegt).toBeGreaterThan(ohne);
    expect(fragwuerdig).toBeGreaterThan(unbelegt);
    expect(html).toContain("sechs Kriterien");
    expect(html).not.toMatch(/Die sieben Kriterien|mit sieben Kriterien und maximal|Punkte der sieben/);
    expect(html).not.toContain("10 (neu)");
    expect(html).toContain("Das sind unter 10 von 20 Punkten.");
    expect(html).toContain("insgesamt höchstens 15 Punkte");
    expect(html).toContain("Bei Alleinfutter fließen Unterlagen des Herstellers");
    expect(html).toContain("Wir bewerten, was auf der Amazon-Produktseite, der Verpackung und der Herstellerseite steht.");
    expect(html).not.toContain("Die Seite beschreibt jetzt, was tatsächlich gilt");
    expect(METHODOLOGY_CHANGELOG[5]).toContain("nannten diese Seite und einige andere Seiten von Futterprüfer für Alleinfutter sieben Kriterien");
    expect(METHODOLOGY_CHANGELOG[5]).toContain("Durch diese Korrektur hat sich keine Punktzahl geändert.");
  });

  it("verweist für Herstellerunterlagen auf die Ergänzungsfutter-Methodik", () => {
    expect(html).not.toContain("Vor jedem Test bitten wir den Hersteller per E-Mail");
    expect(html).toContain('href="/methodik/ergaenzungsfutter#transparenz"');
    expect(html).not.toContain("Auf jeder Testseite steht, nach welcher Methodik-Version bewertet wurde.");
  });

  it("verwendet keine Einstufung „zulässig“/„unzulässig“ (Rechtsprüfung 23.10.)", () => {
    expect(html).not.toMatch(/zuläss/i);
    expect(html).toContain("Aussagen, die wir für irreführend halten, führen zu Abzügen");
  });

  it("nennt die rote Ampel „keine Empfehlung“, passend zum Notenwort", () => {
    expect(RATING_LABEL.schlecht).toBe("Rot – keine Empfehlung");
    expect(html).toContain(`<strong class="text-bad">Rot (bis ${RATING_THRESHOLDS.mittel - 1} Punkte, Note 4,1–6,0):</strong> keine Empfehlung`);
    expect(html).not.toContain("nicht empfehlenswert");
  });

  it("nennt den optionalen Satz für Hersteller", () => {
    const manufacturer = renderToStaticMarkup(<ManufacturerPage />);
    expect(manufacturer).toContain("Sie können zusätzlich prüfbare Unterlagen einreichen (z. B. unterschriebene Herstellererklärungen oder Laboranalysen des Endprodukts). Bei Ergänzungsfuttermitteln bewerten wir sie im Kriterium „Herstellerunterlagen“ nach festen Stufen, bei Alleinfutter fließen sie derzeit nicht in die Note ein. Eine Einreichung kauft auch hier keine Note.");
  });

  it("zeigt das Siegel und die Zusage zu vertraulichen Rezepturen", () => {
    expect(html).toContain("siegel-betriebsgeheimnisse.webp");
    expect(html).toContain("Betriebsgeheimnisse bleiben geschützt");
    expect(html).toContain("Hersteller können der Redaktion detaillierte Rezepturen, genaue Mengenanteile oder vertrauliche Produktunterlagen direkt übermitteln.");
    expect(html).toContain("Betriebsgeheimnisse und vertrauliche Rezepturdetails veröffentlichen wir nicht.");
    expect(html).toContain("Geprüfte Transparenz, die uns vertraulich vorliegt, werten wir im Kriterium „Deklaration &amp; Transparenz“ positiv.");
    expect(html).toContain("Vertraulich übermittelte Rezepturen und Mengenanteile veröffentlichen wir nicht.");
    const manufacturer = renderToStaticMarkup(<ManufacturerPage />);
    expect(manufacturer).toContain("siegel-betriebsgeheimnisse.webp");
    expect(manufacturer).toContain("Betriebsgeheimnisse bleiben geschützt");
    expect(manufacturer).toContain('href="/methodik#transparenz"');
  });

  it("Ampel und Note Version 2: Grenzen, Notenschlüssel, Empfohlen ab 80, Obergrenzen", () => {
    expect(html).toContain("Ampel und Note – Ampel Version 2 (seit 05.11.2026), Notenschlüssel seit 19.11.2026, Notenwörter seit 21.12.2026");
    expect(html).toContain('<strong class="text-good">Grün (ab 68 Punkten, Note 1,0–2,3):</strong> empfehlenswert');
    expect(html).toContain('<strong class="text-mid">Gelb (51–67 Punkte, Note 2,4–4,0):</strong> mit Abstrichen');
    expect(html).toContain("Unser Siegel ‚Empfohlen‘ vergeben wir zusätzlich erst ab 80 Punkten.");
    expect(html).toContain("<td>85–100</td><td>1,0–1,5 sehr gut</td><td>Grün</td>");
    expect(html).toContain("<td>68–84</td><td>1,6–2,3 gut</td><td>Grün</td>");
    expect(html).toContain("<td>66–67</td><td>2,4–2,5 gut</td><td>Gelb</td>");
    expect(html).toContain("<td>42–50</td><td>4,1–4,5 ausreichend</td><td>Rot</td>");
    expect(html).toContain("<td>0–15</td><td>5,6–6,0 ungenügend</td><td>Rot</td>");
    expect(html).not.toContain("<td>72–100</td><td>1,0–2,0 sehr gut</td><td>Grün</td>");
    expect(html).toContain("Feste Ankerpunkte: 100 Punkte = 1,0, 72 = 2,0, 60 = 3,0, 51 = 4,0, 34 = 5,0, 0 = 6,0.");
    expect(html).toContain("72 Punkte ergeben Note 2,0 und damit ‚gut‘; die Ampel bleibt Grün.");
    expect(html).toContain("Rot immer „ausreichend“, „mangelhaft“ oder „ungenügend“.");
    expect(html).toContain("Alibi-Dosierung oder keine deklarierte Wirkstoffmenge ≤ <strong>50</strong>, Heilaussage ≤ <strong>67</strong>, Sicherheit mittel ≤ <strong>50</strong>, Sicherheit schwer ≤ <strong>33</strong>");
    expect(html).toContain("Das ist eine redaktionelle Entscheidung über die Einstufung, keine neue Prüfung der Produkte.");
    expect(html).toContain("Für Alleinfutter führen wir Obergrenzen neu ein:");
    expect(html).toContain("Neu eingestuft: 42 Bewertungen (15 von Gelb auf Grün, 27 von Rot auf Gelb).");
    expect(html).not.toContain("52 Bewertungen");
    expect(html).not.toContain("37 von Rot auf Gelb");
    expect(html).toContain("Neuer Punktwert wegen Obergrenze: 24 Bewertungen");
    expect(html).toContain("wo eine Obergrenze greift (24 Bewertungen)");
    expect(html).toContain("Das betrifft 24 Bewertungen.");
    expect(html).not.toContain("33 Bewertungen");
    expect(html).toContain("Heilaussage 79 → 67 (nie Grün)");
    expect(html).not.toContain("bisher höchstens 69");
  });

  it("Ausnahmen (T1): Anker, Übergangssatz zu allen 45 Tests, nur auf /methodik", () => {
    expect(html).toContain('<h3 id="ausnahmen">Ausnahmen</h3>');
    expect(html).toContain("Seit dem 05.11.2026 bewerten wir nach Version 2 mit denselben Grenzen und Regeln für alle Produkte – mit diesen Ausnahmen:");
    expect(html).toContain("Die 43 Tests von Produkten der Marke Tierliebhaber und die zwei Tests von Medidog haben wir bei der Umstellung nicht angepasst. Das ist eine redaktionelle Entscheidung.");
    expect(html).toContain("Für diese Tests gelten weiter die Grenzen von Version 1 (Grün ab 80, Gelb ab 60, Rot unter 60 Punkten); die neuen Obergrenzen für Alleinfutter wenden wir auf sie nicht an.");
    expect(html).toContain("in Ranglisten und Vergleichen führen wir sie nicht zusammen mit ihnen.");
    expect(html).toContain("Tierliebhaber Gras- \u0026amp; Kotfresser Drops (92 Punkte) und Medidog Ulmenrinden Paste (82 Punkte) sind Einzelbewertungen außerhalb der aktuellen Methodik (Bewertungsstand 27.10.2026).");
    expect(html).toContain("MEDIDOG Haut- \u0026amp; Fellglück Paste");
    expect(html).toContain("Teamwertung von 91,8 Punkten (Ampel Grün, Note 1,3 · sehr gut) nach Entscheidung des Herausgebers, außerhalb der veröffentlichten Methodik Ergänzungsfutter (ergaenzung-v1.1).");
    expect(html).toContain("Die Gesamtwertung von 91,8 Punkten beruht auf dem Praxistest des Testteams. Sie ist keine Summe der fünf Kriterien und belegt keine Wirkung gegen Juckreiz, Haarausfall oder andere Hautbefunde.");
    expect(html).toContain("Nach dieser Methodik würden die Deckel für Alibi-Dosierung und für eine Werbung mit Krankheitsbezug Grün ausschließen; die Methodik-Gegenrechnung liegt bei 28 von 100 Punkten und wird hier nicht als Gesamtwertung ausgewiesen.");
    expect(html).toContain("mit Ausnahme der im Abschnitt „Ausnahmen“ und im Änderungsprotokoll vom 05.11.2026 genannten Bewertungen");
    expect(METHODOLOGY_CHANGELOG[0]).toContain("Ausgenommen: alle Tests der Marke Tierliebhaber (43) und von Medidog (2); sie bleiben auf dem Stand von Version 1.");
    expect(METHODOLOGY_CHANGELOG[0]).not.toContain("zwei Bewertungen");
    // keine Hinweiszeile auf den Testseiten: der Übergangssatz steht nirgends in den Test-Komponenten
    const roots = ["../[kategorie]/[slug]/page.tsx", "../[kategorie]/v2-article.tsx", "../../../components/review-card.tsx"];
    for (const f of roots) expect(readFileSync(resolve(__dirname, f), "utf8")).not.toContain("Einzelbewertungen außerhalb");
  });
});
