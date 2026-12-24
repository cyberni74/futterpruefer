/** Prüfgrundlage: nennt eine Version nur, wenn `methodikVersion` ausdrücklich "1" oder "2" ist. Sonst neutral. */
export function methodikLabel(version: string | null | undefined): string {
  const v = (version ?? "").trim();
  if (v === "1") return "Methodik Version 1";
  if (v === "2") return "Methodik Version 2";
  return "unserer Methodik";
}
