import { afterEach, describe, expect, it, vi } from "vitest";
import { BILDER_DATEINAME, basisDatei, blobBilderBaseUrl, viaVercel } from "./image-hosts";
import { responsiveImage } from "./image-variants";
import { GET } from "../app/bilder/[name]/route";

const SB = "https://cotopvhmsqztjtdsdnoc.supabase.co/storage/v1/object/public/bilder";
const BLOB = "https://xwpsp3svpsdhnsdw.public.blob.vercel-storage.com/bilder";

describe("viaVercel", () => {
  it("Bucket- und Blob-Bilder werden zu /bilder/<Datei>, alles andere bleibt", () => {
    expect(viaVercel(`${SB}/acana-adult-small-breed-verpackung.webp`)).toBe("/bilder/acana-adult-small-breed-verpackung.webp");
    expect(viaVercel(`${SB}/x-400.webp`)).toBe("/bilder/x-400.webp");
    expect(viaVercel(`${BLOB}/acana-adult-small-breed-verpackung.webp`)).toBe("/bilder/acana-adult-small-breed-verpackung.webp");
    expect(viaVercel("https://m.media-amazon.com/images/I/71opMltmbHL._AC_SL500_.jpg")).toBe("https://m.media-amazon.com/images/I/71opMltmbHL._AC_SL500_.jpg");
    expect(viaVercel("/brand/logo.webp")).toBe("/brand/logo.webp");
    expect(viaVercel("https://evil.example/storage/v1/object/public/bilder/a.webp")).toBe("https://evil.example/storage/v1/object/public/bilder/a.webp");
    expect(viaVercel(`${SB}/ordner/a.webp`)).toBe(`${SB}/ordner/a.webp`);
    expect(viaVercel(`${SB}/..%2Fa.webp`)).toBe(`${SB}/..%2Fa.webp`);
    expect(viaVercel(`${BLOB}/ordner/a.webp`)).toBe(`${BLOB}/ordner/a.webp`);
    expect(viaVercel("https://evil.public.blob.vercel-storage.com/andere/a.webp")).toBe("https://evil.public.blob.vercel-storage.com/andere/a.webp");
    expect(viaVercel("kaputt")).toBe("kaputt");
  });
  it("Dateinamen: nur einzelne Bilddateien", () => {
    for (const ok of ["a.webp", "a-b_c.1.png", "A1.jpeg"]) expect(BILDER_DATEINAME.test(ok), ok).toBe(true);
    for (const bad of ["../a.webp", "a/b.webp", "a..webp", ".htaccess", "a.exe", "a.webp?x=1", "", "a b.webp"]) expect(BILDER_DATEINAME.test(bad), bad).toBe(false);
  });
  it("responsiveImage liefert Bucket-Bilder über /bilder und lässt Amazon unverändert", () => {
    const r = responsiveImage(`${SB}/test-bild.webp`);
    expect(r.src).toBe("/bilder/test-bild.webp");
    expect(r.src).not.toContain("supabase");
    if (r.srcSet) expect(r.srcSet).not.toContain("supabase");
    const a = responsiveImage("https://m.media-amazon.com/images/I/71opMltmbHL._AC_SL1500_.jpg");
    expect(a.src).toContain("m.media-amazon.com");
    expect(a.srcSet).toContain("300w");
  });
});

describe("blobBilderBaseUrl", () => {
  afterEach(() => {
    delete process.env.VERCEL_BLOB_BILDER_BASE_URL;
  });
  it("nimmt den Standard und gültige Blob-Overrides, sonst den Standard", () => {
    expect(blobBilderBaseUrl()).toBe(BLOB);
    process.env.VERCEL_BLOB_BILDER_BASE_URL = "https://andererstore.public.blob.vercel-storage.com/bilder/";
    expect(blobBilderBaseUrl()).toBe("https://andererstore.public.blob.vercel-storage.com/bilder");
    process.env.VERCEL_BLOB_BILDER_BASE_URL = "https://evil.example/bilder";
    expect(blobBilderBaseUrl()).toBe(BLOB);
    process.env.VERCEL_BLOB_BILDER_BASE_URL = "http://xwpsp3svpsdhnsdw.public.blob.vercel-storage.com/bilder";
    expect(blobBilderBaseUrl()).toBe(BLOB);
    process.env.VERCEL_BLOB_BILDER_BASE_URL = "https://xwpsp3svpsdhnsdw.public.blob.vercel-storage.com/geheim";
    expect(blobBilderBaseUrl()).toBe(BLOB);
  });
});

describe("Route /bilder/[name]", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.VERCEL_BLOB_BILDER_BASE_URL;
  });
  const call = (name: string) => GET(new Request("http://x/bilder/" + name), { params: Promise.resolve({ name }) });
  const bild = (body = "BILD") => new Response(body, { status: 200, headers: { "content-type": "image/webp" } });

  it("liefert das Blob-Bild mit langem Cache und ruft Supabase nicht auf", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).startsWith(BLOB)) return bild();
      throw new Error("Supabase darf bei Blob-Treffer nicht angefragt werden");
    });
    vi.stubGlobal("fetch", fetchMock);
    const res = await call("test-bild.webp");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/webp");
    expect(res.headers.get("cache-control")).toContain("s-maxage=604800");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(await res.text()).toBe("BILD");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(`${BLOB}/test-bild.webp`, expect.anything());
  });

  it("fällt bei Blob-404 auf den Supabase-Bucket zurück", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).startsWith(BLOB)) return new Response("fehlt", { status: 404, headers: { "content-type": "text/plain" } });
      if (String(url).startsWith(SB)) return bild("SUPABASE");
      throw new Error(String(url));
    });
    vi.stubGlobal("fetch", fetchMock);
    const res = await call("test-bild.webp");
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("SUPABASE");
    expect(fetchMock).toHaveBeenCalledWith(`${BLOB}/test-bild.webp`, expect.anything());
    expect(fetchMock).toHaveBeenCalledWith(`${SB}/test-bild.webp`, expect.anything());
  });

  it("fällt bei Blob-Netzwerk- oder Upstream-Fehler auf Supabase zurück", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      if (String(url).startsWith(BLOB)) throw new Error("netz");
      if (String(url).startsWith(SB)) return bild("SUPABASE");
      throw new Error(String(url));
    }));
    expect(await (await call("test-bild.webp")).text()).toBe("SUPABASE");

    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      if (String(url).startsWith(BLOB)) return new Response("nein", { status: 502, headers: { "content-type": "text/plain" } });
      if (String(url).startsWith(SB)) return bild("SUPABASE");
      throw new Error(String(url));
    }));
    const res = await call("test-bild.webp");
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("SUPABASE");
  });

  it("antwortet mit 404, wenn Blob und Supabase die Datei nicht haben", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("fehlt", { status: 404, headers: { "content-type": "text/plain" } })));
    const res = await call("fehlt.webp");
    expect(res.status).toBe(404);
    expect(res.headers.get("cache-control")).toContain("s-maxage=60");
  });

  it("fehlende Variante -400/-800: liefert die Basisdatei, kurz gecacht", async () => {
    for (const variante of ["test-bild-400.webp", "test-bild-800.webp"]) {
      const angefragt: string[] = [];
      vi.stubGlobal("fetch", vi.fn(async (url: string) => {
        angefragt.push(String(url));
        if (String(url).endsWith("/test-bild.webp") && String(url).startsWith(BLOB)) return bild("BASIS");
        return new Response("fehlt", { status: 404, headers: { "content-type": "text/plain" } });
      }));
      const res = await call(variante);
      expect(res.status, variante).toBe(200);
      expect(await res.text()).toBe("BASIS");
      expect(res.headers.get("content-type")).toBe("image/webp");
      expect(res.headers.get("cache-control")).toBe("public, max-age=300, s-maxage=300");
      expect(angefragt.some((u) => u.endsWith(`/${variante}`))).toBe(true);
    }
  });

  it("vorhandene Variante wird unverändert und lang gecacht geliefert, ohne Basisdatei anzufragen", async () => {
    const fetchMock = vi.fn(async (url: string) => (String(url).endsWith("/test-bild-400.webp") ? bild("VARIANTE") : new Response("x", { status: 404 })));
    vi.stubGlobal("fetch", fetchMock);
    const res = await call("test-bild-400.webp");
    expect(await res.text()).toBe("VARIANTE");
    expect(res.headers.get("cache-control")).toContain("s-maxage=604800");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("fehlt auch die Basisdatei: 404; Upstream-Fehler bei der Variante: kein Rückfall, 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("fehlt", { status: 404, headers: { "content-type": "text/plain" } })));
    expect((await call("weg-400.webp")).status).toBe(404);
    vi.stubGlobal("fetch", vi.fn(async () => new Response("kaputt", { status: 500 })));
    expect((await call("weg-800.webp")).status).toBe(502);
  });

  it("Rückfall nur für -400/-800.webp, nicht für andere Namen", () => {
    expect(basisDatei("a-b-400.webp")).toBe("a-b.webp");
    expect(basisDatei("a-800.webp")).toBe("a.webp");
    for (const n of ["a.webp", "a-600.webp", "a-400.png", "-400.webp", "a-400.webp.webp"]) expect(basisDatei(n), n).toBeNull();
  });

  it("wertet die Supabase-Antwort 400/not_found als fehlende Datei", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      if (String(url).startsWith(BLOB)) return new Response("Blob not found", { status: 404, headers: { "content-type": "text/plain" } });
      return new Response('{"statusCode":"404","error":"not_found","message":"Object not found","code":"NoSuchKey"}', { status: 400, headers: { "content-type": "application/json" } });
    }));
    expect((await call("fehlt.webp")).status).toBe(404);
  });

  it("ungültige Namen werden nicht weitergereicht", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    for (const n of ["../geheim.webp", "a.exe", "a/b.webp"]) expect((await call(n)).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("gesperrter Speicher oder Fehler nach Fallback: kurz gecachter Fehler, kein Bild", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      if (String(url).startsWith(BLOB)) return new Response("fehlt", { status: 404 });
      return new Response('{"message":"restricted"}', { status: 402, headers: { "content-type": "application/json" } });
    }));
    const res = await call("test-bild.webp");
    expect(res.status).toBe(502);
    expect(res.headers.get("cache-control")).toContain("s-maxage=60");
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("netz"); }));
    expect((await call("test-bild.webp")).status).toBe(502);
  });

  it("kein Inhalt, der kein Bild ist, wird ausgeliefert", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<html>", { status: 200, headers: { "content-type": "text/html" } })));
    expect((await call("test-bild.webp")).status).toBe(502);
  });

  it("nutzt einen gültigen Env-Override nur für den Blob-Host", async () => {
    process.env.VERCEL_BLOB_BILDER_BASE_URL = "https://andererstore.public.blob.vercel-storage.com/bilder";
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url) === "https://andererstore.public.blob.vercel-storage.com/bilder/test-bild.webp") return bild("OVERRIDE");
      throw new Error(String(url));
    });
    vi.stubGlobal("fetch", fetchMock);
    expect(await (await call("test-bild.webp")).text()).toBe("OVERRIDE");
  });
});
