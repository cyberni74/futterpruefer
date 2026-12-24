import { slugify } from "@/lib/slug";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const MAX_IMAGE_WIDTH = 1000;
/**
 * Mindestbreite (nach dem Drehen). Es wird nie hochskaliert, daher sind nur dann alle Dateien (-400, -800, Basis)
 * wirklich 400, 800 und 1000 px breit und die srcset-Breiten (400w, 800w, 1000w) stimmen.
 */
export const MIN_IMAGE_WIDTH = MAX_IMAGE_WIDTH;
export const TOO_NARROW = `Das Bild ist schmaler als ${MIN_IMAGE_WIDTH} px. Bitte ein größeres Foto wählen.`;
export const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;

/** Prüft das von sharp erkannte Format (AVIF meldet sharp als "heif" mit AV1-Kompression). */
export function isAllowedSharpFormat(format: string | undefined, compression?: string): boolean {
  if (!format) return false;
  if (format === "jpeg" || format === "png" || format === "webp") return true;
  if (format === "heif") return compression === "av1";
  return false;
}

export function randomSuffix(length = 6): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

/** SEO-Dateiname: "royal-canin-mini-adult-x7k2qp-w1000.webp" (`-w1000` kennzeichnet die geprüfte Pipeline, siehe image-variants.ts). */
export function buildImageFileName(name: string | null | undefined, suffix = randomSuffix()): string {
  const base = slugify(name, 60) || "bild";
  return `${base}-${suffix}-w${MAX_IMAGE_WIDTH}.webp`;
}

/** Bildrolle bei Tests: Verpackung (Standard), Inhalt (Futter selbst) oder Werbeaussage auf der Packung */
export type ImageVariant = "" | "inhalt" | "aussage";

export function parseVariant(v: unknown): ImageVariant {
  return v === "inhalt" || v === "aussage" ? v : "";
}

export function altSuggestion(kind: "review" | "blog", name: string | null | undefined, variant: ImageVariant = ""): string {
  const n = (name ?? "").trim().replace(/\s+/g, " ").slice(0, 120);
  if (!n) return "";
  if (kind === "blog") return `Titelbild: ${n}`;
  if (variant === "inhalt") return `Inhalt von ${n} ohne Verpackung`;
  if (variant === "aussage") return `Werbeaussage auf der Verpackung von ${n}`;
  return `Verpackung von ${n}`;
}
