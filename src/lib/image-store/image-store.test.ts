// @vitest-environment node
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { storeImageSet } from "@/lib/admin/store-image";
import { ImageStoreConfigError, MISSING_STORE, localStore, selectImageStore } from "@/lib/image-store";
import { variantName } from "@/lib/image-variants";

vi.mock("server-only", () => ({}));

let dir: string;
beforeEach(async () => { dir = await mkdtemp(path.join(tmpdir(), "fp-store-")); });
afterEach(async () => { await rm(dir, { recursive: true, force: true }); });

const jpegW = (width: number) => sharp({ create: { width, height: Math.round(width * 0.66), channels: 3, background: "#cc6633" } }).jpeg().toBuffer();
const jpeg = () => sharp({ create: { width: 1800, height: 1200, channels: 3, background: "#cc6633" } }).jpeg().toBuffer();

describe("Upload-Pfad (lokaler Store)", () => {
  it("speichert Basisdatei und -400/-800 mit echten Maßen und MIME webp", async () => {
    const store = localStore(dir);
    const r = await storeImageSet(await jpeg(), "Manifest Beispiel Futter", "review", "", store);
    expect("error" in r).toBe(false);
    if ("error" in r) return;
    const listed = (await store.list!()).map((e) => e.name).sort();
    const base = r.files[r.files.length - 1];
    expect(listed).toEqual([base, variantName(base, 400), variantName(base, 800)].sort());
    for (const [name, maxW] of [[base, 1000], [variantName(base, 800), 800], [variantName(base, 400), 400]] as const) {
      const meta = await sharp(await readFile(path.join(dir, name))).metadata();
      expect(meta.format).toBe("webp");
      expect(meta.width).toBeLessThanOrEqual(maxW);
      expect(meta.height).toBeGreaterThan(0);
    }
    expect(r.url).toMatch(/\/bilder\/[a-z0-9-]+-w1000\.webp$/);
  });

  it("legt Varianten vor der Basisdatei ab und überschreibt nie", async () => {
    const order: string[] = [];
    const store = { ...localStore(dir), put: async (n: string, b: Buffer) => { order.push(n); return localStore(dir).put(n, b); } };
    const first = await storeImageSet(await jpeg(), "Reihenfolge Test", "blog", "", store);
    expect("error" in first).toBe(false);
    expect(order[0]).toMatch(/-400\.webp$/);
    expect(order[1]).toMatch(/-800\.webp$/);
    expect(order[2]).not.toMatch(/-(400|800)\.webp$/);
    const name = order[2];
    expect(await localStore(dir).put(name, Buffer.from("neu"))).toMatchObject({ status: 409 });
  });

  it("lehnt ungültige Namen und zu große Dateien ab", async () => {
    const s = localStore(dir);
    expect(await s.put("../x.webp", Buffer.from("a"))).toMatchObject({ status: 400 });
    expect(await s.put("ok.webp", Buffer.alloc(5 * 1024 * 1024 + 1))).toMatchObject({ status: 413 });
  });
});

describe("selectImageStore", () => {
  it("nimmt Blob mit Token, lokal ohne Token, sonst Fehler ohne Rückfall auf Supabase", () => {
    expect(selectImageStore({ BLOB_READ_WRITE_TOKEN: "x" } as unknown as NodeJS.ProcessEnv).kind).toBe("blob");
    expect(selectImageStore({ IMAGE_STORE_LOCAL_DIR: dir } as unknown as NodeJS.ProcessEnv).kind).toBe("local");
    expect(() => selectImageStore({ SUPABASE_URL: "https://cotopvhmsqztjtdsdnoc.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "x" } as unknown as NodeJS.ProcessEnv)).toThrow(ImageStoreConfigError);
    expect(() => selectImageStore({} as unknown as NodeJS.ProcessEnv)).toThrow(MISSING_STORE);
  });
  it("verbietet den lokalen Store neben Blob-Token oder auf Vercel", () => {
    expect(() => selectImageStore({ IMAGE_STORE_LOCAL_DIR: dir, BLOB_READ_WRITE_TOKEN: "x" } as unknown as NodeJS.ProcessEnv)).toThrow();
    expect(() => selectImageStore({ IMAGE_STORE_LOCAL_DIR: dir, VERCEL: "1" } as unknown as NodeJS.ProcessEnv)).toThrow();
  });
});

describe("Blob-Store ruft put mit festen Optionen", () => {
  it("Pfad bilder/<name>, öffentlich, ohne Suffix und Überschreiben", async () => {
    const put = vi.fn().mockResolvedValue({ url: "https://abc.public.blob.vercel-storage.com/bilder/a.webp" });
    vi.doMock("@vercel/blob", () => ({ put }));
    vi.resetModules();
    const { blobStore } = await import("@/lib/image-store");
    const r = await blobStore("tok").put("a-b.webp", Buffer.from("x"));
    expect(r).toEqual({ url: "https://abc.public.blob.vercel-storage.com/bilder/a.webp" });
    expect(put).toHaveBeenCalledWith("bilder/a-b.webp", expect.any(Buffer), expect.objectContaining({ access: "public", addRandomSuffix: false, allowOverwrite: false, contentType: "image/webp", cacheControlMaxAge: 31536000 }));
    vi.doUnmock("@vercel/blob");
  });
});

describe("srcset-Breiten", () => {
  it("der Descriptor der Basisdatei entspricht der Upload-Obergrenze, nicht mehr", async () => {
    const { MAX_IMAGE_WIDTH } = await import("@/lib/admin/upload");
    const { ORIGINAL_WIDTH } = await import("@/lib/image-variants");
    expect(ORIGINAL_WIDTH).toBe(MAX_IMAGE_WIDTH);
  });
});

describe("Mindestbreite (keine falschen srcset-Breiten)", () => {
  it("lehnt Quellen unter 1000 px ab und speichert dabei nichts", async () => {
    for (const w of [640, 799, 800, 999]) {
      const store = localStore(dir);
      const r = await storeImageSet(await jpegW(w), `Schmal ${w}`, "review", "", store);
      expect(r).toMatchObject({ status: 422 });
      expect(await store.list!()).toEqual([]);
    }
  });
  it("nimmt Quellen ab 1000 px an; Basis 1000 px, -800 und -400 genau so breit wie ihr Descriptor", async () => {
    for (const w of [1000, 1200]) {
      const d = await mkdtemp(path.join(tmpdir(), "fp-store-w-"));
      const store = localStore(d);
      const r = await storeImageSet(await jpegW(w), `Breit ${w}`, "review", "", store);
      expect("error" in r).toBe(false);
      if ("error" in r) return;
      const widths: Record<string, number | undefined> = {};
      for (const n of r.files) widths[n] = (await sharp(await readFile(path.join(d, n))).metadata()).width;
      const base = r.files[r.files.length - 1];
      expect(widths[base]).toBe(1000);
      expect(widths[variantName(base, 800)]).toBe(800);
      expect(widths[variantName(base, 400)]).toBe(400);
    }
  });
  it("EXIF-gedrehte Hochformat-Quellen zählen nach dem Drehen", async () => {
    const portrait = await sharp({ create: { width: 1200, height: 800, channels: 3, background: "#336699" } }).jpeg().withMetadata({ orientation: 6 }).toBuffer();
    const store = localStore(dir);
    const r = await storeImageSet(portrait, "Gedreht", "review", "", store);
    expect(r).toMatchObject({ status: 422 });
  });
});
