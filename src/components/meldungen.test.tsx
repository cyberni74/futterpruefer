import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Meldungen, meldungsQuelle, sortiereMeldungen } from "./meldungen";
import { brandFilterOptions } from "@/lib/brand-alias";

const e = (id: string, text: string, isWarning: boolean, date: string | null, href: string | null = null) => ({ id, text, isWarning, href, date: date ? new Date(date) : null });

describe("Meldungen", () => {
  it("Warnungen zuerst, dann neueste zuerst; nichts geht verloren", () => {
    const l = sortiereMeldungen([e("a", "Test", false, "2026-12-01"), e("b", "Rückruf", true, "2026-11-01"), e("c", "Blog", false, "2026-12-10")]);
    expect(l.map((x) => x.id)).toEqual(["b", "c", "a"]);
  });
  it("zeigt Datum, Quelle und Warnkennzeichnung als Text, ohne Laufband", () => {
    const h = renderToStaticMarkup(<Meldungen items={[e("r", "Rückruf Futter X", true, "2026-12-05T10:00:00Z", "https://www.lebensmittelwarnung.de/x"), e("t", "Neuer Test", false, "2026-12-20T10:00:00Z", "/alleinfuttermittel-hund/x")]} />);
    expect(h).toContain("Aktuelle Meldungen");
    expect(h).toContain("Warnung");
    expect(h).toContain("05.12.2026");
    expect(h).toContain("Quelle: lebensmittelwarnung.de");
    expect(h).toContain("Quelle: Futterprüfer");
    expect(h).toContain('rel="noopener noreferrer"');
    expect(h).not.toMatch(/ticker|animate/);
  });
  it("leere Liste: nichts", () => expect(renderToStaticMarkup(<Meldungen items={[]} />)).toBe(""));
  it("Quelle", () => { expect(meldungsQuelle(null)).toBe("Futterprüfer"); expect(meldungsQuelle("kaputt")).toBe("Futterprüfer"); });
});

describe("brandFilterOptions", () => {
  it("Schreibvarianten nur einmal, häufigste Schreibweise, sonst nicht komplett groß", () => {
    expect(brandFilterOptions([{ brand: "Leonardo", count: 2 }, { brand: "LEONARDO", count: 1 }, { brand: "Rinti", count: 1 }, { brand: "RINTI", count: 1 }, { brand: "Medidog", count: 2 }, { brand: "MEDIDOG", count: 1 }])).toEqual(["Leonardo", "Medidog", "Rinti"]);
  });
  it("bestehende Aliase (Purina) bleiben", () => {
    expect(brandFilterOptions([{ brand: "Purina One" }, { brand: "Purina Pro Plan" }, { brand: "Acana" }])).toEqual(["Acana", "Purina"]);
  });
});

import { neuerTestText } from "@/lib/neuer-test-text";
describe("neuerTestText", () => {
  it("nennt die Punktzahl genau einmal", () => {
    expect(neuerTestText("Purina im Test: 69/100 Punkte", 69)).toBe("Neuer Test: Purina im Test: 69/100 Punkte");
    expect(neuerTestText("Purina im Test", 69)).toBe("Neuer Test: Purina im Test – 69/100 Punkte");
  });
  it("hängt keine abweichende Zahl an und verändert nie den Score", () => {
    expect(neuerTestText("Futter X im Test: 62/100 Punkte", 75)).toBe("Neuer Test: Futter X im Test: 62/100 Punkte – 75/100 Punkte");
  });
});
