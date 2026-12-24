import { describe, expect, it, vi } from "vitest";
import {
  INDEXNOW_KEY,
  buildIndexNowPayload,
  checkCanonicalUrl,
  contentSaveChanges,
  isPubliclyLive,
  prepareIndexNowBatch,
  submitIndexNow,
} from "./indexnow";

const O = "https://xn--futterprfer-0hb.de";
const prod = { VERCEL_ENV: "production" };

function fakeFetch(status: number) {
  const calls: Array<{ url: string; body: unknown }> = [];
  const impl = vi.fn(async (url: string, init: RequestInit) => {
    calls.push({ url, body: JSON.parse(String(init.body)) });
    return new Response("", { status });
  });
  return { impl, calls };
}

describe("IndexNow: kanonischer Host", () => {
  it("akzeptiert den exakten kanonischen Host und Pfade", () => {
    expect(checkCanonicalUrl(O + "/tests")).toEqual({ ok: true, url: O + "/tests" });
    expect(checkCanonicalUrl("/tests")).toEqual({ ok: true, url: O + "/tests" });
    expect(checkCanonicalUrl(O + "/alleinfuttermittel-hund/beispiel-test")).toMatchObject({ ok: true });
    expect(checkCanonicalUrl("https://futterprüfer.de/tests")).toEqual({ ok: true, url: O + "/tests" });
    expect(checkCanonicalUrl(O)).toEqual({ ok: true, url: O });
    expect(checkCanonicalUrl("/")).toEqual({ ok: true, url: O });
  });

  it.each([
    ["ASCII-Redirect-Domain", "https://futterpruefer.de/tests"],
    ["www", "https://www.xn--futterprfer-0hb.de/tests"],
    ["localhost", "http://localhost:3000/tests"],
    ["localhost https", "https://localhost/tests"],
    ["vercel.app", "https://futterpruefer.vercel.app/tests"],
    ["Preview", "https://futterpruefer-git-feat-abc.vercel.app/tests"],
    ["fremder Host", "https://example.com/tests"],
    ["http statt https", "http://xn--futterprfer-0hb.de/tests"],
    ["Pilot-Host", "https://pilot.xn--futterprfer-0hb.de/tests"],
  ])("lehnt %s ab", (_n, url) => {
    expect(checkCanonicalUrl(url).ok).toBe(false);
  });

  it.each([
    "/admin",
    "/admin/tests",
    "/api/revalidate",
    "/suche",
    "/suche?q=acana",
    "/vorschau-testvorlage",
    "/pilot/test",
    "/blog/pilotprojekt",
    "/tests?seite=2",
    "/tests#top",
    "/tests/",
    "//example.com/tests",
    "/sitemap.xml",
    "/" + INDEXNOW_KEY + ".txt",
  ])("lehnt Pfad %s ab", (p) => {
    expect(checkCanonicalUrl(p).ok).toBe(false);
    expect(checkCanonicalUrl(O + p).ok).toBe(false);
  });
});

describe("IndexNow: Batch", () => {
  it("dedupliziert URLs pro Batch (auch Pfad vs. absolute URL)", () => {
    const b = prepareIndexNowBatch([{ url: "/tests" }, { url: O + "/tests" }, { url: "https://futterprüfer.de/tests" }, { url: "/blog" }]);
    expect(b.urls).toEqual([O + "/tests", O + "/blog"]);
    expect(b.rejected).toEqual([]);
  });

  it("akzeptiert eine ausdrücklich gelöschte URL", () => {
    const b = prepareIndexNowBatch([{ url: "/blog/alter-artikel", change: "deleted" }]);
    expect(b.urls).toEqual([O + "/blog/alter-artikel"]);
  });

  it("liefert das standardkonforme Payload-Format", () => {
    expect(buildIndexNowPayload([O + "/tests"])).toEqual({
      host: "xn--futterprfer-0hb.de",
      key: INDEXNOW_KEY,
      keyLocation: O + "/" + INDEXNOW_KEY + ".txt",
      urlList: [O + "/tests"],
    });
    expect(INDEXNOW_KEY).toMatch(/^[a-f0-9]{32}$/);
  });
});

describe("IndexNow: Senden", () => {
  it("sendet in Produktion und wertet 200/202 als Erfolg", async () => {
    for (const s of [200, 202]) {
      const f = fakeFetch(s);
      const r = await submitIndexNow([{ url: "/tests", change: "updated" }], { env: prod, fetchImpl: f.impl, log: () => {} });
      expect(r.sent).toBe(true);
      expect(r.status).toBe(s);
      expect(f.calls[0].url).toBe("https://api.indexnow.org/indexnow");
      expect(f.calls[0].body).toEqual(buildIndexNowPayload([O + "/tests"]));
    }
  });

  it("sendet nicht in Preview, lokal oder bei SITE_NOINDEX=1", async () => {
    for (const env of [{ VERCEL_ENV: "preview" }, {}, { VERCEL_ENV: "production", SITE_NOINDEX: "1" }]) {
      const f = fakeFetch(200);
      const r = await submitIndexNow([{ url: "/tests" }], { env, fetchImpl: f.impl, log: () => {} });
      expect(r.sent).toBe(false);
      expect(r.skipped).toBeTruthy();
      expect(f.impl).not.toHaveBeenCalled();
    }
  });

  it("strict: sendet nichts, wenn eine URL abgelehnt wird", async () => {
    const f = fakeFetch(200);
    const r = await submitIndexNow([{ url: "/tests" }, { url: "https://futterpruefer.de/tests" }], { env: prod, fetchImpl: f.impl, strict: true, log: () => {} });
    expect(r.sent).toBe(false);
    expect(r.rejected).toHaveLength(1);
    expect(f.impl).not.toHaveBeenCalled();
  });

  it("nicht strict: sendet nur die gültigen URLs", async () => {
    const f = fakeFetch(200);
    const r = await submitIndexNow([{ url: "/tests" }, { url: "/admin" }], { env: prod, fetchImpl: f.impl, log: () => {} });
    expect(r.sent).toBe(true);
    expect(f.calls[0].body).toEqual(buildIndexNowPayload([O + "/tests"]));
  });

  it("wirft nie bei Netzwerkfehler oder Timeout", async () => {
    const impl = vi.fn(async () => {
      throw new Error("network down");
    });
    const r = await submitIndexNow([{ url: "/tests" }], { env: prod, fetchImpl: impl, log: () => {} });
    expect(r.sent).toBe(false);
    expect(r.error).toBe("network down");

    const slow = vi.fn(
      (_u: string, init: RequestInit) =>
        new Promise<Response>((_res, rej) => init.signal?.addEventListener("abort", () => rej(new Error("timeout")))),
    );
    const r2 = await submitIndexNow([{ url: "/tests" }], { env: prod, fetchImpl: slow, timeoutMs: 20, log: () => {} });
    expect(r2.sent).toBe(false);
    expect(r2.error).toBe("timeout");
  });

  it("dry-run sendet nicht", async () => {
    const f = fakeFetch(200);
    const r = await submitIndexNow([{ url: "/tests" }], { env: prod, fetchImpl: f.impl, dryRun: true, log: () => {} });
    expect(r.skipped).toBe("dry-run");
    expect(f.impl).not.toHaveBeenCalled();
  });
});

describe("IndexNow: Veröffentlichungsänderungen", () => {
  const now = new Date("2026-12-24T06:00:00Z");
  it("erkennt öffentliche Inhalte (geplante Veröffentlichung ist noch nicht öffentlich)", () => {
    expect(isPubliclyLive("PUBLISHED", new Date("2026-12-01T00:00:00Z"), now)).toBe(true);
    expect(isPubliclyLive("PUBLISHED", new Date("2027-01-01T00:00:00Z"), now)).toBe(false);
    expect(isPubliclyLive("DRAFT", null, now)).toBe(false);
  });

  it("neu veröffentlicht → created", () => {
    expect(contentSaveChanges(null, { path: "/blog/neu", live: true })).toEqual([{ url: "/blog/neu", change: "created" }]);
    expect(contentSaveChanges({ path: "/blog/neu", live: false }, { path: "/blog/neu", live: true })).toEqual([{ url: "/blog/neu", change: "created" }]);
  });

  it("öffentlich aktualisiert → updated; Slug-Wechsel meldet auch die alte URL", () => {
    expect(contentSaveChanges({ path: "/blog/a", live: true }, { path: "/blog/a", live: true })).toEqual([{ url: "/blog/a", change: "updated" }]);
    expect(contentSaveChanges({ path: "/blog/a", live: true }, { path: "/blog/b", live: true })).toEqual([
      { url: "/blog/b", change: "updated" },
      { url: "/blog/a", change: "updated" },
    ]);
  });

  it("zurück auf Entwurf → ausdrücklich gelöscht; Entwurf bleibt Entwurf → nichts", () => {
    expect(contentSaveChanges({ path: "/blog/a", live: true }, { path: "/blog/a", live: false })).toEqual([{ url: "/blog/a", change: "deleted" }]);
    expect(contentSaveChanges({ path: "/blog/a", live: false }, { path: "/blog/a", live: false })).toEqual([]);
    expect(contentSaveChanges(null, { path: "/blog/a", live: false })).toEqual([]);
  });
});
