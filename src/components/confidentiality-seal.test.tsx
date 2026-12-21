import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ConfidentialitySeal } from "./confidentiality-seal";

describe("Vertraulichkeitssiegel", () => {
  it("nennt Einreichung, Geheimhaltung und die positive Wertung", () => {
    const html = renderToStaticMarkup(<ConfidentialitySeal heading="h2" />);
    expect(html).toContain('src="/brand/siegel-betriebsgeheimnisse.webp"');
    expect(html).toContain("Siegel von Futterprüfer.de: Betriebsgeheimnisse geschützt, Rezepturen bleiben vertraulich");
    expect(html).toContain("genaue Mengenanteile");
    expect(html).toContain("veröffentlichen wir nicht");
    expect(html).toContain("Deklaration &amp; Transparenz");
  });

  it("erscheint in der Herstelleranfrage, nicht in der allgemeinen Anfrage", () => {
    const form = readFileSync(resolve(__dirname, "contact-form.tsx"), "utf8");
    expect(form).toContain('kind === "hersteller" && (');
    expect(form).toContain("<ConfidentialitySeal");
    expect(form).toContain('href: "/methodik#transparenz"');
  });
});
