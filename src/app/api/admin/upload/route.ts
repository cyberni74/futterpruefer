import sharp from "sharp";
import { auth } from "@/auth";
import { MAX_UPLOAD_BYTES, isAllowedSharpFormat, parseVariant } from "@/lib/admin/upload";
import { storeImageSet } from "@/lib/admin/store-image";
import { ImageStoreConfigError, selectImageStore } from "@/lib/image-store";

export const dynamic = "force-dynamic";

function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return error("Nicht angemeldet.", 401);

  const len = Number(request.headers.get("content-length") ?? 0);
  if (len > MAX_UPLOAD_BYTES + 64 * 1024) return error("Die Datei ist größer als 8 MB.", 413);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return error("Ungültige Anfrage.", 400);
  }
  const file = form.get("file");
  const name = String(form.get("name") ?? "").slice(0, 200);
  const kind = form.get("kind") === "blog" ? "blog" : "review";
  const variant = kind === "review" ? parseVariant(form.get("variant")) : "";
  if (!(file instanceof File) || file.size === 0) return error("Keine Datei erhalten.", 400);
  if (file.size > MAX_UPLOAD_BYTES) return error("Die Datei ist größer als 8 MB.", 413);

  const input = Buffer.from(await file.arrayBuffer());
  let meta: Awaited<ReturnType<ReturnType<typeof sharp>["metadata"]>>;
  try {
    meta = await sharp(input).metadata();
  } catch {
    return error("Die Datei ist kein gültiges Bild.", 415);
  }
  if (!isAllowedSharpFormat(meta.format, meta.compression)) return error("Nur JPEG, PNG, WebP oder AVIF erlaubt.", 415);

  let store: ReturnType<typeof selectImageStore>;
  try {
    store = selectImageStore();
  } catch (e) {
    return error(e instanceof ImageStoreConfigError ? e.message : "Der Bildspeicher ist falsch konfiguriert.", 503);
  }
  const result = await storeImageSet(input, name, kind, variant, store);
  if ("error" in result) return error(result.error, result.status);
  return Response.json({ url: result.url, blur: result.blur, altSuggestion: result.altSuggestion });
}
