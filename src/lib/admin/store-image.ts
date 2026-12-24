import sharp from "sharp";
import { MAX_IMAGE_WIDTH, MIN_IMAGE_WIDTH, TOO_NARROW, altSuggestion, buildImageFileName, type ImageVariant } from "@/lib/admin/upload";
import type { ImageStore } from "@/lib/image-store";
import { VARIANT_WIDTHS, variantName } from "@/lib/image-variants";

export type StoreImageResult =
  | { url: string; blur: string; altSuggestion: string; files: string[] }
  | { error: string; status: number };

/**
 * Optimiert ein Upload-Bild und speichert Varianten (-400, -800) vor der Basisdatei.
 * Ein Bild ohne Varianten darf nie im Speicher stehen, weil das srcset sie voraussetzt.
 */
export async function storeImageSet(input: Buffer, name: string, kind: "blog" | "review", variant: ImageVariant, store: ImageStore): Promise<StoreImageResult> {
  let output: Buffer;
  let blurBuf: Buffer;
  try {
    output = await sharp(input).rotate().resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true }).webp({ quality: 72 }).toBuffer();
    blurBuf = await sharp(input).rotate().resize(16, 16, { fit: "inside" }).webp({ quality: 40 }).toBuffer();
  } catch (e) {
    console.error("upload: sharp", e);
    return { error: "Das Bild konnte nicht verarbeitet werden.", status: 422 };
  }
  const outMeta = await sharp(output).metadata();
  if ((outMeta.width ?? 0) < MIN_IMAGE_WIDTH) return { error: TOO_NARROW, status: 422 };
  const blur = `data:image/webp;base64,${blurBuf.toString("base64")}`;
  const fileName = buildImageFileName(variant ? `${name} ${variant}` : name);
  const files: string[] = [];
  for (const width of VARIANT_WIDTHS) {
    let buf: Buffer;
    try {
      buf = await sharp(output).resize({ width, withoutEnlargement: true }).webp({ quality: 60 }).toBuffer();
    } catch (e) {
      console.error("upload: sharp Variante", e);
      return { error: "Das Bild konnte nicht verarbeitet werden.", status: 422 };
    }
    const n = variantName(fileName, width);
    const r = await store.put(n, buf);
    if ("error" in r) return r;
    files.push(n);
  }
  const stored = await store.put(fileName, output);
  if ("error" in stored) return stored;
  files.push(fileName);
  return { url: stored.url, blur, altSuggestion: altSuggestion(kind, name, variant), files };
}
