import Link from "next/link";

const L = "font-semibold text-brand underline underline-offset-2";

/**
 * Interne Verlinkung zu den Rechnern mit sprechenden Ankertexten. Pro Thema eine Zielseite:
 * /futterrechner (Hub) bzw. der tierartspezifische Rechner, Trockenmasse-Rechner im Blogartikel.
 */
export function HubRechnerLinks({ scope }: { scope: "hund" | "katze" | "alle" }) {
  return (
    <p className="mb-8 max-w-3xl text-sm text-muted">
      Rechnen statt schätzen:{" "}
      {scope === "hund" ? <Link href="/futterrechner/hund" className={L}>Futtermenge für Hunde berechnen</Link> : scope === "katze" ? <Link href="/futterrechner/katze" className={L}>Futtermenge für Katzen berechnen</Link> : <Link href="/futterrechner" className={L}>Futterrechner für Hund und Katze</Link>}
      {" "}und den <Link href="/blog/trockenmasse-berechnen-nass-trockenfutter#trockenmasse-vergleich" className={L}>Trockenmasse-Rechner für Nass- und Trockenfutter</Link>.
    </p>
  );
}
