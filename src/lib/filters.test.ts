import { describe, expect, it } from "vitest";
import { orderByFor, parseCompareIds, parseFilters } from "./filters";

describe("parseFilters", () => {
  it("Defaults bei leer/null", () => {
    expect(parseFilters(null)).toEqual({ sort: "punkte", preis: null, tier: null, min: 0, marke: null, seite: 1 });
    expect(parseFilters({})).toEqual({ sort: "punkte", preis: null, tier: null, min: 0, marke: null, seite: 1 });
  });
  it("ignoriert ungültige Werte", () => {
    expect(parseFilters({ sort: "drop table", preis: "BILLIG", tier: "PFERD", min: "abc" })).toEqual({ sort: "punkte", preis: null, tier: null, min: 0, marke: null, seite: 1 });
  });
  it("übernimmt gültige Werte und begrenzt min", () => {
    expect(parseFilters({ sort: "neu", preis: "PREMIUM", tier: "KATZE", min: "150" })).toEqual({ sort: "neu", preis: "PREMIUM", tier: "KATZE", min: 100, marke: null, seite: 1 });
    expect(parseFilters({ sort: ["preis_auf", "neu"] }).sort).toBe("preis_auf");
    expect(parseFilters({ marke: "  mammaly " }).marke).toBe("mammaly");
    expect(parseFilters({ marke: "" }).marke).toBeNull();
  });
  it("orderBy", () => expect(orderByFor("punkte")[0]).toEqual({ totalScore: "desc" }));
});

describe("parseCompareIds", () => {
  it("max. 3, eindeutig, sicher", () => {
    expect(parseCompareIds("cabc12345,cabc12345,x';--,cdef67890,cghi11111,cjkl22222")).toEqual(["cabc12345", "cdef67890", "cghi11111"]);
    expect(parseCompareIds(undefined)).toEqual([]);
  });
});

describe("Seitenparameter und Hilfen", () => {
  it("seite: nur ganze Zahlen ab 1, sonst 1", () => {
    expect(parseFilters({ seite: "3" }).seite).toBe(3);
    for (const v of ["0", "-2", "abc", "", "NaN"]) expect(parseFilters({ seite: v }).seite, v).toBe(1);
    expect(parseFilters({ seite: "2.7" }).seite).toBe(2);
    expect(parseFilters({ seite: "999999" }).seite).toBe(1000);
  });
  it("filterQuery: Standardwerte entfallen, Seite 1 hat keinen Parameter", async () => {
    const { filterQuery, paginate } = await import("./filters");
    const f = parseFilters({});
    expect(filterQuery(f)).toBe("");
    expect(filterQuery({ ...f, sort: "neu", marke: "Hund & Co", min: 75 }, 3)).toBe("?sort=neu&marke=Hund+%26+Co&min=75&seite=3");
    const p = paginate(Array.from({ length: 170 }, (_, i) => i), 8);
    expect([p.seiten, p.von, p.bis, p.page.length]).toEqual([8, 169, 170, 2]);
    expect(paginate([], 4)).toMatchObject({ seiten: 1, seite: 1, von: 0, bis: 0, page: [] });
  });
});
