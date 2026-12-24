// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { blogToolFor } from "@/lib/blog-tools";
import { TrockenmasseVergleich } from "./trockenmasse-vergleich";

let root: Root | null = null; let host: HTMLElement | null = null;
beforeAll(() => { (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true; });
afterEach(() => { act(() => root?.unmount()); host?.remove(); root = null; host = null; });

function mount() { host = document.createElement("div"); document.body.append(host); root = createRoot(host); act(() => root!.render(<TrockenmasseVergleich />)); return host; }
function tippe(el: HTMLInputElement, wert: string) {
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  act(() => { set.call(el, wert); el.dispatchEvent(new Event("input", { bubbles: true })); });
}
const feld = (h: HTMLElement, spalte: "Futter A" | "Futter B", label: string) => {
  const fs = [...h.querySelectorAll("fieldset")].find((f) => f.querySelector("legend")?.textContent === spalte)!;
  const l = [...fs.querySelectorAll("label")].find((x) => x.textContent?.startsWith(label))!;
  return document.getElementById(l.htmlFor) as HTMLInputElement;
};

describe("Zuordnung zum Blogartikel", () => {
  it("nur der Trockenmasse-Artikel bekommt das Modul", () => {
    expect(blogToolFor("trockenmasse-berechnen-nass-trockenfutter")).toBe("trockenmasse-vergleich");
    for (const s of ["", "toString", "__proto__", "constructor", "anderer-artikel"]) expect(blogToolFor(s)).toBeNull();
  });
});

describe("Server-HTML ohne JavaScript", () => {
  it("enthält Überschrift, Erklärtext und Rechenbeispiel", () => {
    const html = renderToStaticMarkup(<TrockenmasseVergleich />);
    expect(html).toContain("Trockenmasse-Vergleich");
    expect(html).toContain("50,0 % Rohprotein in der Trockenmasse");
    expect(html).toContain("28,9 %");
    expect(html).toContain('href="/futterrechner/hund"');
  });
});

describe("Bedienung", () => {
  it("jedes Feld hat ein Label und ist per Beschriftung auffindbar", () => {
    const h = mount();
    for (const s of ["Futter A", "Futter B"] as const) for (const l of ["Feuchtigkeit", "Rohprotein", "Rohfett", "Rohfaser", "Rohasche", "Preis je kg"]) expect(feld(h, s, l)).toBeTruthy();
    expect(h.querySelector('[role="status"]')).toBeTruthy();
  });
  it("rechnet bei zwei Futtern mit Dezimalkomma und zeigt Unterschied", () => {
    const h = mount();
    tippe(feld(h, "Futter A", "Feuchtigkeit"), "80"); tippe(feld(h, "Futter A", "Rohprotein"), "10");
    tippe(feld(h, "Futter B", "Feuchtigkeit"), "10"); tippe(feld(h, "Futter B", "Rohprotein"), "26");
    const t = h.querySelector('[role="status"]')!.textContent!;
    expect(t).toContain("50,0 %"); expect(t).toContain("28,9 %");
    expect(t).toContain("−21,1 Prozentpunkte"); expect(t).toContain("22 g Futter B");
    tippe(feld(h, "Futter A", "Rohprotein"), "10,5");
    expect(h.querySelector('[role="status"]')!.textContent).toContain("52,5 %");
  });
  it("zeigt Fehlertexte bei ungültigen Angaben und keine Zahlenwerte", () => {
    const h = mount();
    tippe(feld(h, "Futter A", "Feuchtigkeit"), "100");
    expect(h.querySelector('[role="alert"]')!.textContent).toContain("unter 100");
    tippe(feld(h, "Futter A", "Feuchtigkeit"), "abc");
    expect(h.querySelector('[role="alert"]')!.textContent).toContain("Zahl");
    expect(h.querySelector('[role="status"]')!.textContent).not.toMatch(/NaN|Infinity/);
    tippe(feld(h, "Futter A", "Feuchtigkeit"), "80"); tippe(feld(h, "Futter A", "Rohprotein"), "30");
    expect(h.querySelector('[role="alert"]')!.textContent).toContain("100 %");
  });
  it("leerer Zustand: Hinweis statt Ergebnis", () => {
    const h = mount();
    expect(h.querySelector('[role="status"]')!.textContent).toContain("Feuchtigkeit");
    expect(h.querySelector("table")).toBeNull();
  });
});
