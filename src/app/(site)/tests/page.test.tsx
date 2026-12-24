import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/review-listing", () => ({ ReviewListing: () => null }));
vi.mock("@/lib/queries", () => ({
  getCategories: vi.fn(async () => []),
  getHubCounts: vi.fn(async () => ({ alleinHund: 51, alleinKatze: 25, ergHund: 84, ergKatze: 10, tests: 170, posts: 93 })),
}));

import { generateMetadata } from "./page";

describe("Metadaten /tests", () => {
  it("nennt Tierart und die dynamische Zahl veröffentlichter Tests (freigegebener Wortlaut Paket 8.2)", async () => {
    const metadata = await generateMetadata();
    expect(metadata.title).toBe("Futtertests Hund & Katze: alle 170 Ergebnisse");
    expect(metadata.description).toBe("Alle 170 Futtertests für Hund und Katze: Hundefutter, Katzenfutter und Ergänzungsfutter mit Punkten, Note und Ampel. Filtern nach Tierart und Punkten.");
    expect((metadata.description as string).length).toBeLessThanOrEqual(160);
    expect(metadata.alternates?.canonical).toBe("/tests");
  });
});
