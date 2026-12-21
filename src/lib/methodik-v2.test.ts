import { describe, expect, it } from "vitest";
import { pickWinner } from "./compare-display";
import { ohneMethodikV1, v1Zuletzt, V1_KENNZEICHNUNG } from "./methodik-rank";
import { EMPFOHLEN_AB, METHODIK_V1_STAND, NOTEN_ANKER, noteFuerPunkte, notenTabelle, notenwort, notenwortFuerPunkte, ratingFor, RATING_THRESHOLDS, RATING_THRESHOLDS_V1, showsEmpfohlen, thresholdsFor } from "./scoring";

describe("Version 2: Schwellen, Siegel, Notenschlüssel C", () => {
  it("Grenzen 68/51, Version 1 80/60, Empfohlen ab 80 unabhängig von Grün", () => {
    expect(RATING_THRESHOLDS).toEqual({ gut: 68, mittel: 51 });
    expect(RATING_THRESHOLDS_V1).toEqual({ gut: 80, mittel: 60 });
    expect(EMPFOHLEN_AB).toBe(80);
    expect(EMPFOHLEN_AB).not.toBe(RATING_THRESHOLDS.gut);
    expect(thresholdsFor("1")).toBe(RATING_THRESHOLDS_V1);
    expect(thresholdsFor("")).toBe(RATING_THRESHOLDS);
    expect(thresholdsFor(null)).toBe(RATING_THRESHOLDS);
    expect(thresholdsFor("2")).toBe(RATING_THRESHOLDS);
  });
  it("Siegel „Empfohlen“ nur ab 80 und nie bei Version-1-Tests", () => {
    expect(showsEmpfohlen(79)).toBe(false);
    expect(showsEmpfohlen(80)).toBe(true);
    expect(showsEmpfohlen(68)).toBe(false);
    expect(showsEmpfohlen(92, "1")).toBe(false);
  });
  it("Noten aus den Ankern 100/72/60/51/34/0, Ampelgrenzen fallen auf Notengrenzen", () => {
    expect(NOTEN_ANKER.map((a) => a.punkte)).toEqual([100, 72, 60, 51, 34, 0]);
    const erwartet: Record<number, number> = { 100: 1.0, 91: 1.3, 80: 1.7, 78: 1.8, 76: 1.9, 72: 2.0, 71: 2.1, 69: 2.3, 68: 2.3, 67: 2.4, 60: 3.0, 59: 3.1, 52: 3.9, 51: 4.0, 50: 4.1, 34: 5.0, 18: 5.5, 0: 6.0 };
    for (const [p, n] of Object.entries(erwartet)) expect(noteFuerPunkte(Number(p)), `${p} Punkte`).toBe(n);
    for (let p = 68; p <= 100; p++) expect(noteFuerPunkte(p)).toBeLessThanOrEqual(2.3);
    for (let p = 51; p <= 67; p++) { const n = noteFuerPunkte(p); expect(n).toBeGreaterThanOrEqual(2.4); expect(n).toBeLessThanOrEqual(4.0); }
    for (let p = 0; p <= 50; p++) expect(noteFuerPunkte(p)).toBeGreaterThanOrEqual(4.1);
    expect(notenwort(1.5)).toBe("sehr gut");
    expect(notenwort(1.6)).toBe("gut");
    expect(notenwort(2.0)).toBe("gut");
    expect(notenwort(2.3)).toBe("gut");
    expect(notenwort(2.5)).toBe("gut");
    expect(notenwort(2.6)).toBe("befriedigend");
    expect(notenwort(3.1)).toBe("befriedigend");
    expect(notenwort(3.5)).toBe("befriedigend");
    expect(notenwort(3.6)).toBe("ausreichend");
    expect(notenwort(4.1)).toBe("ausreichend");
    expect(notenwort(4.5)).toBe("ausreichend");
    expect(notenwort(4.6)).toBe("mangelhaft");
    expect(notenwort(5.1)).toBe("mangelhaft");
    expect(notenwort(5.5)).toBe("mangelhaft");
    expect(notenwort(5.6)).toBe("ungenügend");
    expect(notenwort(6.0)).toBe("ungenügend");
    expect(noteFuerPunkte(72)).toBe(2.0);
    expect(notenwortFuerPunkte(72)).toBe("gut");
    expect(ratingFor(72)).toBe("gut");
    expect(notenwortFuerPunkte(85)).toBe("sehr gut");
    expect(notenwortFuerPunkte(84)).toBe("gut");
  });
  it("Notentabelle folgt deutschen Schulnoten und bleibt lückenlos zu Punkten, Note und Ampel", () => {
    expect(notenTabelle()).toEqual([
      { punkte: "85–100", note: "1,0–1,5 sehr gut", ampel: "Grün" },
      { punkte: "68–84", note: "1,6–2,3 gut", ampel: "Grün" },
      { punkte: "66–67", note: "2,4–2,5 gut", ampel: "Gelb" },
      { punkte: "56–65", note: "2,6–3,4 befriedigend", ampel: "Gelb" },
      { punkte: "51–55", note: "3,6–4,0 ausreichend", ampel: "Gelb" },
      { punkte: "42–50", note: "4,1–4,5 ausreichend", ampel: "Rot" },
      { punkte: "16–41", note: "4,6–5,5 mangelhaft", ampel: "Rot" },
      { punkte: "0–15", note: "5,6–6,0 ungenügend", ampel: "Rot" },
    ]);
    const ampelWort = { gut: "Grün", mittel: "Gelb", schlecht: "Rot" } as const;
    for (let p = 0; p <= 100; p++) {
      const note = noteFuerPunkte(p);
      const wort = notenwort(note);
      const zeile = notenTabelle().find((z) => {
        const [von, bis] = z.punkte.split("–").map(Number);
        return p >= von && p <= (bis ?? von);
      });
      expect(zeile, `${p} Punkte`).toBeDefined();
      expect(zeile!.note.endsWith(` ${wort}`)).toBe(true);
      expect(zeile!.ampel).toBe(ampelWort[ratingFor(p)]);
    }
  });
});

describe("T3: Tests auf Methodik Version 1 nicht zwischen Version-2-Werten ranken", () => {
  it("v1Zuletzt: Version 2 in ihrer Reihenfolge, Version 1 stabil am Ende", () => {
    const rows = [{ id: "a", methodikVersion: "1" }, { id: "b", methodikVersion: "" }, { id: "c", methodikVersion: "1" }, { id: "d", methodikVersion: null }];
    expect(v1Zuletzt(rows).map((r) => r.id)).toEqual(["b", "d", "a", "c"]);
  });
  it("Filter für Listen ohne Version 1 und Kennzeichnung", () => {
    expect(ohneMethodikV1()).toEqual({ methodikVersion: { not: "1" } });
    expect(V1_KENNZEICHNUNG).toBe(`Bewertungsstand ${METHODIK_V1_STAND} · Methodik Version 1`);
    expect(V1_KENNZEICHNUNG).toBe("Bewertungsstand 27.10.2026 · Methodik Version 1");
  });
  it("kein Produktname im Code der Version-1-Logik", () => {
    for (const f of [ohneMethodikV1.toString(), v1Zuletzt.toString(), V1_KENNZEICHNUNG]) expect(f).not.toMatch(/tierliebhaber|medidog/i);
  });
});

describe("V13: Gleichstandsregel im Vergleich", () => {
  it("höchste Punktzahl gewinnt, nur ab Gelb", () => {
    expect(pickWinner([{ id: "a", totalScore: 60 }, { id: "b", totalScore: 55 }])).toBe("a");
    expect(pickWinner([{ id: "a", totalScore: 50 }, { id: "b", totalScore: 40 }])).toBeNull();
    expect(pickWinner([{ id: "a", totalScore: 51 }])).toBe("a");
  });
  it("bei Gleichstand entscheidet das Nährstoffprofil, dann der Preis je 1.000 kcal", () => {
    expect(pickWinner([{ id: "a", totalScore: 59, scoreNutrients: 16 }, { id: "b", totalScore: 59, scoreNutrients: 16 }, { id: "c", totalScore: 59, scoreNutrients: 12 }])).toBeNull();
    expect(pickWinner([{ id: "a", totalScore: 59, scoreNutrients: 16, pricePer1000kcal: 5 }, { id: "b", totalScore: 59, scoreNutrients: 16, pricePer1000kcal: 7 }, { id: "c", totalScore: 59, scoreNutrients: 12, pricePer1000kcal: 1 }])).toBe("a");
    expect(pickWinner([{ id: "a", totalScore: 59, scoreNutrients: 12 }, { id: "b", totalScore: 59, scoreNutrients: 16 }])).toBe("b");
  });
  it("Tests auf Methodik Version 1 sind nie Sieger", () => {
    expect(pickWinner([{ id: "v1", totalScore: 92, methodikVersion: "1" }, { id: "x", totalScore: 55 }])).toBe("x");
    expect(pickWinner([{ id: "v1", totalScore: 92, methodikVersion: "1" }])).toBeNull();
  });
});
