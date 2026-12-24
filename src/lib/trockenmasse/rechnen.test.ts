import { describe, expect, it } from "vitest";
import { berechne, inTrockenmasse, LEERE_EINGABE, parseZahl, trockenmasse, vergleiche, type FutterEingabe } from "./rechnen";
import { inTs, trockenmasse as tmAlt } from "@/lib/futterrechner/energie";
import { differenzPp } from "./format";

const e = (o: Partial<FutterEingabe>): FutterEingabe => ({ ...LEERE_EINGABE, ...o });
const ok = (o: Partial<FutterEingabe>) => { const r = berechne(e(o)); if (r.status !== "ok") throw new Error(r.status); return r; };

describe("Rechenlogik", () => {
  it("bekannte Werte", () => {
    expect(inTrockenmasse(10, 80)).toBeCloseTo(50, 10);
    expect(inTrockenmasse(26, 10)).toBeCloseTo(28.8889, 4);
    expect(trockenmasse(80)).toBe(20);
  });
  it("entspricht den Formeln des Futterrechners (nur lesend verglichen)", () => {
    for (const [w, f] of [[10, 80], [26, 10], [7.5, 78.5], [0, 0]] as const) {
      expect(inTrockenmasse(w, f)).toBeCloseTo(inTs(w, f), 12);
      expect(trockenmasse(f)).toBe(tmAlt(f));
    }
  });
  it("Dezimalkomma, Leerzeichen und leere Felder (leer ist nie 0)", () => {
    expect(parseZahl(" 7,5 ", "x")).toEqual({ wert: 7.5 });
    expect(parseZahl("", "x")).toEqual({ wert: null });
    expect(parseZahl(null, "x")).toEqual({ wert: null });
    expect(parseZahl(undefined, "x")).toEqual({ wert: null });
    for (const t of ["abc", "-3", "1,2,3", "1e3", "Infinity", "+5"]) expect(parseZahl(t, "x").fehler).toBeTruthy();
  });
  it("Feuchtigkeit fehlt: leer; 0 ist gültig", () => {
    expect(berechne(LEERE_EINGABE)).toEqual({ status: "leer" });
    const r = ok({ feuchte: "0", protein: "30" });
    expect(r.ts).toBe(100);
    expect(r.zeilen[0].inTs).toBe(30);
  });
  it("Grenzen der Feuchtigkeit: 100 und mehr sind Fehler, 99,9 geht", () => {
    for (const f of ["100", "100,5", "250"]) expect(berechne(e({ feuchte: f })).status).toBe("fehler");
    const r = ok({ feuchte: "99,9", protein: "0,05" });
    expect(r.ts).toBeCloseTo(0.1, 10);
    expect(Number.isFinite(r.zeilen[0].inTs)).toBe(true);
  });
  it("Fehlertexte bei ungültiger Eingabe, nie NaN oder Infinity im Ergebnis", () => {
    const r = berechne(e({ feuchte: "x", protein: "-2" }));
    expect(r.status).toBe("fehler");
    expect(r.status === "fehler" && r.fehler).toHaveLength(2);
  });
  it("Summe über 100 % wird abgelehnt, genau 100 % nicht", () => {
    expect(berechne(e({ feuchte: "80", protein: "15", fett: "10" })).status).toBe("fehler");
    expect(berechne(e({ feuchte: "80", protein: "10", fett: "10" })).status).toBe("ok");
  });
  it("nur angegebene Nährstoffe erscheinen", () => {
    const r = ok({ feuchte: "10", protein: "26", asche: "" });
    expect(r.zeilen.map((z) => z.key)).toEqual(["protein"]);
  });
  it("Preis je kg Trockenmasse nur mit Preis", () => {
    expect(ok({ feuchte: "80" }).preisJeKgTs).toBeNull();
    expect(ok({ feuchte: "80", preis: "5" }).preisJeKgTs).toBeCloseTo(25, 10);
    expect(ok({ feuchte: "0", preis: "0" }).preisJeKgTs).toBe(0);
  });
  it("Vergleich: Differenz in Prozentpunkten und Grammäquivalent", () => {
    const a = ok({ feuchte: "80", protein: "10", fett: "6" });
    const b = ok({ feuchte: "10", protein: "26" });
    const v = vergleiche(a, b);
    expect(v.zeilen.map((z) => z.key)).toEqual(["protein"]);
    expect(v.zeilen[0].differenz).toBeCloseTo(28.8889 - 50, 3);
    expect(v.grammB).toBeCloseTo((100 * 20) / 90, 10);
    expect(v.preisDifferenzTs).toBeNull();
    const c = ok({ feuchte: "80", preis: "5" }); const d = ok({ feuchte: "10", preis: "4" });
    expect(vergleiche(c, d).preisDifferenzTs).toBeCloseTo(4 / 0.9 - 25, 8);
  });
  it("Formatierung der Differenz", () => {
    expect(differenzPp(-21.1111)).toBe("−21,1 Prozentpunkte");
    expect(differenzPp(4.25)).toBe("+4,3 Prozentpunkte");
    expect(differenzPp(0)).toBe("±0,0 Prozentpunkte");
  });
});
