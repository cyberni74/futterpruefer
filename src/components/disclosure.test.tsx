import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Disclosure } from "./disclosure";

describe("Disclosure", () => {
  it("mit Partnerlinks (Standard): Satz zur Finanzierung über Amazon-Partnerlinks", () => {
    for (const h of [renderToStaticMarkup(<Disclosure />), renderToStaticMarkup(<Disclosure partnerLinks />)]) {
      expect(h).toContain('aria-label="Offenlegung"');
      expect(h).toContain("Wir finanzieren uns über Amazon-Partnerlinks");
      expect(h).toContain("Nicht vom Hersteller beauftragt.");
    }
  });
  it("ohne Partnerlinks: kein Satz zu Partnerlinks oder Provision, Rest bleibt", () => {
    const h = renderToStaticMarkup(<Disclosure partnerLinks={false} />);
    expect(h).not.toMatch(/Partnerlink|Provision|Amazon/);
    expect(h).toContain("Nicht vom Hersteller beauftragt.");
    expect(h).toContain("keinen Einfluss auf die Bewertung. Wie wir bewerten, steht in unserer");
    expect(h).toContain('href="/methodik"');
  });
  it("beide Testseiten übergeben, ob der Test einen Amazon-Link enthält", () => {
    const wurzel = resolve(__dirname, "../..");
    const klassisch = readFileSync(resolve(wurzel, "src/app/(site)/[kategorie]/[slug]/page.tsx"), "utf8");
    const v2 = readFileSync(resolve(wurzel, "src/app/(site)/[kategorie]/v2-article.tsx"), "utf8");
    expect(klassisch).toContain("<Disclosure partnerLinks={Boolean(amazonUrl)} />");
    expect(v2).toContain("<Disclosure partnerLinks={partnerLinks} />");
    expect(v2).toMatch(/const partnerLinks = Boolean\(\s*kaufLink\(data\)/);
  });
});
