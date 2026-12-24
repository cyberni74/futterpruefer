// Lokaler Nachweis: Upload-Pipeline gegen ein Verzeichnis, Ausgabe als Manifest (nur gespeicherte Dateien, echte Maße).
// Aufruf: IMAGE_STORE_LOCAL_DIR=/pfad npx tsx --conditions=react-server scripts/upload-manifest-local.mts <bild> "<Name>"
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { storeImageSet } from "../src/lib/admin/store-image";
import { selectImageStore } from "../src/lib/image-store";

const [file, name = "Upload Beispiel"] = process.argv.slice(2);
const dir = process.env.IMAGE_STORE_LOCAL_DIR;
if (!file || !dir) throw new Error("Bild und IMAGE_STORE_LOCAL_DIR nötig.");
const store = selectImageStore();
if (store.kind !== "local") throw new Error("Nur lokaler Store erlaubt.");
const res = await storeImageSet(await readFile(file), name, "review", "", store);
if ("error" in res) throw new Error(res.error);
const entries = await store.list!();
const manifest = [];
for (const e of entries) {
  const meta = await sharp(`${dir}/${e.name}`).metadata();
  manifest.push({ name: e.name, bytes: e.size, mime: `image/${meta.format}`, width: meta.width, height: meta.height });
}
await writeFile(`${dir}/../manifest.json`, JSON.stringify({ url: res.url, blur: res.blur, files: res.files, stored: manifest }, null, 2));
console.log(JSON.stringify({ url: res.url, files: res.files, stored: manifest }, null, 1));
