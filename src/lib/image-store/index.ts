import "server-only";
import { put } from "@vercel/blob";
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { blobBilderBaseUrl, BILDER_DATEINAME } from "@/lib/image-hosts";

/** Obergrenze je gespeicherter Datei (wie bisher im Bucket „bilder“). */
export const MAX_STORED_IMAGE_BYTES = 5 * 1024 * 1024;

export type StoredImage = { url: string } | { error: string; status: number };
export type StoredEntry = { name: string; size: number };
export type ImageStore = {
  kind: "blob" | "local";
  /** Speichert eine fertige WebP-Datei unter `bilder/<name>`. Überschreibt nie. */
  put(name: string, body: Buffer): Promise<StoredImage>;
  /** Tatsächlich gespeicherte Dateien (Grundlage des Manifests). Nicht für alle Speicher verfügbar. */
  list?(): Promise<StoredEntry[]>;
};

const OBJECT_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/;
const FAILED = "Speichern des Bildes fehlgeschlagen.";
const EXISTS = "Ein Bild mit diesem Namen existiert bereits. Bitte laden Sie es erneut hoch.";
const TOO_BIG = "Das optimierte Bild ist größer als 5 MB. Bitte ein kleineres Foto wählen.";

function pruefe(name: string, body: Buffer): { error: string; status: number } | null {
  if (!OBJECT_NAME.test(name) || name.length > 120 || !BILDER_DATEINAME.test(name)) return { error: "Ungültiger Dateiname.", status: 400 };
  if (body.byteLength > MAX_STORED_IMAGE_BYTES) return { error: TOO_BIG, status: 413 };
  return null;
}

/** Vercel Blob: öffentlicher Store, Pfad `bilder/<name>`, ohne Zufallssuffix, kein Überschreiben, ein Jahr Cache. */
export function blobStore(token: string): ImageStore {
  return {
    kind: "blob",
    async put(name, body) {
      const bad = pruefe(name, body);
      if (bad) return bad;
      try {
        const res = await put(`bilder/${name}`, body, {
          access: "public",
          token,
          contentType: "image/webp",
          addRandomSuffix: false,
          allowOverwrite: false,
          cacheControlMaxAge: 31536000,
        });
        return { url: res.url };
      } catch (e) {
        const msg = e instanceof Error ? e.message : "";
        console.error("upload: blob", e instanceof Error ? e.name : "Fehler");
        return /already exists/i.test(msg) ? { error: EXISTS, status: 409 } : { error: FAILED, status: 500 };
      }
    },
  };
}

/** Nur für lokale Tests: schreibt in ein Verzeichnis, ohne Netzwerk. */
export function localStore(dir: string): ImageStore {
  return {
    kind: "local",
    async put(name, body) {
      const bad = pruefe(name, body);
      if (bad) return bad;
      await mkdir(dir, { recursive: true });
      try {
        await writeFile(path.join(dir, name), body, { flag: "wx" });
      } catch (e) {
        return (e as NodeJS.ErrnoException).code === "EEXIST" ? { error: EXISTS, status: 409 } : { error: FAILED, status: 500 };
      }
      return { url: `${blobBilderBaseUrl()}/${name}` };
    },
    async list() {
      const names = await readdir(dir).catch(() => [] as string[]);
      return Promise.all(names.sort().map(async (name) => ({ name, size: (await stat(path.join(dir, name))).size })));
    },
  };
}

export const MISSING_STORE = "Der Bildspeicher ist nicht eingerichtet. Bitte setzen Sie BLOB_READ_WRITE_TOKEN (Vercel Blob, Store futterpruefer-bilder).";
export class ImageStoreConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageStoreConfigError";
  }
}

/**
 * Auswahl des Speichers. Neue Uploads gehen ausschließlich nach Vercel Blob:
 * 1. `IMAGE_STORE_LOCAL_DIR` (nur lokal, nie mit Blob-Token oder auf Vercel): Verzeichnis für Tests.
 * 2. `BLOB_READ_WRITE_TOKEN`: Vercel Blob.
 * 3. sonst Fehler. Es gibt keinen stillen Rückfall auf Supabase.
 */
export function selectImageStore(env: NodeJS.ProcessEnv = process.env): ImageStore {
  const local = env.IMAGE_STORE_LOCAL_DIR?.trim();
  const token = env.BLOB_READ_WRITE_TOKEN?.trim();
  if (local) {
    if (token || env.VERCEL) throw new ImageStoreConfigError("IMAGE_STORE_LOCAL_DIR ist nur ohne Blob-Token und außerhalb von Vercel erlaubt.");
    return localStore(local);
  }
  if (!token) throw new ImageStoreConfigError(MISSING_STORE);
  return blobStore(token);
}
